-- ============================================================
-- Member-side functions for sanaa-alathar (DRAFT - not applied)
--
-- Why this file exists: the support backend deliberately has no
-- anon grants on members / attempts / medals. The site can only
-- reach the database through security-definer functions.
--
-- Design decisions baked in:
--   * the public hash in codes.js stops being a credential
--   * each member row carries a bcrypt hash of that member's
--     plaintext code; every call re-verifies the plaintext
--   * members.code stays as the public label (M-0xx style)
--   * failed attempts are rate limited, same as admin_login
-- ============================================================

-- 1. where the per-member secret lives
alter table members add column if not exists secret_hash text;
alter table members add column if not exists label text;
-- label = the public id the site shows (M-001 ... M-028). code keeps the public label too
-- until the site is migrated, then code is dropped from the public payload.

create table if not exists member_fails(
  id bigserial primary key,
  at timestamptz not null default now()
);

-- 2. resolve a plaintext code to a member row (never exposed)
create or replace function _member_by_code(p_code text)
returns members language plpgsql security definer set search_path=public, extensions as $$
declare m members; recent int;
begin
  select count(*) into recent from member_fails where at > now() - interval '10 minutes';
  if recent >= 20 then raise exception 'too many attempts' using errcode='42501'; end if;
  for m in select * from members where secret_hash is not null and banned = false loop
    if m.secret_hash = crypt(coalesce(p_code,''), m.secret_hash) then
      return m;
    end if;
  end loop;
  insert into member_fails default values;
  delete from member_fails where at < now() - interval '1 day';
  raise exception 'invalid code' using errcode='42501';
end $$;

-- 3. sign in / sign up: returns only what the member may see
create or replace function member_login(p_code text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare m members;
begin
  m := _member_by_code(p_code);
  update members set last_seen = now() where code = m.code;
  return jsonb_build_object(
    'label', coalesce(m.label, m.code),
    'name',  m.name,
    'field', m.field,
    'signed_up', m.signed_up_at is not null
  );
end $$;

-- 4. save the real three-part name, once
create or replace function member_signup(p_code text, p_name text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare m members; parts int;
begin
  m := _member_by_code(p_code);
  parts := array_length(regexp_split_to_array(trim(coalesce(p_name,'')), '\s+'), 1);
  if parts is null or parts < 3 then raise exception 'name must be three parts' using errcode='22023'; end if;
  update members set name = trim(p_name),
                     signed_up_at = coalesce(signed_up_at, now()),
                     last_seen = now()
   where code = m.code;
  return jsonb_build_object('ok', true, 'label', coalesce(m.label, m.code));
end $$;

-- 5. submit one sitting: the auto score is computed on the device,
--    essays stay ungraded until the president grades them
create or replace function member_submit(p_code text, p_field text, p_exam_no int, p_auto numeric)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare m members; existing int; new_id bigint;
begin
  m := _member_by_code(p_code);
  if p_auto is null or p_auto < 0 or p_auto > 20 then raise exception 'bad score' using errcode='22023'; end if;
  select count(*) into existing from attempts where member_code = m.code and field = p_field;
  if existing > 0 then raise exception 'already submitted this field' using errcode='23505'; end if;
  insert into attempts(member_code, field, exam_no, auto_score, status)
  values (m.code, p_field, p_exam_no, p_auto, 'submitted')
  returning id into new_id;
  update members set last_seen = now() where code = m.code;
  return jsonb_build_object('ok', true, 'attempt_id', new_id);
end $$;

-- 6. what the member is allowed to see about themselves
create or replace function member_state(p_code text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare m members;
begin
  m := _member_by_code(p_code);
  return jsonb_build_object(
    'label', coalesce(m.label, m.code),
    'name',  m.name,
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

-- 7. the board, only when results are published
create or replace function member_board(p_code text, p_field text default 'general')
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare m members; published boolean;
begin
  m := _member_by_code(p_code);
  published := coalesce((select (value->>'published')::boolean from settings where key='results'), false);
  if not published then return jsonb_build_object('published', false, 'rows', '[]'::jsonb); end if;
  return jsonb_build_object('published', true, 'rows', coalesce((
    select jsonb_agg(jsonb_build_object('name', mem.name, 'score', sc.total, 'medals', sc.medals) order by sc.total desc)
    from (
      select a.member_code,
             coalesce(a.override_score, a.auto_score + coalesce(a.essay_score,0)) as total,
             (select count(*) from medals md where md.member_code = a.member_code) as medals
        from attempts a
       where a.status = 'graded'
         and (p_field = 'general' or a.field = p_field)
    ) sc join members mem on mem.code = sc.member_code
  ), '[]'::jsonb));
end $$;

-- 8. anon may call these four and nothing else
revoke all on function member_login(text), member_signup(text,text),
                     member_submit(text,text,int,numeric), member_state(text),
                     member_board(text,text) from public;
grant execute on function member_login(text), member_signup(text,text),
                    member_submit(text,text,int,numeric), member_state(text),
                    member_board(text,text) to anon, authenticated;
revoke all on function _member_by_code(text) from public, anon, authenticated;
