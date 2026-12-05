-- صناع الأثر · مخطط قاعدة البيانات المشتركة (Supabase)
-- الصق الملف كله في SQL Editor ثم اضغط Run مرة واحدة.

create table if not exists members (
  key text primary key,
  name text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists attempts (
  member_key text not null,
  member_name text not null default '',
  field text not null,
  exam int not null default 1,
  mcq int not null default 0,
  graded jsonb,
  time int not null default 0,
  cheats int not null default 0,
  ts bigint not null,
  qs jsonb,
  ans jsonb,
  mcq_ov jsonb,
  partial boolean not null default false,
  missing jsonb,
  parts jsonb,
  updated_at timestamptz not null default now(),
  primary key (member_key, field)
);

create table if not exists medals (
  member_key text not null,
  member_name text not null default '',
  type text not null,
  field text not null default '',
  ts bigint not null,
  primary key (member_key, type, ts)
);

create table if not exists medal_revokes (
  member_key text not null,
  type text not null,
  ts bigint not null,
  primary key (member_key, type, ts)
);

create table if not exists attempt_resets (
  member_key text not null,
  field text not null,
  ts bigint not null default 0,
  primary key (member_key, field)
);

create table if not exists settings (
  key text primary key,
  value jsonb
);

alter table members enable row level security;
alter table attempts enable row level security;
alter table medals enable row level security;
alter table medal_revokes enable row level security;
alter table attempt_resets enable row level security;
alter table settings enable row level security;

drop policy if exists members_all on members;
drop policy if exists attempts_all on attempts;
drop policy if exists medals_all on medals;
drop policy if exists medal_revokes_all on medal_revokes;
drop policy if exists attempt_resets_all on attempt_resets;
drop policy if exists settings_all on settings;

create policy members_all on members for all to anon using (true) with check (true);
create policy attempts_all on attempts for all to anon using (true) with check (true);
create policy medals_all on medals for all to anon using (true) with check (true);
create policy medal_revokes_all on medal_revokes for all to anon using (true) with check (true);
create policy attempt_resets_all on attempt_resets for all to anon using (true) with check (true);
create policy settings_all on settings for all to anon using (true) with check (true);
