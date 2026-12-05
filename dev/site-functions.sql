-- ============================================================
-- site_* layer. Credential = the PLAINTEXT code the member types.
-- The server hashes it (sha256 of "sanaa:"+UPPER(trim(code)), the
-- same the site already uses) and compares to members.code, then
-- upgrades that row to bcrypt so later logins never touch the
-- published sha256 again. anon keeps no direct table access.
-- ============================================================

alter table members add column if not exists secret_hash text;

create or replace function _member_by_code(p_plain text)
returns members language plpgsql security definer set search_path=public, extensions as $$
declare m members; h text;
begin
  h := encode(digest('sanaa:' || upper(trim(coalesce(p_plain,''))), 'sha256'), 'hex');
  select * into m from members where code = h and coalesce(banned,false) = false;
  if m.code is not null then
    if m.secret_hash is null then
      update members set secret_hash = crypt(trim(p_plain), gen_salt('bf')) where code = m.code;
    end if;
    return m;
  end if;
  for m in select * from members where secret_hash is not null and coalesce(banned,false) = false loop
    if m.secret_hash = crypt(trim(coalesce(p_plain,'')), m.secret_hash) then
      return m;
    end if;
  end loop;
  raise exception 'invalid code' using errcode='42501';
end $$;
revoke all on function _member_by_code(text) from public, anon, authenticated;

create or replace function member_login(p_code text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare m members;
begin
  m := _member_by_code(p_code);
  update members set last_seen = now() where code = m.code;
  return jsonb_build_object('ok', true, 'name', m.name, 'field', m.field);
end $$;

create or replace function member_signup(p_code text, p_name text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare m members; parts int;
begin
  m := _member_by_code(p_code);
  parts := array_length(regexp_split_to_array(trim(coalesce(p_name,'')), '\s+'), 1);
  if parts is null or parts < 3 then
    raise exception 'name must be three parts' using errcode='22023';
  end if;
  update members
     set name = trim(p_name),
         signed_up_at = coalesce(signed_up_at, now()),
         last_seen = now()
   where code = m.code;
  return jsonb_build_object('ok', true, 'name', trim(p_name));
end $$;

create or replace function member_submit(p_code text, p_field text, p_exam_no int, p_auto numeric)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare m members; existing int; new_id bigint;
begin
  m := _member_by_code(p_code);
  if p_auto is null or p_auto < 0 or p_auto > 20 then
    raise exception 'bad score' using errcode='22023';
  end if;
  if coalesce(trim(p_field),'') = '' then
    raise exception 'bad field' using errcode='22023';
  end if;
  select count(*) into existing from attempts where member_code = m.code and field = p_field;
  if existing > 0 then
    raise exception 'already submitted this field' using errcode='23505';
  end if;
  insert into attempts(member_code, field, exam_no, auto_score, status)
  values (m.code, p_field, p_exam_no, p_auto, 'submitted')
  returning id into new_id;
  update members set last_seen = now() where code = m.code;
  return jsonb_build_object('ok', true, 'attempt_id', new_id);
end $$;

create or replace function member_state(p_code text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare m members;
begin
  m := _member_by_code(p_code);
  return jsonb_build_object(
    'name', m.name,
    'attempts', coalesce((
      select jsonb_agg(jsonb_build_object(
        'field', field, 'exam_no', exam_no, 'auto', auto_score,
        'essay', essay_score, 'override', override_score,
        'max', max_score, 'status', status, 'at', submitted_at)
        order by submitted_at)
      from attempts where member_code = m.code), '[]'::jsonb),
    'medals', coalesce((
      select jsonb_agg(jsonb_build_object('type', type, 'field', field, 'at', granted_at))
      from medals where member_code = m.code), '[]'::jsonb)
  );
end $$;

create or replace function member_board(p_code text, p_field text default 'general')
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare m members; published boolean;
begin
  m := _member_by_code(p_code);
  published := coalesce((select (value->>'published')::boolean from settings where key='results'), false);
  if not published then
    return jsonb_build_object('published', false, 'rows', '[]'::jsonb);
  end if;
  return jsonb_build_object('published', true, 'rows', coalesce((
    select jsonb_agg(jsonb_build_object('name', mem.name, 'score', sc.total, 'medals', sc.medals) order by sc.total desc)
      from (select a.member_code,
                   coalesce(a.override_score, a.auto_score + coalesce(a.essay_score,0)) as total,
                   (select count(*) from medals md where md.member_code = a.member_code) as medals
              from attempts a
             where a.status = 'graded'
               and (p_field = 'general' or a.field = p_field)) sc
      join members mem on mem.code = sc.member_code
     where coalesce(mem.banned,false) = false), '[]'::jsonb));
end $$;

revoke all on function member_login(text), member_signup(text,text),
                     member_submit(text,text,int,numeric), member_state(text),
                     member_board(text,text) from public;
grant execute on function member_login(text), member_signup(text,text),
                    member_submit(text,text,int,numeric), member_state(text),
                    member_board(text,text) to anon, authenticated;
