-- 0034 Security hardening (security/REPORT.md, S-01, S-03, S-10, S-13).
-- One transaction: if any check fails, nothing changes.
--
--   1. Contact details (email, phone, WhatsApp) move out of members, players and alumni into
--      public.contact_details. Visitors see a row only when "Show contact publicly" is on for
--      that person (off by default). The old columns are dropped, after a check that every
--      value was copied.
--   2. Only accounts on public.admins can change data: every write rule on every content table,
--      the audit log and the old Supabase "media" bucket now require public.is_admin().
--   3. The login lockout is kept per (IP address + email), not in one shared row, and only the
--      server (service role) can read or record it.
--
-- Run docs/proposals/RUN-ALL.sql after this one (it relies on public.is_admin()).

begin;

-- ===========================================================================================
-- 2a. The admin list (first, because the rules below use it)
-- ===========================================================================================

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security; -- no policies: not readable through the API
revoke all on table public.admins from anon, authenticated;

-- The first admin: the account whose email is in the app.first_admin_email setting, if set
-- (no fixed ids in migrations). Without the setting nothing is inserted; add admins by hand as
-- described in docs/ADMIN-SETUP.md. Production already has its admin row.
insert into public.admins (user_id)
select id from auth.users where email = current_setting('app.first_admin_email', true)
on conflict do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- ===========================================================================================
-- 1. Contact details
-- ===========================================================================================

create table if not exists public.contact_details (
  person_type text not null check (person_type in ('member', 'alumni', 'player')),
  person_id uuid not null,
  email text,
  phone text,
  whatsapp text,
  show_publicly boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (person_type, person_id)
);
alter table public.contact_details enable row level security;
revoke insert, update, delete, truncate, references, trigger on table public.contact_details from anon;

drop policy if exists "contact_details_public_read" on public.contact_details;
create policy "contact_details_public_read" on public.contact_details
  for select to anon, authenticated using (show_publicly);

-- Copy every value across (empty strings count as nothing).
insert into public.contact_details (person_type, person_id, email, phone)
select 'member', id, nullif(btrim(email), ''), nullif(btrim(phone), '')
from public.members
where nullif(btrim(email), '') is not null or nullif(btrim(phone), '') is not null
on conflict (person_type, person_id) do update set email = excluded.email, phone = excluded.phone;

insert into public.contact_details (person_type, person_id, email, phone)
select 'player', id, nullif(btrim(email), ''), nullif(btrim(phone), '')
from public.players
where nullif(btrim(email), '') is not null or nullif(btrim(phone), '') is not null
on conflict (person_type, person_id) do update set email = excluded.email, phone = excluded.phone;

insert into public.contact_details (person_type, person_id, phone)
select 'alumni', id, nullif(btrim(phone), '')
from public.alumni
where nullif(btrim(phone), '') is not null
on conflict (person_type, person_id) do update set phone = excluded.phone;

-- Nothing is dropped unless every value arrived.
do $$
declare
  missing integer;
begin
  select
      (select count(*) from public.members m where nullif(btrim(m.email), '') is not null
         and not exists (select 1 from public.contact_details c where c.person_type = 'member' and c.person_id = m.id and c.email = btrim(m.email)))
    + (select count(*) from public.members m where nullif(btrim(m.phone), '') is not null
         and not exists (select 1 from public.contact_details c where c.person_type = 'member' and c.person_id = m.id and c.phone = btrim(m.phone)))
    + (select count(*) from public.players p where nullif(btrim(p.email), '') is not null
         and not exists (select 1 from public.contact_details c where c.person_type = 'player' and c.person_id = p.id and c.email = btrim(p.email)))
    + (select count(*) from public.players p where nullif(btrim(p.phone), '') is not null
         and not exists (select 1 from public.contact_details c where c.person_type = 'player' and c.person_id = p.id and c.phone = btrim(p.phone)))
    + (select count(*) from public.alumni a where nullif(btrim(a.phone), '') is not null
         and not exists (select 1 from public.contact_details c where c.person_type = 'alumni' and c.person_id = a.id and c.phone = btrim(a.phone)))
  into missing;
  if missing > 0 then
    raise exception 'contact_details: % values were not copied; nothing has been changed', missing;
  end if;
end;
$$;

alter table public.members drop column if exists email, drop column if exists phone;
alter table public.players drop column if exists email, drop column if exists phone;
alter table public.alumni drop column if exists phone;
-- From docs/proposals/members-album.sql, if it had been run (it no longer adds them).
alter table public.members drop column if exists whatsapp, drop column if exists show_phone_publicly;

-- A person's contact row goes when they do.
create or replace function public.contact_details_cleanup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.contact_details where person_type = tg_argv[0] and person_id = old.id;
  return old;
end;
$$;
revoke execute on function public.contact_details_cleanup() from public, anon, authenticated;

drop trigger if exists members_contact_cleanup on public.members;
create trigger members_contact_cleanup after delete on public.members for each row execute function public.contact_details_cleanup('member');
drop trigger if exists players_contact_cleanup on public.players;
create trigger players_contact_cleanup after delete on public.players for each row execute function public.contact_details_cleanup('player');
drop trigger if exists alumni_contact_cleanup on public.alumni;
create trigger alumni_contact_cleanup after delete on public.alumni for each row execute function public.contact_details_cleanup('alumni');

-- ===========================================================================================
-- 2b. Writes: admins only
-- ===========================================================================================

