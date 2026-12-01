-- 0036 Control Room, phase 1: admin roles and change history.
--
--   1. Roles on public.admins: super_admin (everything, incl. the admin list), editor (all
--      content), squad_manager (players and officials of their own squads), media (the Gazette).
--      An admin can be deactivated without deleting the account.
--   2. Write rules per role, through private.has_role() / private.manages_squad(). The private
--      schema isn't exposed by the API, so these can't be called from outside.
--   3. public.revisions: every insert, update and delete on the content tables, with the row
--      before and after, who did it and the transaction. The admin uses it for each record's
--      History, Undo and the Bench (deleted records, restorable for 30 days).

begin;

-- ===========================================================================================
-- 1. Roles
-- ===========================================================================================

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

alter table public.admins
  add column if not exists role text not null default 'super_admin',
  add column if not exists squad_ids uuid[] not null default '{}',
  add column if not exists invited_by uuid references auth.users (id) on delete set null,
  add column if not exists mfa_required boolean not null default true,
  add column if not exists deactivated_at timestamptz;
alter table public.admins drop constraint if exists admins_role_check;
alter table public.admins add constraint admins_role_check check (role in ('super_admin', 'editor', 'squad_manager', 'media'));

-- SECURITY DEFINER so the admin-list rules below can use it without recursion; in the private
-- schema so it isn't callable through the API.
create or replace function private.has_role(p_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where a.user_id = (select auth.uid()) and a.deactivated_at is null and a.role = any (p_roles)
  );
$$;

-- Editors and super admins manage every squad; a squad manager only the squads listed for them.
create or replace function private.manages_squad(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where a.user_id = (select auth.uid()) and a.deactivated_at is null
      and (a.role in ('super_admin', 'editor') or (a.role = 'squad_manager' and p_team = any (a.squad_ids)))
  );
$$;

revoke all on function private.has_role(text[]) from public;
revoke all on function private.manages_squad(uuid) from public;
grant execute on function private.has_role(text[]) to authenticated, service_role;
grant execute on function private.manages_squad(uuid) to authenticated, service_role;

-- Any active admin (reads only the caller's own row, under the rule from 0035).
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()) and deactivated_at is null);
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- The admin list: everyone reads their own row (0035); super admins read and change all rows.
grant select, insert, update, delete on table public.admins to authenticated;
drop policy if exists "admins_super_read" on public.admins;
create policy "admins_super_read" on public.admins for select to authenticated using (private.has_role(array['super_admin']));
drop policy if exists "admins_super_write" on public.admins;
create policy "admins_super_write" on public.admins for all to authenticated
  using (private.has_role(array['super_admin'])) with check (private.has_role(array['super_admin']));

-- ===========================================================================================
-- 2. Write rules per role
-- ===========================================================================================

do $$
declare
  t text;
  editors constant text := 'private.has_role(array[''super_admin'', ''editor''])';
begin
  -- Content only editors (and super admins) change.
  foreach t in array array[
    'achievements', 'alumni', 'alumni_class_years', 'event_series', 'events', 'members', 'panels',
    'registration_settings', 'site_content', 'sponsors', 'teams',
    'event_matches', 'event_awards', 'event_partners', 'event_organisers'
  ] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop policy if exists %I on public.%I', t || '_admin_write', t);
    execute format('create policy %I on public.%I for all to authenticated using (%s) with check (%s)', t || '_admin_write', t, editors, editors);
  end loop;

  -- The Gazette: editors and the media team.
  drop policy if exists "blog_posts_admin_write" on public.blog_posts;
  create policy "blog_posts_admin_write" on public.blog_posts for all to authenticated
    using (private.has_role(array['super_admin', 'editor', 'media']))
    with check (private.has_role(array['super_admin', 'editor', 'media']));

  -- Squads: editors, or the squad's own manager.
  foreach t in array array['players', 'team_staff', 'team_officials'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop policy if exists %I on public.%I', t || '_admin_write', t);
    execute format('create policy %I on public.%I for all to authenticated using (private.manages_squad(team_id)) with check (private.manages_squad(team_id))', t || '_admin_write', t);
  end loop;
end;
$$;

-- Contact details: every admin reads them; editors write all, a squad manager their players'.
drop policy if exists "contact_details_admin_write" on public.contact_details;
drop policy if exists "contact_details_admin_read" on public.contact_details;
create policy "contact_details_admin_read" on public.contact_details for select to authenticated using (public.is_admin());
create policy "contact_details_admin_write" on public.contact_details for all to authenticated
  using (
    private.has_role(array['super_admin', 'editor'])
    or (person_type = 'player' and exists (select 1 from public.players p where p.id = person_id and private.manages_squad(p.team_id)))
  )
  with check (
    private.has_role(array['super_admin', 'editor'])
    or (person_type = 'player' and exists (select 1 from public.players p where p.id = person_id and private.manages_squad(p.team_id)))
  );

-- Members of past panels: every admin can read them (the write rule above is editors only).
drop policy if exists "members_admin_read" on public.members;
create policy "members_admin_read" on public.members for select to authenticated using (public.is_admin());

-- ===========================================================================================
-- 3. Change history
-- ===========================================================================================

create table if not exists public.revisions (
  id bigint generated always as identity primary key,
  table_name text not null,
  row_key text not null,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  before jsonb,
  after jsonb,
  admin_id uuid,
  txid bigint not null default txid_current(),
  created_at timestamptz not null default now()
);
create index if not exists revisions_row on public.revisions (table_name, row_key, created_at desc);
create index if not exists revisions_txid on public.revisions (txid);
create index if not exists revisions_recent on public.revisions (created_at desc);
alter table public.revisions enable row level security;
revoke all on table public.revisions from anon, authenticated;
grant select on table public.revisions to authenticated;
drop policy if exists "revisions_admin_read" on public.revisions;
create policy "revisions_admin_read" on public.revisions for select to authenticated using (public.is_admin());

create or replace function private.record_revision()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  j jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  k text;
begin
  if tg_op = 'UPDATE' and to_jsonb(old) = to_jsonb(new) then
    return null;
  end if;
  k := coalesce(
    j ->> 'id',
    j ->> 'page_key',
    case when j ? 'person_type' then (j ->> 'person_type') || ':' || (j ->> 'person_id') end,
    case when j ? 'event_id' then (j ->> 'event_id') || ':' || coalesce(j ->> 'sponsor_id', j ->> 'member_id', '') end,
    case when j ? 'team_id' and j ? 'member_id' then (j ->> 'team_id') || ':' || (j ->> 'member_id') end,
    md5(j::text)
  );
  insert into public.revisions (table_name, row_key, action, before, after, admin_id)
  values (
    tg_table_name, k, tg_op,
    case when tg_op <> 'INSERT' then to_jsonb(old) end,
    case when tg_op <> 'DELETE' then to_jsonb(new) end,
    (select auth.uid())
  );
  -- Now and then, drop history older than 90 days.
  if random() < 0.005 then
    delete from public.revisions where created_at < now() - interval '90 days';
  end if;
  return null;
end;
$$;
revoke all on function private.record_revision() from public;

do $$
declare
  t text;
begin
  foreach t in array array[
    'achievements', 'alumni', 'alumni_class_years', 'blog_posts', 'event_series', 'events', 'members',
    'panels', 'players', 'registration_settings', 'site_content', 'sponsors', 'team_staff', 'teams',
    'contact_details', 'team_officials', 'event_matches', 'event_awards', 'event_partners', 'event_organisers'
  ] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop trigger if exists %I on public.%I', t || '_revisions', t);
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function private.record_revision()', t || '_revisions', t);
  end loop;
end;
$$;

commit;
