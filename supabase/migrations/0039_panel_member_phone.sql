-- 0039 Phone numbers of the current panel are public.
--
-- Visitors can read the phone number of any member of the active panel, whatever their "Show
-- contact publicly" switch says. Email and WhatsApp still follow that switch, and players, alumni
-- and past panels are unchanged.
--
-- A row rule can't open one column, so contact_details stays closed and this function hands out
-- the phone alone, one member at a time. It has to be SECURITY DEFINER and callable by visitors;
-- the Security Advisor lists that as a warning, which is expected here.
--
-- To undo: drop function public.panel_member_phone(uuid);

begin;

create or replace function public.panel_member_phone(p_member_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select c.phone
  from public.contact_details c
  join public.members m on m.id = c.person_id
  join public.panels p on p.id = m.panel_id
  where c.person_type = 'member' and c.person_id = p_member_id and p.is_active;
$$;
revoke execute on function public.panel_member_phone(uuid) from public;
grant execute on function public.panel_member_phone(uuid) to anon, authenticated, service_role;

-- The API picks up the new function straight away.
notify pgrst, 'reload schema';

commit;