do $$
declare
  t text;
  p record;
begin
  foreach t in array array[
    'achievements', 'alumni', 'alumni_class_years', 'blog_posts', 'event_series', 'events', 'members',
    'panels', 'players', 'registration_settings', 'site_content', 'sponsors', 'team_staff', 'teams', 'contact_details'
  ] loop
    if to_regclass('public.' || t) is null then
      raise notice 'skipped (no table): %', t;
      continue;
    end if;
    -- Every existing insert/update/delete/all rule goes ...
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t and cmd <> 'SELECT' loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    -- ... and one admin rule replaces them.
    execute format('drop policy if exists %I on public.%I', t || '_admin_write', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t || '_admin_write', t);
  end loop;
end;
$$;

-- Members of past panels were readable by any signed-in account; now only by admins (the
-- rule above). Visitors still see the active panel.
drop policy if exists "members_public_select" on public.members;
create policy "members_public_select" on public.members for select to anon, authenticated
  using (exists (select 1 from public.panels p where p.id = members.panel_id and p.is_active));

-- Audit log: admins read it; an admin can only write entries in their own name.
drop policy if exists "audit_log_authenticated_select" on public.audit_log;
drop policy if exists "audit_log_authenticated_insert" on public.audit_log;
drop policy if exists "audit_log_admin_read" on public.audit_log;
drop policy if exists "audit_log_admin_insert" on public.audit_log;
create policy "audit_log_admin_read" on public.audit_log for select to authenticated using (public.is_admin());
create policy "audit_log_admin_insert" on public.audit_log for insert to authenticated
  with check (public.is_admin() and admin_id = (select auth.uid()));

-- Supabase Storage "media" bucket (photos are on Cloudflare R2 now): public read stays,
-- uploads, changes and deletes need an admin.
drop policy if exists "media_authenticated_insert" on storage.objects;
drop policy if exists "media_authenticated_update" on storage.objects;
drop policy if exists "media_authenticated_delete" on storage.objects;
drop policy if exists "media_admin_insert" on storage.objects;
drop policy if exists "media_admin_update" on storage.objects;
drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
create policy "media_admin_update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());
create policy "media_admin_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- Reordering and panel activation: signed-in accounts only (the rules above limit them to admins).
do $$
declare
  f text;
begin
  foreach f in array array[
    'public.reorder_players(uuid, uuid[])', 'public.reorder_members(uuid, text, uuid[])',
    'public.reorder_alumni(uuid, text, uuid[])', 'public.reorder_alumni_class_years(uuid[])',
    'public.reorder_sponsors(text, uuid[])', 'public.activate_panel(uuid)'
  ] loop
    if to_regprocedure(f) is null then
      raise notice 'skipped (no function): %', f;
      continue;
    end if;
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;

-- ===========================================================================================
-- 3. Login lockout per (IP + email), server only
-- ===========================================================================================

drop function if exists public.admin_check_lockout();
drop function if exists public.admin_record_login_result(boolean, text);

-- One row per key (a SHA-256 of IP address + email, made on the server; never the address).
delete from public.admin_security;
alter table public.admin_security drop constraint if exists admin_security_pkey;
alter table public.admin_security drop column if exists id;
alter table public.admin_security add column if not exists key text;
alter table public.admin_security alter column key set not null;
alter table public.admin_security add constraint admin_security_pkey primary key (key);
alter table public.admin_security drop constraint if exists admin_security_key_format;
alter table public.admin_security add constraint admin_security_key_format check (key ~ '^[0-9a-f]{64}$');
alter table public.admin_security alter column failed_attempts set default 0;
alter table public.admin_security alter column updated_at set default now();
revoke all on table public.admin_security from anon, authenticated;

-- When that key may try again (null = now).
create or replace function public.admin_check_lockout(p_key text)
returns timestamptz
language sql
stable
security definer
set search_path = ''
as $$
  select locked_until from public.admin_security where key = p_key and locked_until > now();
$$;

-- 5 failures within 15 minutes lock that key for 15 minutes. A success clears it.
create or replace function public.admin_record_login_result(p_key text, p_success boolean, p_actor_label text, p_user_id uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.admin_security where updated_at < now() - interval '1 day';
  if p_success then
    delete from public.admin_security where key = p_key;
    insert into public.audit_log (admin_id, actor_label, action) values (p_user_id, p_actor_label, 'LOGIN');
  else
    insert into public.admin_security as s (key, failed_attempts, locked_until, updated_at)
    values (p_key, 1, null, now())
    on conflict (key) do update set
      failed_attempts = case when s.updated_at < now() - interval '15 minutes' then 1 else s.failed_attempts + 1 end,
      locked_until = case
        when (case when s.updated_at < now() - interval '15 minutes' then 1 else s.failed_attempts + 1 end) >= 5
          then now() + interval '15 minutes'
        else null
      end,
      updated_at = now();
    insert into public.audit_log (admin_id, actor_label, action) values (null, p_actor_label, 'LOGIN_FAILED');
  end if;
end;
$$;

revoke execute on function public.admin_check_lockout(text) from public, anon, authenticated;
revoke execute on function public.admin_record_login_result(text, boolean, text, uuid) from public, anon, authenticated;
grant execute on function public.admin_check_lockout(text) to service_role;
grant execute on function public.admin_record_login_result(text, boolean, text, uuid) to service_role;

commit;
