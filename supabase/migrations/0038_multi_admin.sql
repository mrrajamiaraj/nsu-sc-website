-- 0038 Multi-admin: access requests, invites and per-section permissions.
--
--   1. public.admins gets permissions (jsonb: section -> actions), series_ids, expires_at, a name
--      and a link to the member record. role is now 'super_admin' or 'admin'; the old roles
--      (editor, squad_manager, media) become the matching permission presets.
--   2. private.is_super_admin(), private.has_permission(section, action), private.can_manage_team()
--      and friends. SECURITY DEFINER with an empty search_path, in the private schema (not exposed
--      by the API, so they add no advisor warnings and can't be probed from outside).
--   3. Every write rule (and the private reads: contacts, audit log, history, drafts) now asks
--      has_permission() for its section. Squad and event-series scopes narrow teams and events.
--   4. public.admin_requests (people asking for access; the applicant sees only their own),
--      public.admin_invites (Super Admin only) and a rate-limit table only the server uses.
--   5. Publishing: Gazette stories get a status (draft / published); only admins with Gazette
--      "publish" may publish, or touch a published story. Making a panel the live one is the
--      Members "publish" action.
--   6. The last active Super Admin can't be removed, deactivated, downgraded or given an expiry.
--   7. Every change to admins, requests and invites is written to the audit log by trigger.
--   8. An accepted invitation (the invited account confirms its email) becomes an admins row.

begin;

create schema if not exists private;

-- ===========================================================================================
-- 1. The admin list
-- ===========================================================================================

create or replace function private.valid_permissions(p jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p) = 'object'
    and not exists (
      select 1 from jsonb_each(p) e
      where e.key <> all (array['events','registration','teams','members','alumni','achievements','gazette','partners','site','media','contacts','inbox','backups','audit_log'])
         or jsonb_typeof(e.value) <> 'array'
         or exists (select 1 from jsonb_array_elements(e.value) a where a not in ('"view"'::jsonb, '"edit"'::jsonb, '"publish"'::jsonb, '"delete"'::jsonb))
    );
$$;

alter table public.admins
  add column if not exists permissions jsonb not null default '{}'::jsonb,
  add column if not exists series_ids uuid[] not null default '{}',
  add column if not exists expires_at timestamptz,
  add column if not exists approved_from_request uuid,
  add column if not exists full_name text,
  add column if not exists member_id uuid references public.members (id) on delete set null;

-- The old roles become presets (see lib/admin/permissions.ts, PRESETS).
alter table public.admins drop constraint if exists admins_role_check;
update public.admins set permissions = case role
    when 'editor' then '{"events":["view","edit"],"registration":["view","edit"],"teams":["view","edit"],"members":["view","edit","publish"],"alumni":["view","edit"],"achievements":["view","edit"],"gazette":["view","edit","publish"],"partners":["view","edit"],"site":["view","edit"],"media":["view","edit"]}'::jsonb
    when 'squad_manager' then '{"teams":["view","edit"],"media":["view","edit"]}'::jsonb
    when 'media' then '{"gazette":["view","edit"],"media":["view","edit"]}'::jsonb
    else permissions end,
  role = case when role = 'super_admin' then 'super_admin' else 'admin' end
where role <> 'admin';
alter table public.admins alter column role set default 'admin';
alter table public.admins add constraint admins_role_check check (role in ('super_admin', 'admin'));
alter table public.admins drop constraint if exists admins_permissions_check;
alter table public.admins add constraint admins_permissions_check check (private.valid_permissions(permissions));
alter table public.admins drop constraint if exists admins_full_name_check;
alter table public.admins add constraint admins_full_name_check check (full_name is null or char_length(full_name) <= 80);

-- The current panel's term end: the default expiry for new admins and the rollover reminder.
alter table public.panels add column if not exists term_ends_on date;

-- ===========================================================================================
-- 2. The permission functions
-- ===========================================================================================

-- An active admin row for the caller: not deactivated and not past its expiry.
create or replace function private.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where a.user_id = (select auth.uid()) and a.role = 'super_admin'
      and a.deactivated_at is null and (a.expires_at is null or a.expires_at > now())
  );
