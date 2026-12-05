-- Short-lived server session so a reload keeps him signed in without his plaintext on the phone
create table if not exists admin_sessions(
  token_hash text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create or replace function admin_open_session(p_code text) returns text
language plpgsql security definer set search_path=public, extensions as $$
declare t text;
begin
  if not _admin_ok(p_code) then raise exception 'invalid code' using errcode='42501'; end if;
  t := encode(gen_random_bytes(32), 'hex');
  insert into admin_sessions(token_hash, expires_at)
  values (encode(digest(t,'sha256'),'hex'), now() + interval '8 hours');
  delete from admin_sessions where expires_at < now();
  return t;
end $$;
grant execute on function admin_open_session(text) to anon, authenticated;

create or replace function _admin_ok(p_code text) returns boolean
language plpgsql security definer set search_path=public, extensions as $$
declare ok boolean; recent int;
begin
  select true into ok from admin_sessions
   where token_hash = encode(digest(coalesce(p_code,''),'sha256'),'hex') and expires_at > now();
  if coalesce(ok,false) then return true; end if;
  select count(*) into recent from admin_login_fails where at > now() - interval '10 minutes';
  if recent >= 8 then return false; end if;
  select (code_hash = crypt(upper(trim(coalesce(p_code,''))), code_hash)) into ok from admin_secret where id=1;
  if coalesce(ok,false) then return true; end if;
  insert into admin_login_fails default values;
  delete from admin_login_fails where at < now() - interval '1 day';
  return false;
end $$;
