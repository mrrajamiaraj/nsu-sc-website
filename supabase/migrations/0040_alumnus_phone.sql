-- 0040 Phone numbers of alumni are public.
--
-- The same as 0039 does for the current panel: visitors can read an alumnus's phone number,
-- whatever their "Show contact publicly" switch says. contact_details itself stays closed, and
-- this function hands out the phone alone, one alumnus at a time. The Security Advisor lists it
-- as a warning (SECURITY DEFINER, callable by visitors), which is expected here.
--
-- To undo: drop function public.alumnus_phone(uuid);

begin;

create or replace function public.alumnus_phone(p_alumnus_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select c.phone
  from public.contact_details c
  join public.alumni a on a.id = c.person_id
  where c.person_type = 'alumni' and c.person_id = p_alumnus_id;
$$;
revoke execute on function public.alumnus_phone(uuid) from public;
grant execute on function public.alumnus_phone(uuid) to anon, authenticated, service_role;

-- The API picks up the new function straight away.
notify pgrst, 'reload schema';

commit;