$$;

-- Super admins can do everything. Anyone else needs the action listed for the section; any
-- action on a section implies "view".
create or replace function private.has_permission(p_section text, p_action text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where a.user_id = (select auth.uid())
      and a.deactivated_at is null and (a.expires_at is null or a.expires_at > now())
      and (
        a.role = 'super_admin'
        or coalesce(a.permissions -> p_section, '[]'::jsonb) ? p_action
        or (p_action = 'view' and jsonb_array_length(coalesce(a.permissions -> p_section, '[]'::jsonb)) > 0)
      )
  );
$$;

-- Squad scope only (the action is checked separately): no squads listed = every squad. A null
-- team (creating a squad) is only for admins without a squad list.
create or replace function private.team_in_scope(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where a.user_id = (select auth.uid())
      and (a.role = 'super_admin' or cardinality(a.squad_ids) = 0 or (p_team is not null and p_team = any (a.squad_ids)))
  );
$$;

create or replace function private.can_manage_team(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_permission('teams', 'edit') and private.team_in_scope(p_team);
$$;

-- Event-series scope, the same way: no series listed = every series; events outside any series
-- and new series are only for admins without a series list.
create or replace function private.series_in_scope(p_series uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where a.user_id = (select auth.uid())
      and (a.role = 'super_admin' or cardinality(a.series_ids) = 0 or (p_series is not null and p_series = any (a.series_ids)))
  );
$$;

create or replace function private.event_in_scope(p_event uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.series_in_scope((select e.series_id from public.events e where e.id = p_event));
$$;

-- A contact row is in scope when it isn't a player's, or the player's squad is in scope.
create or replace function private.contact_in_scope(p_type text, p_person uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_type <> 'player'
    or private.team_in_scope((select p.team_id from public.players p where p.id = p_person));
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'private.is_super_admin()', 'private.has_permission(text, text)', 'private.team_in_scope(uuid)',
    'private.can_manage_team(uuid)', 'private.series_in_scope(uuid)', 'private.event_in_scope(uuid)',
    'private.contact_in_scope(text, uuid)', 'private.valid_permissions(jsonb)'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;

-- Any active, unexpired admin (reads only the caller's own row, under admins_read_own_row).
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.admins
    where user_id = (select auth.uid()) and deactivated_at is null and (expires_at is null or expires_at > now())
  );
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- ===========================================================================================
-- 3. Rules per section
-- ===========================================================================================

-- A section's three write rules: insert/update need "edit", delete needs "delete". `scope` is an
-- extra condition on the row (squad or series), the same for all three.
create or replace function private.section_rules(p_table text, p_section text, p_scope text default 'true')
returns void
language plpgsql
set search_path = ''
as $$
declare
  edit text := format('(select private.has_permission(%L, ''edit''))', p_section);
  del text := format('(select private.has_permission(%L, ''delete''))', p_section);
begin
  if to_regclass('public.' || p_table) is null then return; end if;
  execute format('drop policy if exists %I on public.%I', p_table || '_admin_write', p_table);
  execute format('drop policy if exists %I on public.%I', p_table || '_admin_insert', p_table);
  execute format('drop policy if exists %I on public.%I', p_table || '_admin_update', p_table);
  execute format('drop policy if exists %I on public.%I', p_table || '_admin_delete', p_table);
  execute format('create policy %I on public.%I for insert to authenticated with check (%s and %s)', p_table || '_admin_insert', p_table, edit, p_scope);
  execute format('create policy %I on public.%I for update to authenticated using (%s and %s) with check (%s and %s)', p_table || '_admin_update', p_table, edit, p_scope, edit, p_scope);
  execute format('create policy %I on public.%I for delete to authenticated using (%s and %s)', p_table || '_admin_delete', p_table, del, p_scope);
end;
$$;
revoke all on function private.section_rules(text, text, text) from public, anon, authenticated;

select private.section_rules('registration_settings', 'registration');
select private.section_rules('members', 'members');
select private.section_rules('panels', 'members');
select private.section_rules('alumni', 'alumni');
select private.section_rules('alumni_class_years', 'alumni');
select private.section_rules('achievements', 'achievements');
select private.section_rules('blog_posts', 'gazette');
select private.section_rules('sponsors', 'partners');
select private.section_rules('site_content', 'site');
-- Events: an organiser limited to some series only touches those series' seasons.
select private.section_rules('events', 'events', 'private.series_in_scope(series_id)');
select private.section_rules('event_series', 'events', 'private.series_in_scope(id)');
select private.section_rules('event_matches', 'events', 'private.event_in_scope(event_id)');
select private.section_rules('event_awards', 'events', 'private.event_in_scope(event_id)');
select private.section_rules('event_partners', 'events', 'private.event_in_scope(event_id)');
select private.section_rules('event_organisers', 'events', 'private.event_in_scope(event_id)');
-- Squads: a squad manager edits only their own squads (and can't create new ones).
select private.section_rules('teams', 'teams', 'private.team_in_scope(id)');
select private.section_rules('players', 'teams', 'private.team_in_scope(team_id)');
select private.section_rules('team_staff', 'teams', 'private.team_in_scope(team_id)');
select private.section_rules('team_officials', 'teams', 'private.team_in_scope(team_id)');

drop function private.section_rules(text, text, text);

-- Private phone numbers and emails: "contacts". Clearing a person's details deletes their row,
-- so "edit" covers deleting it too.
drop policy if exists "contact_details_admin_read" on public.contact_details;
drop policy if exists "contact_details_admin_write" on public.contact_details;
create policy "contact_details_admin_read" on public.contact_details for select to authenticated
  using ((select private.has_permission('contacts', 'view')));
create policy "contact_details_admin_write" on public.contact_details for all to authenticated
  using ((select private.has_permission('contacts', 'edit')) and private.contact_in_scope(person_type, person_id))
  with check ((select private.has_permission('contacts', 'edit')) and private.contact_in_scope(person_type, person_id));

-- The change history holds whole rows: contact rows only for admins who may see contacts.
drop policy if exists "revisions_admin_read" on public.revisions;
create policy "revisions_admin_read" on public.revisions for select to authenticated
  using ((select public.is_admin()) and (table_name <> 'contact_details' or (select private.has_permission('contacts', 'view'))));

-- Audit log: reading needs "audit_log / view"; writing stays "any admin, in their own name".
drop policy if exists "audit_log_admin_read" on public.audit_log;
create policy "audit_log_admin_read" on public.audit_log for select to authenticated
  using ((select private.has_permission('audit_log', 'view')));

-- "Notify me" sign-ups belong to Events.
do $$
begin
  if to_regclass('public.event_notify_signups') is not null then
    drop policy if exists "notify_signups_admin_read" on public.event_notify_signups;
    create policy "notify_signups_admin_read" on public.event_notify_signups for select to authenticated
      using ((select private.has_permission('events', 'view')));
    drop policy if exists "notify_signups_admin_delete" on public.event_notify_signups;
    create policy "notify_signups_admin_delete" on public.event_notify_signups for delete to authenticated
      using ((select private.has_permission('events', 'delete')));
  end if;
end;
$$;

-- The Supabase Storage media bucket (photos live on R2 today; the server checks media/edit there).
drop policy if exists "media_admin_insert" on storage.objects;
drop policy if exists "media_admin_update" on storage.objects;
drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select private.has_permission('media', 'edit')));
create policy "media_admin_update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select private.has_permission('media', 'edit')))
  with check (bucket_id = 'media' and (select private.has_permission('media', 'edit')));
create policy "media_admin_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select private.has_permission('media', 'delete')));

-- The admin list: everyone reads their own row (0035); only Super Admins read or change others.
drop policy if exists "admins_super_read" on public.admins;
create policy "admins_super_read" on public.admins for select to authenticated using ((select private.is_super_admin()));
drop policy if exists "admins_super_write" on public.admins;
create policy "admins_super_write" on public.admins for all to authenticated
  using ((select private.is_super_admin())) with check ((select private.is_super_admin()));

-- The old role helpers have no users left.
drop function if exists private.has_role(text[]);
drop function if exists private.manages_squad(uuid);

-- ===========================================================================================
-- 4. Requests and invites
-- ===========================================================================================

create table if not exists public.admin_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null check (email ~* '^[a-z0-9._%+-]+@northsouth\.edu$'),
  full_name text not null check (char_length(full_name) between 2 and 80),
  member_id uuid references public.members (id) on delete set null,
  designation text check (designation is null or char_length(designation) <= 80),
  sections_requested text[] not null default '{}'
    check (sections_requested <@ array['events','registration','teams','members','alumni','achievements','gazette','partners','site','media','contacts','inbox','backups','audit_log']),
  reason text not null default '' check (char_length(reason) <= 300),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'withdrawn')),
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  decision_note text check (decision_note is null or char_length(decision_note) <= 500),
  info_request text check (info_request is null or char_length(info_request) <= 500),
  info_requested_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists admin_requests_one_pending on public.admin_requests (lower(email)) where status = 'pending';
