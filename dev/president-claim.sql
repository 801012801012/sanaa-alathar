-- ============================================================
-- President one-time claim.
-- The app never sends a hash. It sends the plaintext the president
-- typed; the server hashes it and compares to the sha256 the site
-- already publishes, then stores a bcrypt. One set only, ever.
-- admin_set_code stays revoked from anon; this is the only door.
-- ============================================================

create table if not exists admin_claim(
  id int primary key default 1,
  expected_sha text[] not null default '{}',
  claimed_at timestamptz
);

insert into admin_claim(id, expected_sha) values (1, array[
  'c6705dbdc793314f7695ba59ae104ca3a71837e9750f5af2f2218f73a7d37ee9',
  '13a4ffaad621781003e48cc864f949d4361f900ab91e8e5e7ef089409ae5509e'
]) on conflict (id) do nothing;

create or replace function admin_claim_code(p_plain text)
returns boolean language plpgsql security definer set search_path=public, extensions as $$
declare h text; exp text[]; recent int;
begin
  select count(*) into recent from admin_login_fails where at > now() - interval '10 minutes';
  if recent >= 8 then raise exception 'too many attempts' using errcode='42501'; end if;
  if exists (select 1 from admin_secret where id = 1) then
    raise exception 'president code already set' using errcode='23505';
  end if;
  select expected_sha into exp from admin_claim where id = 1;
  h := encode(digest('sanaa:' || upper(trim(coalesce(p_plain,''))), 'sha256'), 'hex');
  if exp is null or not (h = any(exp)) then
    insert into admin_login_fails default values;
    raise exception 'invalid code' using errcode='42501';
  end if;
  insert into admin_secret(id, code_hash) values (1, crypt(upper(trim(p_plain)), gen_salt('bf')));
  update admin_claim set claimed_at = now() where id = 1;
  return true;
end $$;

revoke all on function admin_claim_code(text) from public;
grant execute on function admin_claim_code(text) to anon, authenticated;

-- every comparison normalizes the same way: trim + uppercase, so any case works
create or replace function _admin_ok(p_code text) returns boolean
language plpgsql security definer set search_path=public, extensions as $$
declare ok boolean; recent int;
begin
  select count(*) into recent from admin_login_fails where at > now() - interval '10 minutes';
  if recent >= 8 then return false; end if;
  select (code_hash = crypt(upper(trim(coalesce(p_code,''))), code_hash)) into ok from admin_secret where id=1;
  if coalesce(ok,false) then return true; end if;
  insert into admin_login_fails default values;
  delete from admin_login_fails where at < now() - interval '1 day';
  return false;
end $$;

create or replace function admin_set_code(p_new text) returns void
language plpgsql security definer set search_path=public, extensions as $$
begin
  if length(coalesce(p_new,'')) < 6 then raise exception 'code too short'; end if;
  if exists (select 1 from admin_secret where id=1) then raise exception 'president code already set - it cannot be changed through the API'; end if;
  insert into admin_secret(id, code_hash) values (1, crypt(upper(trim(p_new)), gen_salt('bf')));
end $$;
revoke all on function admin_set_code(text) from public, anon, authenticated;
