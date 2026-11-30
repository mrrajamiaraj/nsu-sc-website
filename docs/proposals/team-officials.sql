-- Team officials: each squad's Team Manager, Coach and Team In-Charges, with a role and an
-- order. Run in Supabase > SQL Editor (also at the end of RUN-ALL.sql). Reviewed by hand; it
-- is NOT in supabase/migrations. Safe to run again. Needs supabase/migrations/0034 first (is_admin()).
--
-- A club member is LINKED (member_id): their name and photo are always read from the member
-- record, so a new photo in Admin > Members shows on the team page too. Only someone outside
-- the club (e.g. a hired coach) has a name and photo of their own here.
--
-- What it moves:
--   1. Every team_staff link (Executive -> Team Manager, Sub-Executive -> Team In-Charge),
--      in the members' admin order. team_staff itself is left in place, unused.
--   2. Officials typed into a squad's PLAYER list ("Team Manager", "Coach") whose name
--      matches a current member (spelling, dots and capitals ignored) become member links,
--      and their player rows (and own photos) are removed. Their old photo addresses go into
--      retired_photos; `node scripts/delete-retired-photos.mjs --apply` deletes the files.
--   3. Anyone else typed in as an official stays as a non-member official with their name
--      and photo (their player row is removed too).

begin;

create table if not exists public.team_officials (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  member_id uuid references public.members (id) on delete cascade,
  name text,   -- non-members only
  photo text,  -- non-members only
  role text not null check (role in ('Team Manager', 'Coach', 'Team In-Charge')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  check (member_id is not null or (name is not null and length(trim(name)) > 0))
);
create unique index if not exists team_officials_team_member on public.team_officials (team_id, member_id) where member_id is not null;
create index if not exists team_officials_team on public.team_officials (team_id, sort_order);

alter table public.team_officials enable row level security;
drop policy if exists "team_officials_public_read" on public.team_officials;
create policy "team_officials_public_read" on public.team_officials for select to anon, authenticated using (true);
drop policy if exists "team_officials_admin_write" on public.team_officials;
create policy "team_officials_admin_write" on public.team_officials for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Photos taken out of use, for scripts/delete-retired-photos.mjs.
create table if not exists public.retired_photos (
  url text primary key,
  reason text,
  created_at timestamptz not null default now()
);
alter table public.retired_photos enable row level security;
drop policy if exists "retired_photos_public_read" on public.retired_photos;
create policy "retired_photos_public_read" on public.retired_photos for select to anon, authenticated using (true);

-- 1. The existing member links ---------------------------------------------------------
insert into public.team_officials (team_id, member_id, role, sort_order)
select s.team_id, s.member_id,
       case when m.tier = 'Executive' then 'Team Manager' else 'Team In-Charge' end,
       coalesce(m.sort_order, 0)
from public.team_staff s
join public.members m on m.id = s.member_id
where m.tier in ('Executive', 'Sub-Executive')
  -- Only the first time: afterwards the admin's Officials editor is the record.
  and not exists (select 1 from public.team_officials)
on conflict do nothing;

-- 2 and 3. Officials typed into player lists -------------------------------------------
create temporary table typed_officials on commit drop as
select p.id as player_id, p.team_id, p.name, p.photo,
       case when p.position ~* 'coach' then 'Coach' else 'Team Manager' end as role,
       p.sort_order,
       (select m.id
          from public.members m
          join public.panels pa on pa.id = m.panel_id and pa.is_active
         where regexp_replace(lower(m.name), '[^a-z]', '', 'g') = regexp_replace(lower(p.name), '[^a-z]', '', 'g')
         limit 1) as member_id
from public.players p
where p.position ~* '(team\s*manager|^\s*manager|coach)';

insert into public.team_officials (team_id, member_id, role, sort_order)
select team_id, member_id, role, -1 from typed_officials where member_id is not null
on conflict do nothing;

insert into public.team_officials (team_id, name, photo, role, sort_order)
select t.team_id, initcap(lower(t.name)), t.photo, t.role, t.sort_order
from typed_officials t
where t.member_id is null
  and not exists (select 1 from public.team_officials o where o.team_id = t.team_id and o.member_id is null and lower(o.name) = lower(t.name));

-- A member's own photo replaces the one typed in with the player row.
insert into public.retired_photos (url, reason)
select photo, 'official now linked to the member record'
from typed_officials where member_id is not null and photo is not null
on conflict do nothing;

delete from public.players where id in (select player_id from typed_officials);

commit;

-- Every squad's officials now:
select t.name as team, o.role, coalesce(m.name, o.name) as official, case when o.member_id is null then 'not a member' else 'member' end as linked
from public.team_officials o
join public.teams t on t.id = o.team_id
left join public.members m on m.id = o.member_id
order by t.name, case o.role when 'Team Manager' then 0 when 'Coach' then 1 else 2 end, o.sort_order;