create index if not exists admin_requests_user on public.admin_requests (user_id, created_at desc);
create index if not exists admin_requests_status on public.admin_requests (status, created_at desc);

alter table public.admin_requests enable row level security;
revoke all on table public.admin_requests from anon, authenticated;
grant select, insert, update, delete on table public.admin_requests to authenticated;

drop policy if exists "admin_requests_read" on public.admin_requests;
create policy "admin_requests_read" on public.admin_requests for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_super_admin()));
-- Asking again after a withdrawal or a refusal, from the waiting room: only for yourself, with
-- your own confirmed NSU address (the first request is made by the server).
drop policy if exists "admin_requests_ask_again" on public.admin_requests;
create policy "admin_requests_ask_again" on public.admin_requests for insert to authenticated
  with check (
    user_id = (select auth.uid()) and status = 'pending' and decided_by is null and info_request is null
    and lower(email) = lower(coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email', ''))
  );
drop policy if exists "admin_requests_withdraw" on public.admin_requests;
create policy "admin_requests_withdraw" on public.admin_requests for update to authenticated
  using (user_id = (select auth.uid()) and status = 'pending')
  with check (user_id = (select auth.uid()) and status = 'withdrawn');
drop policy if exists "admin_requests_super" on public.admin_requests;
create policy "admin_requests_super" on public.admin_requests for all to authenticated
  using ((select private.is_super_admin())) with check ((select private.is_super_admin()));

-- An applicant may only change the status (to withdrawn); decisions are stamped here.
create or replace function private.admin_requests_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not private.is_super_admin() then
    if (to_jsonb(new) - array['status', 'decided_at', 'decided_by']) <> (to_jsonb(old) - array['status', 'decided_at', 'decided_by']) then
      raise exception 'Only the Super Admin can change a request.' using errcode = '42501';
    end if;
  end if;
  if new.status is distinct from old.status then
    if old.status <> 'pending' then
      raise exception 'This request was already decided.' using errcode = 'P0001';
    end if;
    new.decided_at := now();
    new.decided_by := (select auth.uid());
  end if;
  return new;
end;
$$;
drop trigger if exists admin_requests_guard on public.admin_requests;
create trigger admin_requests_guard before update on public.admin_requests for each row execute function private.admin_requests_guard();

-- Request attempts per address (hashed), for "3 requests per IP per day". Only the server's
-- service role reads or writes it.
create table if not exists public.admin_request_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);
create index if not exists admin_request_attempts_ip on public.admin_request_attempts (ip_hash, created_at);
alter table public.admin_request_attempts enable row level security;
revoke all on table public.admin_request_attempts from anon, authenticated;
drop policy if exists "admin_request_attempts_none" on public.admin_request_attempts;
create policy "admin_request_attempts_none" on public.admin_request_attempts for select to authenticated using (false);

