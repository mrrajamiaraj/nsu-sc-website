-- 0045 Hide a member from the site without deleting them.
--
-- A hidden member keeps their record, photo, contact details and place in the order. Visitors
-- can't read the row or the phone, so the member is gone from every public page. Admins with
-- Members access still see them on the Members page and can show them again.
--
-- Run this BEFORE the new code goes live. Nobody is hidden by it, so running it early changes
-- nothing on the site.
--
-- Undo: put back "members_public_select" from 0034 and panel_member_phone from 0039, then
--   alter table public.members drop column is_hidden;   (this shows every hidden member again)

begin;

alter table public.members add column if not exists is_hidden boolean not null default false;

drop policy if exists "members_public_select" on public.members;
create policy "members_public_select" on public.members for select to anon, authenticated
  using (not is_hidden and exists (select 1 from public.panels p where p.id = members.panel_id and p.is_active));

-- 0039, leaving out hidden members.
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
  where c.person_type = 'member' and c.person_id = p_member_id and p.is_active and not m.is_hidden;
$$;
revoke execute on function public.panel_member_phone(uuid) from public;
grant execute on function public.panel_member_phone(uuid) to anon, authenticated, service_role;

commit;

-- Supabase's API learns about the new column at once.
notify pgrst, 'reload schema';
