-- 0043 The admin rules need the authenticator step, in the database too.
--
-- Why: the site asks for the authenticator code (aal2) before any admin page or action, but the
-- database rules only checked that the account is an active admin. A stolen password was enough
-- to read contacts and history, or change content, by calling the Supabase API directly with
-- the public key and a session that never entered a code (aal1).
--
--   * private.is_super_admin() and private.has_permission(), which every admin rule goes
--     through, now need an aal2 session.
--   * public.is_admin() stays as it was: the login page calls it before the code is entered.
--     An admin can also still read their own row of public.admins (0035).
--   * public.send_congrats() is for the site's server only, like clap_blog_post() since 0035:
--     visitors could call it directly and skip the limit.
--
-- Run after 0033 and 0042. Deploy the site first: the code before it calls send_congrats() with
-- the public key, which this refuses. The new code works before and after.

begin;

create or replace function private.mfa_passed()
returns boolean language sql stable set search_path = ''
as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'aal', '') = 'aal2';
$$;
revoke all on function private.mfa_passed() from public, anon;
grant execute on function private.mfa_passed() to authenticated, service_role;

create or replace function private.is_super_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select private.mfa_passed() and exists (
    select 1 from public.admins a
    where a.user_id = (select auth.uid()) and a.role = 'super_admin'
      and a.deactivated_at is null and (a.expires_at is null or a.expires_at > now())
  );
$$;

create or replace function private.has_permission(p_section text, p_action text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select private.mfa_passed() and exists (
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

-- Server only, like clap_blog_post() in 0035.
do $$
begin
  if to_regprocedure('public.send_congrats(uuid)') is not null then
    revoke execute on function public.send_congrats(uuid) from public, anon, authenticated;
    grant execute on function public.send_congrats(uuid) to service_role;
  end if;
end;
$$;

commit;
