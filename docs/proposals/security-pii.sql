-- Personal data: the public (anon) key may no longer read emails or phone numbers.
-- security/REPORT.md, S-01. Run in Supabase > SQL Editor (also included at the end of
-- RUN-ALL.sql, after members-album.sql, which adds the columns this refers to). Safe to run
-- again. Reviewed by hand; it is NOT in supabase/migrations.
--
-- Before: anyone with the site's public key could read every member's, player's and
-- alumnus's email and phone number straight from the database (88 / 122 / 140 rows).
-- After:
--   - anon can read every column EXCEPT members.email/phone/whatsapp, players.email/phone
--     and alumni.phone (column privileges; RLS on rows is unchanged);
--   - a member's chosen contacts come from member_public_contacts(): email, and phone and
--     WhatsApp only when "Show phone publicly" is on, and only for the active panel;
--   - admins (the authenticated role) still read and edit everything in Admin.
-- The site already reads only the public columns (lib/data/public-columns.ts).
-- If a column is added to one of these tables later, grant it to anon too, or public pages
-- that select it will fail: re-running this file does that.

begin;

do $$
declare
  t record;
  cols text;
begin
  for t in
    select * from (values
      ('members', array['email', 'phone', 'whatsapp']),
      ('players', array['email', 'phone']),
      ('alumni', array['phone'])
    ) as x(tbl, hide)
  loop
    select string_agg(quote_ident(column_name), ', ' order by ordinal_position)
      into cols
      from information_schema.columns
     where table_schema = 'public' and table_name = t.tbl and column_name <> all (t.hide);
    execute format('revoke select on public.%I from anon', t.tbl);
    execute format('grant select (%s) on public.%I to anon', cols, t.tbl);
    raise notice 'anon can no longer read % on %', array_to_string(t.hide, ', '), t.tbl;
  end loop;
end;
$$;

-- A member's public contacts, by the rule the Members page shows.
create or replace function public.member_public_contacts(p_member_id uuid)
returns table (email text, phone text, whatsapp text)
language sql
stable
security definer
set search_path = ''
as $$
  select m.email,
         case when m.show_phone_publicly then m.phone end,
         case when m.show_phone_publicly then m.whatsapp end
    from public.members m
    join public.panels p on p.id = m.panel_id and p.is_active
   where m.id = p_member_id;
$$;
revoke all on function public.member_public_contacts(uuid) from public;
grant execute on function public.member_public_contacts(uuid) to anon, authenticated;

commit;

-- Check: this should now fail with "permission denied for column email" when run as anon
-- (it's only a description here; the SQL editor runs as the owner):
--   set role anon; select email from public.members limit 1; reset role;
