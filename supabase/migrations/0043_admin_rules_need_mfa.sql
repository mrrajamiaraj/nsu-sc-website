-- 0043 The admin rules need the authenticator step.
--
--   1. private.is_super_admin() and private.has_permission(), which every admin rule goes through,
--      follow the site's own rule: a session past the authenticator step (aal2).
--      public.is_admin() and an admin's own row stay readable before it: signing in needs them.
--   2. public.send_congrats() is called by the site's server only, like clap_blog_post() since
--      0035. Skipped where 0033 (the congrats counter) hasn't been run.
--
-- Needs 0042 (its rules for reading use the same functions). It stops if 0042 is missing.
--
-- Deploy the site first, then run this: the code before it calls send_congrats() with the public
-- key, which this migration refuses. The new code works with and without it.
--
-- Undo: run section 2 of 0038 again for the two functions, and
-- grant execute on function public.send_congrats(uuid) to anon, authenticated;

begin;

do $$
begin
  if to_regprocedure('private.readable_history()') is null then
    raise exception 'Run 0042_audit_follow_ups.sql first.';
  end if;
end;
$$;

-- ===========================================================================================
-- 1. The authenticator step
-- ===========================================================================================

create or replace function private.past_mfa()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'aal', '') = 'aal2';
$$;
revoke all on function private.past_mfa() from public, anon;
grant execute on function private.past_mfa() to authenticated, service_role;

create or replace function private.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.past_mfa() and exists (
    select 1 from public.admins a
    where a.user_id = (select auth.uid()) and a.role = 'super_admin'
      and a.deactivated_at is null and (a.expires_at is null or a.expires_at > now())
  );
$$;

create or replace function private.has_permission(p_section text, p_action text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.past_mfa() and exists (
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

-- ===========================================================================================
-- 2. Counting congrats is the server's job
-- ===========================================================================================

do $$
begin
  if to_regprocedure('public.send_congrats(uuid)') is not null then
    revoke all on function public.send_congrats(uuid) from public, anon, authenticated;
    grant execute on function public.send_congrats(uuid) to service_role;
  end if;
end;
$$;

commit;
