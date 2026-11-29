-- Admin access list + login limit. Run in Supabase > SQL Editor (also included at the end of
-- RUN-ALL.sql). Reviewed by hand; it is NOT in supabase/migrations. Safe to run again.
--
-- What it does:
--   1. admin_users: the accounts allowed into /admin. public.is_admin() says whether the
--      signed-in account is on it. The site's login, dashboard and admin toolbar use it.
--   2. Fills the list ONCE (only while it is empty) with every confirmed account that exists
--      today. The last result of this script lists them: check that only club admins are there.
--   3. Login limit: 5 wrong tries from one address in 10 minutes -> wait. Only a hash of the
--      address is kept, for one day.
--   4. Content writes become admin-only: every "any signed-in account may write" rule now
--      requires is_admin(). Before this, anyone who signed up could edit the site.
--   5. Access rules for the event tables added by events-schema.sql (public read, admin write).
--
-- Add an admin later (they sign up / are invited first, in Authentication > Users):
--   insert into public.admin_users (user_id) select id from auth.users where email = 'name@example.com';
-- Remove one:
--   delete from public.admin_users where user_id = (select id from auth.users where email = 'name@example.com');

begin;

-- 1. The list --------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Admins can see the list; nobody can change it through the API (only here, in SQL).
drop policy if exists "admin_users_admin_read" on public.admin_users;
create policy "admin_users_admin_read" on public.admin_users for select to authenticated using (public.is_admin());

-- 2. First fill (skipped once the list has anyone on it) ---------------------------------
insert into public.admin_users (user_id)
select id from auth.users
where email_confirmed_at is not null
  and not exists (select 1 from public.admin_users)
on conflict do nothing;

-- 3. Login limit per address ------------------------------------------------------------
create table if not exists public.admin_login_ip_failures (
  key text not null check (key ~ '^[0-9a-f]{64}$'), -- sha-256 of the address, never the address
  at timestamptz not null default now()
);
create index if not exists admin_login_ip_failures_key_at on public.admin_login_ip_failures (key, at desc);
alter table public.admin_login_ip_failures enable row level security; -- no policies: functions only

-- Seconds to wait before the next try (0 = go ahead).
create or replace function public.admin_login_ip_wait(p_key text)
returns integer
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  n integer;
  oldest timestamptz;
begin
  select count(*), min(at) into n, oldest
  from (
    select at from public.admin_login_ip_failures
    where key = p_key and at > now() - interval '10 minutes'
    order by at desc
    limit 5
  ) recent;
  if n < 5 then
    return 0;
  end if;
  return greatest(0, ceil(extract(epoch from (oldest + interval '10 minutes' - now()))))::integer;
end;
$$;

create or replace function public.admin_login_ip_fail(p_key text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.admin_login_ip_failures where at < now() - interval '1 day';
  insert into public.admin_login_ip_failures (key) values (p_key);
$$;

revoke all on function public.admin_login_ip_wait(text) from public;
revoke all on function public.admin_login_ip_fail(text) from public;
grant execute on function public.admin_login_ip_wait(text) to anon, authenticated;
grant execute on function public.admin_login_ip_fail(text) to anon, authenticated;

-- 4. Writes: admin-only ----------------------------------------------------------------
-- Every public-schema rule for the "authenticated" role that allows everything (true)
-- now requires is_admin(). Rules for visitors (anon) are not touched.
do $$
declare
  p record;
begin
  for p in
    select schemaname, tablename, policyname, cmd
    from pg_policies
    where schemaname = 'public'
      and roles = array['authenticated']::name[]
      and coalesce(qual, 'true') = 'true'
      and coalesce(with_check, 'true') = 'true'
  loop
    if p.cmd = 'INSERT' then
      execute format('alter policy %I on %I.%I with check (public.is_admin())', p.policyname, p.schemaname, p.tablename);
    elsif p.cmd in ('SELECT', 'DELETE') then
      execute format('alter policy %I on %I.%I using (public.is_admin())', p.policyname, p.schemaname, p.tablename);
    else
      execute format('alter policy %I on %I.%I using (public.is_admin()) with check (public.is_admin())', p.policyname, p.schemaname, p.tablename);
    end if;
    raise notice 'admin-only now: %.%', p.tablename, p.policyname;
  end loop;

  -- The old Supabase "media" bucket (photos are on Cloudflare R2 now) had the same rule.
  begin
    alter policy media_authenticated_insert on storage.objects with check (bucket_id = 'media' and public.is_admin());
    alter policy media_authenticated_update on storage.objects using (bucket_id = 'media' and public.is_admin());
    alter policy media_authenticated_delete on storage.objects using (bucket_id = 'media' and public.is_admin());
  exception when others then
    raise notice 'storage rules left as they were: %', sqlerrm;
  end;
end;
$$;

-- 5. Event tables from events-schema.sql (skipped if that hasn't been run) ---------------
do $$
declare
  t text;
begin
  foreach t in array array['event_matches', 'event_awards', 'event_partners', 'event_organisers'] loop
    if to_regclass('public.' || t) is null then
      continue;
    end if;
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_public_read', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || '_public_read', t);
    execute format('drop policy if exists %I on public.%I', t || '_admin_write', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t || '_admin_write', t);
  end loop;

  -- "Notify me" sign-ups: visitors can add one; only admins can read or remove them.
  if to_regclass('public.event_notify_signups') is not null then
    drop policy if exists "notify_signups_admin_read" on public.event_notify_signups;
    create policy "notify_signups_admin_read" on public.event_notify_signups for select to authenticated using (public.is_admin());
    drop policy if exists "notify_signups_admin_delete" on public.event_notify_signups;
    create policy "notify_signups_admin_delete" on public.event_notify_signups for delete to authenticated using (public.is_admin());
  end if;
end;
$$;

commit;

-- Who is on the admin list now (check this):
select u.email, a.added_at
from public.admin_users a
join auth.users u on u.id = a.user_id
order by a.added_at;
