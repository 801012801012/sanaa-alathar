-- keep the whole paper on the server so grading does not depend on one phone
alter table attempts add column if not exists paper jsonb;
alter table attempts add column if not exists member_name text;

create or replace function member_submit(p_code text, p_field text, p_exam_no int, p_auto numeric, p_paper jsonb default null)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
declare m members; existing int; new_id bigint;
begin
  m := _member_by_code(p_code);
  if p_auto is null or p_auto < 0 or p_auto > 20 then raise exception 'bad score' using errcode='22023'; end if;
  if coalesce(trim(p_field),'') = '' then raise exception 'bad field' using errcode='22023'; end if;
  select count(*) into existing from attempts where member_code = m.code and field = p_field;
  if existing > 0 then raise exception 'already submitted this field' using errcode='23505'; end if;
  insert into attempts(member_code, field, exam_no, auto_score, status, paper, member_name)
  values (m.code, p_field, p_exam_no, p_auto, 'submitted', p_paper, coalesce(m.name,''))
  returning id into new_id;
  update members set last_seen = now() where code = m.code;
  return jsonb_build_object('ok', true, 'attempt_id', new_id);
end $$;

create or replace function admin_papers(p_code text)
returns jsonb language plpgsql security definer set search_path=public, extensions as $$
begin
  perform _admin_require(p_code);
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'member', a.member_code,
      'name', coalesce(nullif(a.member_name,''), m.name, ''),
      'field', a.field,
      'exam_no', a.exam_no,
      'auto', a.auto_score,
      'essay', a.essay_score,
      'override', a.override_score,
      'max', a.max_score,
      'status', a.status,
      'at', a.submitted_at,
      'paper', a.paper) order by a.submitted_at desc)
    from attempts a join members m on m.code = a.member_code
    where a.paper is not null), '[]'::jsonb);
end $$;
revoke all on function admin_papers(text) from public;
grant execute on function admin_papers(text) to anon, authenticated;
revoke all on function member_submit(text,text,int,numeric,jsonb) from public;
grant execute on function member_submit(text,text,int,numeric,jsonb) to anon, authenticated;
