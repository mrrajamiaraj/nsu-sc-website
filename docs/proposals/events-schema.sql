-- DRAFT for review: not a migration, not applied anywhere.
-- What the Events page ("Matchday central") needs that the database doesn't store yet.
-- Once approved, move it to supabase/migrations/ with the next number, test it on a
-- Supabase branch first, and add the matching admin form fields.
--
-- Today lib/events-hub.ts classifies sport, type and code in code (by event id); the
-- columns below let the admin set them instead, and unlock fixtures, brackets, live
-- scores, slots and "Notify me".

-- 1. Classification and registration details on each event --------------------------
alter table public.events
  add column if not exists slug text unique,                      -- "nsu-chess-carrom-2026"
  add column if not exists code text unique,                      -- "NCC'26", unique per edition
  add column if not exists sports text[] not null default '{}',   -- {football}, {chess,carrom}
  add column if not exists event_type text
    check (event_type in ('intra', 'inter-batch', 'inter-university', 'festival')),
  add column if not exists registration_fee text,                 -- "Free", "500 BDT per team"
  add column if not exists team_size text,                        -- "7 + 3 subs"
  add column if not exists slots integer check (slots > 0),
  add column if not exists rules_url text;
-- Status stays derived from dates on the site; the stored `status` column can be dropped
-- once nothing reads it.

-- 2. Fixtures, results and the knockout bracket ---------------------------------------
create table if not exists public.event_matches (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  stage text not null,                    -- "Group A", "Quarter-final", "Final"
  round integer,                          -- bracket column, 1 = first knockout round
  slot integer,                           -- position within the round (for the bracket)
  starts_at timestamptz,
  court text,                             -- "Court 1", "NSU Outdoor"
  home text not null,
  away text not null,
  home_score text,                        -- text: "2", "145/6", "21-18, 21-15"
  away_score text,
  winner text check (winner in ('home', 'away', 'draw')),
  note text,                              -- "FT", "won on penalties"
  updated_at timestamptz not null default now()
);
create index if not exists event_matches_event on public.event_matches (event_id, starts_at);

-- 3. Individual awards (best player, top scorer…) -------------------------------------
create table if not exists public.event_awards (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  award text not null,                    -- "Player of the tournament"
  name text not null,
  player_id uuid references public.players (id) on delete set null,
  sort_order integer not null default 0
);

-- 4. Registered teams (for the "18 / 24 teams" slots bar) -----------------------------
-- Optional: a count the admin updates is enough if team names shouldn't be public.
alter table public.events add column if not exists slots_taken integer check (slots_taken >= 0);

-- 5. "Notify me" sign-ups --------------------------------------------------------------
create table if not exists public.event_notify_signups (
  id uuid primary key default gen_random_uuid(),
  contact text not null check (char_length(contact) between 5 and 120),  -- email or phone
  sports text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- RLS: public read for events, matches and awards; admin-only writes (see the open-write
-- RLS issue: today any signed-in account can write content). Sign-ups: insert only for
-- anon, read only for admins.
alter table public.event_matches enable row level security;
alter table public.event_awards enable row level security;
alter table public.event_notify_signups enable row level security;
drop policy if exists "event_matches_public_read" on public.event_matches;
create policy "event_matches_public_read" on public.event_matches for select to anon, authenticated using (true);
drop policy if exists "event_awards_public_read" on public.event_awards;
create policy "event_awards_public_read" on public.event_awards for select to anon, authenticated using (true);
drop policy if exists "notify_signups_insert" on public.event_notify_signups;
create policy "notify_signups_insert" on public.event_notify_signups for insert to anon, authenticated with check (true);

-- 6. The tournament hub (/events/<series>/<season>) --------------------------------------
-- Series are grouped by code prefix in lib/events-series.ts until event_series is filled in;
-- these columns let the admin own the series and unlock the season sections that only render
-- when there's data (champion photos, final score, partners, organisers, video, FAQs).
alter table public.event_series
  add column if not exists slug text unique,                      -- "ncc" (URL)
  add column if not exists event_type text
    check (event_type in ('intra', 'inter-batch', 'inter-university', 'festival')),
  add column if not exists crest text;                            -- logo/crest image URL
alter table public.events
  add column if not exists cover_image text,                      -- wide photo behind the header
  add column if not exists highlights_url text,                   -- YouTube/Facebook video
  add column if not exists spectators integer check (spectators >= 0),
  add column if not exists final_score text,                      -- single-category final: "3 – 1"
  add column if not exists champion_photos jsonb not null default '{}'::jsonb, -- category -> photo URL
  add column if not exists faqs jsonb not null default '[]'::jsonb;            -- [{q, a}]
create table if not exists public.event_partners (
  event_id uuid not null references public.events (id) on delete cascade,
  sponsor_id uuid not null references public.sponsors (id) on delete cascade,
  primary key (event_id, sponsor_id)
);
create table if not exists public.event_organisers (
  event_id uuid not null references public.events (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  role text,
  primary key (event_id, member_id)
);
-- Seed: NSU Chess & Carrom Season 1 (2019) is shown from lib/events-hub.ts (ARCHIVE_ONLY)
-- until a real events row with code NCC'19 / season 1 exists; add it in the admin to replace it.
