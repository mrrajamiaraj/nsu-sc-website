-- 0042 Security audit follow-ups (audit of 2026-12-08: F-11 to F-15, F-17).
--
--   1. Reading follows the sections: past panels' members and the change history are no longer
--      open to every admin, only to those who may view the section they belong to.
--   2. The audit log is written through public.log_admin_action() (a fixed list of actions, always
--      in the caller's own name). Admins can't insert rows directly any more.
--   3. The unused "Notify me" sign-up table (anyone could insert) is dropped if it is empty, and
--      the unused Supabase Storage bucket stops accepting files.
--   4. A per-visitor limit for the public counters (take_rate_limit, server only).
--   5. Old personal data is deleted every night: change history after 90 days, request attempts
--      after 7 days, decided access requests after 12 months. The audit log is kept.
--
-- Deploy the site first, then run this: the new code works with and without this migration, but
-- the code before it writes the audit log directly, which this migration refuses.

create extension if not exists pg_cron;

begin;

-- ===========================================================================================
-- 1. Reads follow the sections
-- ===========================================================================================

-- Teams admins too: a squad's officials can be members of a past panel.
drop policy if exists "members_admin_read" on public.members;
create policy "members_admin_read" on public.members for select to authenticated
  using ((select private.has_permission('members', 'view')) or (select private.has_permission('teams', 'view')));

-- The tables whose history the caller may read. A new table with history needs a line here.
create or replace function private.readable_history()
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(array_agg(t.table_name), '{}')
  from (values
    ('events', 'events'), ('event_series', 'events'), ('event_matches', 'events'), ('event_awards', 'events'),
    ('event_partners', 'events'), ('event_organisers', 'events'),
    ('teams', 'teams'), ('players', 'teams'), ('team_staff', 'teams'), ('team_officials', 'teams'),
    ('members', 'members'), ('panels', 'members'),
    ('alumni', 'alumni'), ('alumni_class_years', 'alumni'),
    ('achievements', 'achievements'),
    ('blog_posts', 'gazette'),
    ('sponsors', 'partners'),
    ('site_content', 'site'),
    ('registration_settings', 'registration'),
    ('contact_details', 'contacts')
  ) as t (table_name, section)
  where private.has_permission(t.section, 'view');
$$;
revoke all on function private.readable_history() from public, anon;
grant execute on function private.readable_history() to authenticated;

drop policy if exists "revisions_admin_read" on public.revisions;
create policy "revisions_admin_read" on public.revisions for select to authenticated
  using (
    (select private.is_super_admin())
    or table_name = any ((select private.readable_history())::text[])
  );

-- ===========================================================================================
-- 2. Audit log: one way in
-- ===========================================================================================

-- The list matches the actions in the site's code (security/audit-actions.test.mjs checks that).
-- Entries the database writes itself (ADMIN_*, LAUNCH_*, LOGIN, LOGIN_FAILED) are not on it, so
-- nobody can fake those.
create or replace function public.log_admin_action(p_action text, p_table text default null, p_target text default null, p_meta jsonb default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;
  if p_action is null or p_action <> all (array[
    'ACTIVATE_PANEL', 'ADD_ABOUT_IMAGE', 'ADD_ACHIEVEMENT_IMAGE', 'ADD_EVENT_PHOTOS', 'BACKUP_DOWNLOADED',
    'BACKUP_STARTED', 'CREATE', 'CREATE_ACHIEVEMENT', 'CREATE_ALUMNI', 'CREATE_ALUMNI_CLASS_YEAR',
    'CREATE_BLOG_POST', 'CREATE_EVENT', 'CREATE_EVENT_SERIES', 'CREATE_MEMBER', 'CREATE_PANEL',
    'CREATE_PLAYER', 'CREATE_SPONSOR', 'CREATE_TEAM', 'DELETE', 'DELETE_ACHIEVEMENT', 'DELETE_ALUMNI',
    'DELETE_ALUMNI_CLASS_YEAR', 'DELETE_BLOG_POST', 'DELETE_EVENT', 'DELETE_EVENT_SERIES', 'DELETE_MEMBER',
    'DELETE_PLAYER', 'DELETE_SPONSOR', 'DELETE_TEAM', 'LOGOUT', 'MFA_ENROLLED', 'MFA_VERIFIED',
    'PASSWORD_RESET', 'REMOVE_ABOUT_IMAGE', 'REMOVE_ACHIEVEMENT_IMAGE', 'REMOVE_EVENT_PHOTO', 'REORDER',
    'REORDER_ALUMNI', 'REORDER_ALUMNI_CLASS_YEARS', 'REORDER_MEMBERS', 'REORDER_PLAYERS', 'REORDER_SPONSORS',
    'RESTORE', 'RESTORE_VERSION', 'UNDO_DELETE', 'UPDATE', 'UPDATE_ACHIEVEMENT', 'UPDATE_ALUMNI',
    'UPDATE_ALUMNI_CLASS_YEAR', 'UPDATE_BLOG_POST', 'UPDATE_EVENT', 'UPDATE_EVENT_CAPTIONS',
    'UPDATE_EVENT_SERIES', 'UPDATE_MEMBER', 'UPDATE_PLAYER', 'UPDATE_REGISTRATION_SETTINGS',
    'UPDATE_SITE_CONTENT', 'UPDATE_SPONSOR', 'UPDATE_TEAM'
  ]) then
    raise exception 'Unknown audit action.' using errcode = '22023';
  end if;
  if char_length(coalesce(p_table, '')) > 100 or char_length(coalesce(p_target, '')) > 300 or pg_column_size(p_meta) > 16384 then
    raise exception 'Audit entry too long.' using errcode = '22023';
  end if;
  perform private.audit(p_action, p_table, p_target, p_meta);
end;
$$;
revoke all on function public.log_admin_action(text, text, text, jsonb) from public, anon;
grant execute on function public.log_admin_action(text, text, text, jsonb) to authenticated;

drop policy if exists "audit_log_admin_insert" on public.audit_log;
revoke insert, update, delete, truncate on table public.audit_log from anon, authenticated;

-- ===========================================================================================
-- 3. Unused doors
-- ===========================================================================================

do $$
declare
  n bigint;
begin
  if to_regclass('public.event_notify_signups') is not null then
    execute 'select count(*) from public.event_notify_signups' into n;
    if n = 0 then
      drop table public.event_notify_signups;
    else
      drop policy if exists "notify_signups_insert" on public.event_notify_signups;
      raise notice 'event_notify_signups has % rows: kept, but closed to new ones', n;
    end if;
  end if;
end;
$$;

-- Photos live on Cloudflare R2. The old bucket stays (Supabase only deletes buckets from its
-- dashboard) but nobody can put files in it through the API.
drop policy if exists "media_admin_insert" on storage.objects;
drop policy if exists "media_admin_update" on storage.objects;
drop policy if exists "media_admin_delete" on storage.objects;

-- ===========================================================================================
-- 4. Limits for the public counters
-- ===========================================================================================

create table if not exists public.rate_limits (
  key text primary key check (key ~ '^[0-9a-f]{64}$'), -- a hash made on the server, never the address
  hits integer not null default 1,
  window_start timestamptz not null default now()
);
alter table public.rate_limits enable row level security;
revoke all on table public.rate_limits from anon, authenticated;
drop policy if exists "rate_limits_none" on public.rate_limits;
create policy "rate_limits_none" on public.rate_limits for select to authenticated using (false);

-- True while the key is within p_max calls per p_seconds.
create or replace function public.take_rate_limit(p_key text, p_max integer, p_seconds integer)
returns boolean
language sql
security definer
set search_path = ''
as $$
  insert into public.rate_limits as r (key) values (p_key)
  on conflict (key) do update set
    hits = case when r.window_start < now() - make_interval(secs => p_seconds) then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_seconds) then now() else r.window_start end
  returning hits <= p_max;
$$;
revoke all on function public.take_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.take_rate_limit(text, integer, integer) to service_role;

-- ===========================================================================================
-- 5. Retention
-- ===========================================================================================

create or replace function private.purge_old_data()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.revisions where created_at < now() - interval '90 days';
  delete from public.admin_request_attempts where created_at < now() - interval '7 days';
  delete from public.admin_requests where status <> 'pending' and coalesce(decided_at, created_at) < now() - interval '12 months';
  delete from public.rate_limits where window_start < now() - interval '1 day';
$$;

revoke all on function private.purge_old_data() from public, anon, authenticated;

-- Every night at 03:30 in Dhaka (21:30 UTC).
do $$
begin
  if to_regnamespace('cron') is not null then
    execute $cron$ select cron.schedule('purge-old-data', '30 21 * * *', 'select private.purge_old_data()') $cron$;
  else
    raise notice 'pg_cron is not installed: private.purge_old_data() is not scheduled';
  end if;
end;
$$;

commit;
