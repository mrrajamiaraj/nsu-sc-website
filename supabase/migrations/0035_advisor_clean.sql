-- 0035 Clears the Security Advisor warnings left after 0034.
--   1. is_admin() no longer needs SECURITY DEFINER: each signed-in account may read only its own
--      row of public.admins, which is exactly what is_admin() answers.
--   2. clap_blog_post() ("Send congrats") is called by the site's server with the service role,
--      not by visitors directly (app/api/blog/[id]/clap/route.ts).

begin;

drop policy if exists "admins_read_own_row" on public.admins;
create policy "admins_read_own_row" on public.admins for select to authenticated
  using (user_id = (select auth.uid()));
grant select on table public.admins to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

do $$
begin
  if to_regprocedure('public.clap_blog_post(uuid)') is not null then
    revoke execute on function public.clap_blog_post(uuid) from public, anon, authenticated;
    grant execute on function public.clap_blog_post(uuid) to service_role;
  end if;
end;
$$;

commit;