create table if not exists public.admin_invites (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  full_name text check (full_name is null or char_length(full_name) <= 80),
  role text not null default 'admin' check (role in ('super_admin', 'admin')),
  permissions jsonb not null default '{}'::jsonb check (private.valid_permissions(permissions)),
  squad_ids uuid[] not null default '{}',
  series_ids uuid[] not null default '{}',
  access_expires_at timestamptz,
  expires_at timestamptz not null default now() + interval '7 days',
  invited_by uuid references auth.users (id) on delete set null default auth.uid(),
  accepted_at timestamptz,
  accepted_user_id uuid references auth.users (id) on delete set null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists admin_invites_one_open on public.admin_invites (lower(email)) where accepted_at is null and revoked_at is null;
alter table public.admin_invites enable row level security;
revoke all on table public.admin_invites from anon, authenticated;
grant select, insert, update, delete on table public.admin_invites to authenticated;
drop policy if exists "admin_invites_super" on public.admin_invites;
create policy "admin_invites_super" on public.admin_invites for all to authenticated
  using ((select private.is_super_admin())) with check ((select private.is_super_admin()));

-- Approving a request: the admins row and the decision in one transaction. SECURITY INVOKER,
-- so it works only for a Super Admin (the rules on both tables apply).
create or replace function public.approve_admin_request(
  p_request uuid,
  p_role text,
  p_permissions jsonb,
  p_squad_ids uuid[],
  p_series_ids uuid[],
  p_expires_at timestamptz,
  p_note text
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  r public.admin_requests;
begin
  select * into r from public.admin_requests where id = p_request for update;
  if not found then raise exception 'Request not found.' using errcode = 'P0002'; end if;
  if r.status <> 'pending' then raise exception 'This request was already decided.' using errcode = 'P0001'; end if;
  insert into public.admins (user_id, role, permissions, squad_ids, series_ids, expires_at, approved_from_request, full_name, member_id, invited_by, deactivated_at)
  values (r.user_id, p_role, coalesce(p_permissions, '{}'::jsonb), coalesce(p_squad_ids, '{}'), coalesce(p_series_ids, '{}'), p_expires_at, r.id, r.full_name, r.member_id, (select auth.uid()), null)
  on conflict (user_id) do update set
    role = excluded.role, permissions = excluded.permissions, squad_ids = excluded.squad_ids, series_ids = excluded.series_ids,
    expires_at = excluded.expires_at, approved_from_request = excluded.approved_from_request,
    full_name = excluded.full_name, member_id = excluded.member_id, deactivated_at = null;
  update public.admin_requests set status = 'approved', decision_note = nullif(trim(p_note), '') where id = r.id;
end;
$$;
revoke all on function public.approve_admin_request(uuid, text, jsonb, uuid[], uuid[], timestamptz, text) from public, anon;
grant execute on function public.approve_admin_request(uuid, text, jsonb, uuid[], uuid[], timestamptz, text) to authenticated;

-- ===========================================================================================
-- 5. Publishing
-- ===========================================================================================

alter table public.blog_posts add column if not exists status text not null default 'published';
alter table public.blog_posts drop constraint if exists blog_posts_status_check;
alter table public.blog_posts add constraint blog_posts_status_check check (status in ('draft', 'published'));

-- Visitors see published stories; admins with Gazette access see drafts too.
-- (Two rules: visitors can't call functions in the private schema.)
drop policy if exists "blog_posts_public_select" on public.blog_posts;
create policy "blog_posts_public_select" on public.blog_posts for select to anon
  using (status = 'published');
drop policy if exists "blog_posts_signed_in_select" on public.blog_posts;
create policy "blog_posts_signed_in_select" on public.blog_posts for select to authenticated
  using (status = 'published' or (select private.has_permission('gazette', 'view')));

-- Without "publish", a writer works on drafts only: can't publish, and can't change or delete a
-- story that is already live. (No signed-in user = the SQL editor or the server's own key.)
create or replace function private.blog_publish_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or private.has_permission('gazette', 'publish') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if (tg_op <> 'INSERT' and old.status = 'published') or (tg_op <> 'DELETE' and new.status = 'published') then
    raise exception 'Your access doesn''t include publishing Gazette stories. Save it as a draft; the Super Admin or an editor with Publish can put it live.' using errcode = '42501';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
drop trigger if exists blog_posts_publish_guard on public.blog_posts;
create trigger blog_posts_publish_guard before insert or update or delete on public.blog_posts for each row execute function private.blog_publish_guard();

-- Making a panel the live one on the site is the Members "publish" action.
create or replace function private.panel_publish_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_active and (tg_op = 'INSERT' or not old.is_active)
     and (select auth.uid()) is not null and not private.has_permission('members', 'publish') then
    raise exception 'Your access doesn''t include making a panel live. Ask the Super Admin.' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists panels_publish_guard on public.panels;
create trigger panels_publish_guard before insert or update on public.panels for each row execute function private.panel_publish_guard();

-- ===========================================================================================
-- 6. The last Super Admin
-- ===========================================================================================

create or replace function private.keep_a_super_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  was_active boolean := old.role = 'super_admin' and old.deactivated_at is null and (old.expires_at is null or old.expires_at > now());
  stays boolean := tg_op = 'UPDATE' and new.role = 'super_admin' and new.deactivated_at is null and new.expires_at is null;
begin
  if was_active and not stays then
    -- One change at a time, so two Super Admins can't remove each other at once.
    perform pg_advisory_xact_lock(hashtext('public.admins:last-super-admin'));
    if not exists (
      select 1 from public.admins a
      where a.user_id <> old.user_id and a.role = 'super_admin'
        and a.deactivated_at is null and (a.expires_at is null or a.expires_at > now())
    ) then
      raise exception 'This is the last active Super Admin. Make someone else Super Admin first.' using errcode = 'P0001';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
drop trigger if exists admins_keep_a_super_admin on public.admins;
create trigger admins_keep_a_super_admin before update or delete on public.admins for each row execute function private.keep_a_super_admin();

-- ===========================================================================================
-- 7. Audit log
-- ===========================================================================================

create or replace function private.audit(p_action text, p_table text, p_target text, p_meta jsonb)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.audit_log (admin_id, actor_label, action, target_table, target_id, metadata)
  values (
    (select auth.uid()),
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email',
    p_action, p_table, p_target, p_meta
  );
$$;

create or replace function private.audit_admins()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  keys text[] := array['role', 'permissions', 'squad_ids', 'series_ids', 'expires_at', 'deactivated_at'];
  b jsonb;
  a jsonb;
  act text;
begin
  if tg_op <> 'INSERT' then
    select jsonb_object_agg(k, to_jsonb(old) -> k) into b from unnest(keys) k;
  end if;
  if tg_op <> 'DELETE' then
    select jsonb_object_agg(k, to_jsonb(new) -> k) into a from unnest(keys) k;
  end if;
  if tg_op = 'UPDATE' and a = b then return null; end if;
  act := case
    when tg_op = 'INSERT' then 'ADMIN_ADDED'
    when tg_op = 'DELETE' then 'ADMIN_REMOVED'
    when old.deactivated_at is null and new.deactivated_at is not null then 'ADMIN_DEACTIVATED'
    when old.deactivated_at is not null and new.deactivated_at is null then 'ADMIN_REACTIVATED'
    when old.role <> 'super_admin' and new.role = 'super_admin' then 'ADMIN_MADE_SUPER'
    else 'ADMIN_ACCESS_CHANGED'
  end;
  perform private.audit(act, 'admins', coalesce(new.user_id, old.user_id)::text,
    jsonb_strip_nulls(jsonb_build_object('before', b, 'after', a, 'name', coalesce(new.full_name, old.full_name))));
  return null;
end;
$$;
drop trigger if exists admins_audit on public.admins;
create trigger admins_audit after insert or update or delete on public.admins for each row execute function private.audit_admins();

create or replace function private.audit_admin_requests()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform private.audit('ADMIN_REQUEST_RECEIVED', 'admin_requests', new.id::text,
      jsonb_build_object('name', new.full_name, 'email', new.email, 'sections', to_jsonb(new.sections_requested)));
  elsif new.status is distinct from old.status then
    perform private.audit('ADMIN_REQUEST_' || upper(new.status), 'admin_requests', new.id::text,
      jsonb_strip_nulls(jsonb_build_object('name', new.full_name, 'email', new.email, 'note', new.decision_note)));
  elsif new.info_requested_at is distinct from old.info_requested_at then
    perform private.audit('ADMIN_REQUEST_INFO_ASKED', 'admin_requests', new.id::text,
      jsonb_build_object('name', new.full_name, 'email', new.email, 'question', new.info_request));
  end if;
  return null;
end;
$$;
drop trigger if exists admin_requests_audit on public.admin_requests;
create trigger admin_requests_audit after insert or update on public.admin_requests for each row execute function private.audit_admin_requests();

create or replace function private.audit_admin_invites()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform private.audit('ADMIN_INVITED', 'admin_invites', new.id::text,
      jsonb_strip_nulls(jsonb_build_object('email', new.email, 'role', new.role, 'permissions', new.permissions, 'squad_ids', to_jsonb(new.squad_ids), 'series_ids', to_jsonb(new.series_ids), 'access_expires_at', new.access_expires_at)));
  elsif new.revoked_at is not null and old.revoked_at is null then
    perform private.audit('ADMIN_INVITE_REVOKED', 'admin_invites', new.id::text, jsonb_build_object('email', new.email));
  elsif new.accepted_at is not null and old.accepted_at is null then
    perform private.audit('ADMIN_INVITE_ACCEPTED', 'admin_invites', new.id::text, jsonb_build_object('email', new.email));
  elsif new.expires_at is distinct from old.expires_at then
    perform private.audit('ADMIN_INVITE_RESENT', 'admin_invites', new.id::text, jsonb_build_object('email', new.email));
  end if;
  return null;
end;
$$;
drop trigger if exists admin_invites_audit on public.admin_invites;
create trigger admin_invites_audit after insert or update on public.admin_invites for each row execute function private.audit_admin_invites();

-- ===========================================================================================
-- 8. Accepting an invitation
-- ===========================================================================================

-- An invited account confirms its email by opening the invitation link: if an open invitation
-- for that address exists, the account joins the admin list with the access chosen upfront.
create or replace function private.accept_admin_invite()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  inv public.admin_invites;
begin
  if new.email_confirmed_at is null or (tg_op = 'UPDATE' and old.email_confirmed_at is not null) then
    return null;
  end if;
  select * into inv from public.admin_invites
  where lower(email) = lower(new.email) and accepted_at is null and revoked_at is null and expires_at > now()
  order by created_at desc limit 1;
  if not found then return null; end if;
  insert into public.admins (user_id, role, permissions, squad_ids, series_ids, expires_at, invited_by, full_name, deactivated_at)
  values (new.id, inv.role, inv.permissions, inv.squad_ids, inv.series_ids, inv.access_expires_at, inv.invited_by, inv.full_name, null)
  on conflict (user_id) do update set
    role = excluded.role, permissions = excluded.permissions, squad_ids = excluded.squad_ids, series_ids = excluded.series_ids,
    expires_at = excluded.expires_at, invited_by = excluded.invited_by, full_name = coalesce(excluded.full_name, public.admins.full_name), deactivated_at = null;
  update public.admin_invites set accepted_at = now(), accepted_user_id = new.id where id = inv.id;
  return null;
end;
$$;
drop trigger if exists on_auth_user_confirmed_accept_invite on auth.users;
create trigger on_auth_user_confirmed_accept_invite
  after insert or update of email_confirmed_at on auth.users
  for each row execute function private.accept_admin_invite();

-- Trigger functions are never called directly.
do $$
declare f text;
begin
  foreach f in array array[
    'private.admin_requests_guard()', 'private.blog_publish_guard()', 'private.panel_publish_guard()',
    'private.keep_a_super_admin()', 'private.audit(text, text, text, jsonb)', 'private.audit_admins()',
    'private.audit_admin_requests()', 'private.audit_admin_invites()', 'private.accept_admin_invite()'
  ] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
  end loop;
end;
$$;

-- Change history for the new tables that hold access decisions is the audit log above; the
-- Gazette's status is covered by the existing blog_posts history trigger.

commit;
