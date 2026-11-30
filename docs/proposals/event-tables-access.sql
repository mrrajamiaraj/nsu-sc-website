-- Access rules for the tables the other proposals add. Run in Supabase > SQL Editor (also part
-- of RUN-ALL.sql). Reviewed by hand; it is NOT in supabase/migrations. Safe to run again.
-- Needs supabase/migrations/0034_security_hardening.sql first (public.is_admin()).
--
-- (This replaces the old admin-access.sql: the admin list, is_admin() and admin-only writes on
-- the existing tables are now in migration 0034.)
--
--   1. Event tables from events-schema.sql: everyone reads, admins write.
--   2. "Notify me" sign-ups: visitors can add one; only admins can read or remove them.
--   3. Safety net: any rule left that lets EVERY signed-in account write becomes admin-only.

begin;

do $$
declare
  t text;
  p record;
begin
  -- 1.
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

  -- 2.
  if to_regclass('public.event_notify_signups') is not null then
    drop policy if exists "notify_signups_admin_read" on public.event_notify_signups;
    create policy "notify_signups_admin_read" on public.event_notify_signups for select to authenticated using (public.is_admin());
    drop policy if exists "notify_signups_admin_delete" on public.event_notify_signups;
    create policy "notify_signups_admin_delete" on public.event_notify_signups for delete to authenticated using (public.is_admin());
  end if;

  -- 3.
  for p in
    select tablename, policyname, cmd
    from pg_policies
    where schemaname = 'public'
      and roles = array['authenticated']::name[]
      and cmd <> 'SELECT'
      and coalesce(qual, 'true') = 'true'
      and coalesce(with_check, 'true') = 'true'
  loop
    if p.cmd = 'INSERT' then
      execute format('alter policy %I on public.%I with check (public.is_admin())', p.policyname, p.tablename);
    elsif p.cmd = 'DELETE' then
      execute format('alter policy %I on public.%I using (public.is_admin())', p.policyname, p.tablename);
    else
      execute format('alter policy %I on public.%I using (public.is_admin()) with check (public.is_admin())', p.policyname, p.tablename);
    end if;
    raise notice 'admin-only now: %.%', p.tablename, p.policyname;
  end loop;
end;
$$;

commit;
