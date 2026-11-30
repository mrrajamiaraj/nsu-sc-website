-- ALL pending database updates in one go. Paste the whole file into Supabase > SQL Editor > Run.
-- Safe to run again: every change is 'if not exists' or keyed, so a second run changes nothing new.
-- Order: member photo crop fields, event details, speed indexes, blog stories, admin access list, team officials, personal-data lockdown.
-- The last result lists who is on the admin list: check that only club admins are there.

-- ============================================================================
-- docs/proposals/members-album.sql
-- ============================================================================
-- The Panel Album: run this once in the Supabase SQL editor (Project > SQL editor).
-- Reviewed by hand; it is NOT in supabase/migrations, so nothing applies it automatically.
-- Safe to re-run: every column is added only if missing. It changes no existing data.
--
-- Adds the member details the album's card backs show. The bio uses the existing
-- additional_info column. Each value shows on /members only once it is filled in for that
-- member in Admin > Members.
--
-- Phone numbers and WhatsApp stay off the public page until "Show phone publicly" is turned
-- on for that member (off by default).
--
-- photo_focus_x / photo_focus_y / photo_zoom hand-tune one portrait's crop. Empty means the
-- site frames the photo automatically (head top at 12% of the card, chin near 45%).

begin;

alter table public.members
  add column if not exists department text,
  add column if not exists batch text,
  add column if not exists sport text,
  add column if not exists instagram text,
  add column if not exists whatsapp text,
  add column if not exists show_phone_publicly boolean not null default false,
  add column if not exists photo_focus_x numeric check (photo_focus_x between 0 and 100),
  add column if not exists photo_focus_y numeric check (photo_focus_y between 0 and 100),
  add column if not exists photo_zoom numeric check (photo_zoom between 0.5 and 3);

commit;


-- ============================================================================
-- docs/proposals/events-schema.sql
-- ============================================================================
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


-- ============================================================================
-- docs/proposals/perf-indexes.sql
-- ============================================================================
-- Performance: indexes for the columns the site filters and sorts on.
-- Run once in the Supabase SQL editor (Project > SQL editor). Safe to re-run (IF NOT EXISTS).
-- Not in supabase/migrations, so nothing applies it automatically.
--
-- Since the public pages became static (perf phase 1), these queries run only when a page is
-- rebuilt (hourly, every 5 minutes for events, or right after an admin save), not per
-- visitor. The tables are small, so the gain is modest: faster rebuilds and admin lists.

-- Members page: the active panel, then its members in order.
create index if not exists panels_active_idx on public.panels (is_active) where is_active;
create index if not exists members_panel_order_idx on public.members (panel_id, sort_order);

-- Squad pages: players by team, in order; staff by team.
create index if not exists players_team_order_idx on public.players (team_id, sort_order);
create index if not exists team_staff_team_idx on public.team_staff (team_id);

-- Events and achievements: by date (and the tiebreaks the pages use).
create index if not exists events_created_idx on public.events (created_at);
create index if not exists events_date_idx on public.events (date desc nulls last);
create index if not exists achievements_date_idx on public.achievements (date desc nulls last, created_at);

-- Blog: newest first, and stories by address.
create index if not exists blog_posts_date_idx on public.blog_posts (date desc, created_at desc);

-- Alumni: by panel (class year), in order.
create index if not exists alumni_year_order_idx on public.alumni (class_year_id, sort_order);


-- ============================================================================
-- docs/proposals/blog-gazette.sql
-- ============================================================================
-- The NSU SC Gazette: run this once in the Supabase SQL editor (Project > SQL editor).
-- Reviewed by hand; it is NOT in supabase/migrations, so nothing applies it automatically.
-- Safe to re-run: columns and tables are added only if missing, and the stories are keyed
-- by slug (re-running updates them to the text below).
--
-- 1. Adds the Gazette fields to blog_posts.
-- 2. Removes the four demo posts (fictional teams and people, no body).
-- 3. Publishes ten real stories, written from the club's own records; newest first by date.
-- 4. Adds the "Send congrats" count for stories.

begin;

-- 1. Gazette fields ---------------------------------------------------------------------
alter table public.blog_posts
  add column if not exists slug text,
  add column if not exists sport text,
  add column if not exists author_role text,
  add column if not exists author_photo text,
  add column if not exists cover_credit text,
  add column if not exists cover_caption text,
  add column if not exists tags text[] not null default '{}',
  add column if not exists related_event_id uuid references public.events (id) on delete set null,
  add column if not exists related_achievement_id uuid references public.achievements (id) on delete set null,
  add column if not exists related_team_id uuid references public.teams (id) on delete set null,
  -- Links to site pages shown with the story: [{"label", "href", "kind": "page" | "join"}].
  add column if not exists related_links jsonb not null default '[]';

create unique index if not exists blog_posts_slug_key on public.blog_posts (slug) where slug is not null;

-- 2. Remove the demo posts ------------------------------------------------------------------
delete from public.blog_posts
where id in (
  'dcc4893b-7026-492f-8189-31cca8a84963', -- Thunder Lions Clinch Third Straight Championship
  '698fc437-5d60-4ca4-a336-96c6178b5d36', -- Inside the Cricket Tournament 2026 Build-Up (Storm Strikers)
  'bbd02275-643c-4dc3-b8fb-bbae149ddbcf', -- Player Spotlight: Rahim Ahmed
  'f21a77a7-332e-43fb-b6f6-500a009673d3'  -- Recap: Annual Sports Excellence Awards
);

-- 3. Ten real stories --------------------------------------------------------------------------
-- Body blocks are HTML: <p>, <blockquote> (pull quote, no attribution), <table>, <h2>,
-- <ul class="events"> / <ul class="people"> (the site adds each event's code and thumbnail,
-- or each person's portrait) and <aside class="callout">.
insert into public.blog_posts
  (slug, title, excerpt, content, category, sport, author, author_role, date, read_time_minutes,
   cover_image, cover_caption, cover_credit, tags, related_event_id, related_achievement_id, related_team_id,
   related_links)
values
  (
    'mridul-futsal-league-bangladesh-2026',
    'Mridul captains IM10 FC to the Futsal League Bangladesh title',
    'Kazi Ibrahim Ahamed Mridul led his team to the 2026 title and was named Best Player of the Tournament.',
    $html$<p>Kazi Ibrahim Ahamed Mridul has had a season to remember. As captain of IM10 FC, he led his side to the Futsal League Bangladesh 2026 championship, and he finished the tournament with the Best Player award.</p><p>It's a long way from the NAC-SAC corridors at North South University, where many NSUers first knew him, to a national futsal final. Mridul made that journey by leading from the front: setting the tempo, organising the team around him, and stepping up when the matches got tight.</p><blockquote><p>From the NAC-SAC corridors to the national stage.</p></blockquote><p>Winning a league is a team effort. Being named the best player in it is a personal statement. Mridul did both in the same tournament.</p><p>For NSU Games &amp; Sports Club, his success is a reminder of what NSU students can achieve in competitive sport beyond campus. It's also a challenge to the next generation of players coming through our squads.</p><p>Congratulations, Captain. The club is proud of you.</p>$html$,
    'Profiles', 'Futsal', 'NSU SC Media Team', 'NSU Games & Sports Club', date '2026-11-28', 1,
    'https://pub-daabb81a0a394b2da1bd163e412287b8.r2.dev/achievements/76a9fb2c-60f9-4287-b774-6126a7b0245c.webp',
    'The club''s Champion poster for Kazi Ibrahim Ahamed Mridul.', 'NSU Games & Sports Club', array['futsal', 'profiles', 'achievements']::text[],
    null::uuid, '382c49a4-67c5-4ae2-9453-2503a29aa1a2'::uuid, null::uuid,
    '[{"label": "Futsal events", "href": "/events?sport=futsal#archive-heading", "kind": "page"}, {"label": "Join the club: futsal trials", "href": "/contact?topic=trials&squad=Football%20Male#contact-form", "kind": "join"}]'::jsonb
  ),
  (
    'chess-carrom-2026-season-2-results',
    'Chess & Carrom Season 2: all the champions',
    'Four titles were decided at NSU Main Plaza as Season 2 of NSU Chess & Carrom came to a close.',
    $html$<p>NSU Chess &amp; Carrom returned for Season 2 in 2026, with NSU Main Plaza as its home. It's one of the club's most accessible events: no squad trials and no kit, just a board, a strike and a lot of focus.</p><p>The tournament was played across four categories, and here is who took home the titles:</p><table><thead><tr><th>Category</th><th>Champion</th></tr></thead><tbody><tr><td>Male Doubles</td><td>Shadow Hunters</td></tr><tr><td>Female Doubles</td><td>Double Trouble</td></tr><tr><td>Mixed Doubles</td><td>She &amp; Coach</td></tr><tr><td>Chess</td><td>Ragib Arif Sharar</td></tr></tbody></table><blockquote><p>One club, every sport, and that includes the board games.</p></blockquote><p>Events like Chess &amp; Carrom are where many students take part in club activities for the first time. They're also where some go on to volunteer, organise, and eventually join the panel.</p><p>Thank you to every player, volunteer and spectator who made Season 2 happen.</p>$html$,
    'Results', 'Chess & Carrom', 'NSU SC Media Team', 'NSU Games & Sports Club', date '2026-11-27', 1,
    'https://pub-daabb81a0a394b2da1bd163e412287b8.r2.dev/events/f6915586-6ce5-45cf-a3f9-dc323806b563.webp',
    'The NSU Chess & Carrom Season 2 poster.', 'NSU Games & Sports Club', array['chess', 'carrom', 'results']::text[],
    'a7dfeee3-fdb6-4c20-a2f1-1530aa61fe1d'::uuid, null::uuid, null::uuid,
    '[{"label": "The trophy room", "href": "/achievements", "kind": "page"}]'::jsonb
  ),
  (
    'punab-july-uprising-memorial-award-2026',
    'NSU SC named Appreciation Partner at the PUNAB July Uprising Memorial Award 2026',
    'The club was recognised for its work with the community at this year''s memorial award.',
    $html$<p>North South University Games &amp; Sports Club was recognised as an Appreciation Partner of the PUNAB July Uprising Memorial Award 2026.</p><p>The recognition reflects the club's community work beyond the pitch. It comes alongside a busy year of tournaments, including NSU Chess &amp; Carrom, the NSU Basketball League, Shuttle Masters and the inter-batch cricket and football tournaments.</p><blockquote><p>The club's work doesn't stop at the final whistle.</p></blockquote><p>A student-run club depends on the people who give their time: the panel, the volunteers, the players and the partners who back our events. This recognition belongs to all of them.</p><p>Thank you to PUNAB for the honour, and to everyone who supported the club along the way.</p>$html$,
    'Club news', 'Club', 'NSU SC Media Team', 'NSU Games & Sports Club', date '2026-11-26', 1,
    'https://pub-daabb81a0a394b2da1bd163e412287b8.r2.dev/achievements/3286493f-119c-41e7-80cb-e753f38f922d.webp',
    'The club on stage with the Club Excellence Award 2026.', 'NSU Games & Sports Club', array['club news', 'recognition']::text[],
    null::uuid, 'd09cef27-371e-4b86-a6a5-d493b57891db'::uuid, null::uuid,
    '[{"label": "About the club", "href": "/about", "kind": "page"}]'::jsonb
  ),
  (
    '2026-events-in-review',
    '2026 in review: seven tournaments, one club',
    'From the basketball court to the badminton hall, here''s every event NSU SC ran in 2026.',
    $html$<p>2026 has been one of the club's busiest years. Here's every event on the calendar:</p><ul class="events"><li><a href="/events/nsu-chess-carrom-2026">NSU Chess &amp; Carrom 2026 (Season 2)</a>: four titles decided at NSU Main Plaza.</li><li><a href="/events/nsu-basketball-league-nbl-2026">NSU Basketball League (NBL) 2026, Season 1</a>: the first season of the club's basketball league.</li><li><a href="/events/nsu-world-cup-fiesta-2026">NSU World Cup Fiesta 2026</a>: football, fans and a festival atmosphere on campus.</li><li><a href="/events/khar-nights-2026">Khar Nights</a>: a night event from the 2026 calendar.</li><li><a href="/events/nsu-inter-batch-cricket-tournament-2026">NSU Inter Batch Cricket Tournament 2026</a>: batches went head to head for cricket bragging rights.</li><li><a href="/events/nsu-inter-batch-football-tournament-2026">NSU Inter Batch Football Tournament 2026</a>: the same rivalry, on the football pitch.</li><li><a href="/events/nsusc-shuttle-masters-2026">NSUSC Shuttle Masters 2026, Season 2</a>: the badminton competition returned for another season.</li></ul><blockquote><p>Seven tournaments. Hundreds of players. One club.</p></blockquote><p>Every one of these was organised by students, for students. If you played, volunteered or cheered from the sidelines, thank you.</p><aside class="callout"><p>Want to be part of the next one? Sign-ups for squads are open, and the panel will contact you about trials for your sport.</p><p><a href="/contact?topic=trials#contact-form">Join the club</a></p></aside>$html$,
    'Club news', 'Multi-sport', 'NSU SC Media Team', 'NSU Games & Sports Club', date '2026-11-25', 1,
    'https://pub-daabb81a0a394b2da1bd163e412287b8.r2.dev/events/fa4f609e-9ac0-47ce-859e-ddf559bf51ba.webp',
    'A match at the NSU Inter Batch Football Tournament 2026.', 'NSU Games & Sports Club', array['events', 'review', '2026']::text[],
    null::uuid, null::uuid, null::uuid,
    '[{"label": "Every 2026 event", "href": "/events?year=2026#archive-heading", "kind": "page"}, {"label": "Join the club", "href": "/contact?topic=trials#contact-form", "kind": "join"}]'::jsonb
  ),
  (
    'meet-the-panel-2025-26',
    'Meet the panel running NSU SC in 2025–26',
    '90 students and one faculty advisor keep the club running. Here are the people at the top.',
    $html$<p>Every tournament, trial and result on this site starts with the panel. For 2025–26, the club is run by 90 students across four tiers, guided by a faculty advisor.</p><h2>The leadership</h2><ul class="people"><li><a href="/members?person=mr-hasan-a-mamun">Mr. Hasan A Mamun</a>: Faculty Advisor</li><li><a href="/members?person=md-sayedul-karim-sikder">Md Sayedul Karim Sikder</a>: President</li><li><a href="/members?person=eraj-chowdhury">Eraj Chowdhury</a>: General Secretary &amp; Acting Treasurer</li><li><a href="/members?person=md-rakibul-islam-shanto">Md. Rakibul Islam Shanto</a>: Joint Secretary</li><li><a href="/members?person=shimanto-majumder">Shimanto Majumder</a>: Joint Secretary</li></ul><p>Behind them are 25 sub-executive members and 60 general members. They handle the planning, logistics, media and matchday work that turns an idea into an event.</p><blockquote><p>Every result on this site started with someone on the panel saying yes.</p></blockquote><aside class="callout"><p>Want to help run the club? Panel elections are held every year. Ask the current panel how nominations work and what each role involves.</p><p><a href="/contact?topic=other&amp;to=Panel#contact-form">Ask the panel</a></p></aside>$html$,
    'Behind the scenes', 'Club', 'NSU SC Media Team', 'NSU Games & Sports Club', date '2026-11-24', 1,
    'https://pub-daabb81a0a394b2da1bd163e412287b8.r2.dev/members/df8bb8f8-c98a-4125-8cf2-00d5db4d1f2e.webp',
    'Md. Sayedul Karim Sikder, President of NSU SC for 2025–26.', 'NSU Games & Sports Club', array['panel', 'members', 'behind the scenes']::text[],
    null::uuid, null::uuid, null::uuid,
    '[{"label": "The panel", "href": "/members", "kind": "page"}, {"label": "Past panels", "href": "/alumni", "kind": "page"}, {"label": "Contact the club", "href": "/contact", "kind": "page"}]'::jsonb
  ),
  (
    'nbl-2026-season-1-results',
    'NBL Season 1: Old Bits and Team Mad take the first titles',
    'The first NSU Basketball League was played at the NSU Indoor, with male, female and co-ed categories.',
    $html$<p>The NSU Basketball League began in 2026. Its first season was played at the NSU Indoor on 29 August, hosted by NSU Games &amp; Sports Club, with teams competing in male, female and co-ed categories.</p><p>Old Bits won the male title. In the co-ed category, Team Mad finished first and Oldies second. Panda Squad were runners-up in the female category.</p><blockquote><p>Every league has a first season. This one now has its first champions.</p></blockquote><p>A first season sets the standard for the ones that follow. The teams that played in NBL 2026 are now the names the next season's teams will be chasing.</p><p>Thank you to every player, volunteer and supporter who filled the NSU Indoor for Season 1.</p><aside class="callout"><p>Want to play in the next season? Let the panel know through the contact form.</p><p><a href="/contact?topic=trials#contact-form">Get in touch</a></p></aside>$html$,
    'Results', 'Basketball', 'NSU SC Media Team', 'NSU Games & Sports Club', date '2026-11-23', 1,
    'https://pub-daabb81a0a394b2da1bd163e412287b8.r2.dev/events/1633fc83-f38f-4510-a199-98cf8c52d2e8.webp',
    'The NSU Basketball League logo.', 'NSU Games & Sports Club', array['basketball', 'nbl', 'results']::text[],
    '882397d2-9114-46da-8c66-69669e3f79d3'::uuid, null::uuid, null::uuid,
    '[{"label": "Basketball events", "href": "/events?sport=basketball#archive-heading", "kind": "page"}, {"label": "Join the club", "href": "/contact?topic=trials#contact-form", "kind": "join"}]'::jsonb
  ),
  (
    'inter-batch-football-cricket-2026',
    'Inter-batch week: Batch 23 win the football, Batch 21 the cricket',
    'Four days in April settled the club''s inter-batch titles, on the football pitch and at Anvir Cricket Stadium.',
    $html$<p>In April 2026, NSU's batches took their rivalry to two sports in four days. The NSU Inter Batch Football Tournament was played on 19 and 20 April at the ABG South Zone 11-a-side football field, and the NSU Inter Batch Cricket Tournament followed on 21 and 22 April at Anvir Cricket Stadium. NSU Games &amp; Sports Club hosted both.</p><table><thead><tr><th scope="col">Tournament</th><th scope="col">Champions</th><th scope="col">Runners-up</th></tr></thead><tbody><tr><td>Football (men)</td><td>Batch 23</td><td>Batch 25</td></tr><tr><td>Football (women)</td><td>Junior Batch</td><td>Senior Batch</td></tr><tr><td>Cricket (men)</td><td>Batch 21</td><td>Batch 23</td></tr></tbody></table><p>Batch 23 appear twice: champions on the football pitch, then runners-up in the cricket two days later.</p><blockquote><p>Batch pride doesn't pick a sport.</p></blockquote><p>Inter-batch tournaments are where the rivalry is closest to home: classmates against the years above and below them, on their own campus. Both events have full photo galleries on their event pages.</p><p>Thank you to every batch that put out a team, and to everyone who came to watch.</p>$html$,
    'Results', 'Multi-sport', 'NSU SC Media Team', 'NSU Games & Sports Club', date '2026-11-22', 1,
    'https://pub-daabb81a0a394b2da1bd163e412287b8.r2.dev/events/3c75a67d-f9b8-48f1-a1ff-8648536b5c62.webp',
    'A bowler at the NSU Inter Batch Cricket Tournament 2026.', 'NSU Games & Sports Club', array['football', 'cricket', 'inter-batch', 'results']::text[],
    '89f78f92-ac32-4b12-8c9a-5066e5698643'::uuid, null::uuid, null::uuid,
    '[{"label": "NSU Inter Batch Cricket Tournament 2026", "href": "/events/nsu-inter-batch-cricket-tournament-2026", "kind": "page"}, {"label": "Join the club", "href": "/contact?topic=trials#contact-form", "kind": "join"}]'::jsonb
  ),
  (
    'nsu-world-cup-fiesta-2026',
    'World Cup Fiesta 2026: BBA Elites win the futsal',
    'For two and a half weeks in July, NSU SC brought World Cup fever to campus with futsal, flash mobs and quizzes.',
    $html$<p>The NSU World Cup Fiesta 2026 ran from 5 to 22 July at the NSU Indoor. Organised by NSU Games &amp; Sports Club, it brought the World Cup to campus in the way students know best: a futsal tournament, with flash mobs and quiz competitions around it.</p><p>On the court, BBA Elites won the men's futsal tournament, and Arc Vault finished as runners-up.</p><blockquote><p>Not every World Cup needs a stadium.</p></blockquote><p>The Fiesta was built for more than the players. The flash mobs and quizzes gave everyone else on campus a way to join in, whether or not they ever touched a ball.</p><p>The event page has 14 photos from the Fiesta. If you were there, you might be in one of them.</p><p>Congratulations to BBA Elites and Arc Vault, and thank you to everyone who made the Fiesta happen.</p>$html$,
    'Club news', 'Futsal', 'NSU SC Media Team', 'NSU Games & Sports Club', date '2026-11-21', 1,
    'https://pub-daabb81a0a394b2da1bd163e412287b8.r2.dev/events/b076f4f8-69ce-4972-a6be-bb9f02b55d13.webp',
    'Futsal at the NSU World Cup Fiesta 2026.', 'NSU Games & Sports Club', array['futsal', 'world cup fiesta', 'events']::text[],
    '2e3351cf-8e53-4abb-a294-ea7b857c9d3b'::uuid, null::uuid, null::uuid,
    '[{"label": "Futsal events", "href": "/events?sport=futsal#archive-heading", "kind": "page"}, {"label": "Join the club: futsal trials", "href": "/contact?topic=trials&squad=Football%20Male#contact-form", "kind": "join"}]'::jsonb
  ),
  (
    'shuttle-masters-2026-results',
    'Shuttle Masters 2026: CSE and BBA General take the titles',
    'Season 2 of the club''s badminton championship was played at the NSU Indoor, with a men''s and a women''s title.',
    $html$<p>NSUSC Shuttle Masters returned for its second season in 2026, with the NSU Indoor as its court. Departments played for two titles in the club's badminton championship: one for men and one for women.</p><table><thead><tr><th scope="col">Category</th><th scope="col">Champions</th><th scope="col">Runners-up</th></tr></thead><tbody><tr><td>Men</td><td>CSE</td><td>BBT</td></tr><tr><td>Women</td><td>BBA General</td><td>Architecture</td></tr></tbody></table><blockquote><p>Fast rallies, faster bragging rights.</p></blockquote><p>Department tournaments give the rivalry a home address. The players carry their department's name onto the court, and the result follows them back to class.</p><p>The event page has 12 photos from the season.</p><p>Congratulations to CSE and BBA General, and well played to BBT and Architecture.</p>$html$,
    'Results', 'Badminton', 'NSU SC Media Team', 'NSU Games & Sports Club', date '2026-11-20', 1,
    'https://pub-daabb81a0a394b2da1bd163e412287b8.r2.dev/events/ecf0ca21-de86-49d8-b4b6-2314f6e1c9b2.webp',
    'Badminton at NSUSC Shuttle Masters 2026, in the NSU Indoor.', 'NSU Games & Sports Club', array['badminton', 'shuttle masters', 'results']::text[],
    'd3c8c809-a75c-45a8-b2f2-460ee269a1db'::uuid, null::uuid, null::uuid,
    '[{"label": "Badminton events", "href": "/events?sport=badminton#archive-heading", "kind": "page"}, {"label": "Join the club", "href": "/contact?topic=trials#contact-form", "kind": "join"}]'::jsonb
  ),
  (
    'from-the-trophy-room-1997-2024',
    'From the trophy room: NSU sport from 1997 to 2024',
    'A hat-trick in 1997, a cup in 2013, a national prize-giving in 2022: six moments from the club''s records.',
    $html$<p>The trophy room on this site holds the club's records, and some of them go back almost three decades. Here are six of the older ones, in order.</p><ul><li><strong><a href="/achievements/hat-trick-champions-intra-nsu-football-1997">1997: Hat-trick champions.</a></strong> Batch '96 completed a hat-trick of titles at the Intra NSU Football Tournament.</li><li><strong><a href="/achievements/champions-ulab-fair-play-cup-2013">2013: ULAB Fair Play Cup.</a></strong> NSU were champions of the 6th ULAB Fair Play Cup Inter-Private University Cricket Tournament.</li><li><strong><a href="/achievements/nsuers-meet-dhaka-gladiators-2013">2013: NSUers meet Dhaka Gladiators.</a></strong> The club brought NSU students together with the Dhaka Gladiators on 10 February 2013.</li><li><strong><a href="/achievements/biusc-2022-prize-giving">2022: BIUSC prize giving.</a></strong> NSU's athletes were honoured at the Bangabandhu Inter University Sports Championship 2022 prize-giving ceremony.</li><li><strong><a href="/achievements/nfl-2022-trophy-unveiling">2022: NFL trophy unveiling.</a></strong> The NSU Football League 2022 trophy was unveiled at a ceremony covered by the media.</li><li><strong><a href="/achievements/runners-up-bsl-inter-university-futsal-2024">2024: BSL futsal runners-up.</a></strong> NSU's football team finished second at the BSL Inter-University Futsal Tournament 2024.</li></ul><blockquote><p>Today's results become tomorrow's trophy room.</p></blockquote><p>Each entry has its own page in the trophy room, with photos and the full record.</p><aside class="callout"><p>Have something for the trophy room? If you have photos or details of a result that's missing, send them to the panel.</p><p><a href="/contact?topic=events#contact-form">Share a result</a></p></aside>$html$,
    'Behind the scenes', 'Multi-sport', 'NSU SC Media Team', 'NSU Games & Sports Club', date '2026-11-19', 1,
    'https://pub-daabb81a0a394b2da1bd163e412287b8.r2.dev/achievements/0aa18d35-b082-481c-bdd6-3ac09b261f22.webp',
    'Batch ''96, hat-trick champions of the Intra NSU Football Tournament 1997.', 'NSU Games & Sports Club', array['history', 'achievements', 'trophy room']::text[],
    null::uuid, 'f7611e8d-6850-4319-897d-2b10ce9c60bf'::uuid, null::uuid,
    '[{"label": "The trophy room", "href": "/achievements", "kind": "page"}]'::jsonb
  )
on conflict (slug) where slug is not null do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content = excluded.content,
  category = excluded.category,
  sport = excluded.sport,
  author = excluded.author,
  author_role = excluded.author_role,
  date = excluded.date,
  read_time_minutes = excluded.read_time_minutes,
  cover_image = excluded.cover_image,
  cover_caption = excluded.cover_caption,
  cover_credit = excluded.cover_credit,
  tags = excluded.tags,
  related_event_id = excluded.related_event_id,
  related_achievement_id = excluded.related_achievement_id,
  related_team_id = excluded.related_team_id,
  related_links = excluded.related_links;

-- Readable addresses for any other existing post.
update public.blog_posts
set slug = trim(both '-' from regexp_replace(lower(title), '[^a-z0-9]+', '-', 'g'))
where slug is null;

-- 4. "Send congrats" on stories ------------------------------------------------------------
create table if not exists public.blog_claps (
  post_id uuid primary key references public.blog_posts (id) on delete cascade,
  count integer not null default 0 check (count >= 0),
  updated_at timestamptz not null default now()
);
alter table public.blog_claps enable row level security;
drop policy if exists "blog_claps_public_read" on public.blog_claps;
create policy "blog_claps_public_read" on public.blog_claps for select to anon, authenticated using (true);

-- The only way to change a count: add one (the site limits it to one per visitor).
create or replace function public.clap_blog_post(p_post uuid)
returns integer
language sql
security definer
set search_path = ''
as $$
  insert into public.blog_claps (post_id, count)
  select id, 1 from public.blog_posts where id = p_post
  on conflict (post_id) do update set count = public.blog_claps.count + 1, updated_at = now()
  returning count;
$$;
revoke all on function public.clap_blog_post(uuid) from public;
grant execute on function public.clap_blog_post(uuid) to anon, authenticated;

commit;


-- ============================================================================
-- docs/proposals/admin-access.sql
-- ============================================================================
-- Admin access list + login limit. Run in Supabase > SQL Editor (also included at the end of
-- RUN-ALL.sql). Reviewed by hand; it is NOT in supabase/migrations. Safe to run again.
--
-- What it does:
--   1. admin_users: the accounts allowed into /admin. public.is_admin() says whether the
--      signed-in account is on it. The site's login, dashboard and admin toolbar use it.
--   2. Fills the list ONCE (only while it is empty) with every confirmed account that exists
--      today. The last result of this script lists them: check that only club admins are there.
--   3. Login limit: 5 wrong tries from one address in 10 minutes -> wait. Only a hash of the
--      address is kept, for one day.
--   4. Content writes become admin-only: every "any signed-in account may write" rule now
--      requires is_admin(). Before this, anyone who signed up could edit the site.
--   5. Access rules for the event tables added by events-schema.sql (public read, admin write).
--
-- Add an admin later (they sign up / are invited first, in Authentication > Users):
--   insert into public.admin_users (user_id) select id from auth.users where email = 'name@example.com';
-- Remove one:
--   delete from public.admin_users where user_id = (select id from auth.users where email = 'name@example.com');

begin;

-- 1. The list --------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Admins can see the list; nobody can change it through the API (only here, in SQL).
drop policy if exists "admin_users_admin_read" on public.admin_users;
create policy "admin_users_admin_read" on public.admin_users for select to authenticated using (public.is_admin());

-- 2. First fill (skipped once the list has anyone on it) ---------------------------------
insert into public.admin_users (user_id)
select id from auth.users
where email_confirmed_at is not null
  and not exists (select 1 from public.admin_users)
on conflict do nothing;

-- 3. Login limit per address ------------------------------------------------------------
create table if not exists public.admin_login_ip_failures (
  key text not null check (key ~ '^[0-9a-f]{64}$'), -- sha-256 of the address, never the address
  at timestamptz not null default now()
);
create index if not exists admin_login_ip_failures_key_at on public.admin_login_ip_failures (key, at desc);
alter table public.admin_login_ip_failures enable row level security; -- no policies: functions only

-- Seconds to wait before the next try (0 = go ahead).
create or replace function public.admin_login_ip_wait(p_key text)
returns integer
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  n integer;
  oldest timestamptz;
begin
  select count(*), min(at) into n, oldest
  from (
    select at from public.admin_login_ip_failures
    where key = p_key and at > now() - interval '10 minutes'
    order by at desc
    limit 5
  ) recent;
  if n < 5 then
    return 0;
  end if;
  return greatest(0, ceil(extract(epoch from (oldest + interval '10 minutes' - now()))))::integer;
end;
$$;

create or replace function public.admin_login_ip_fail(p_key text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.admin_login_ip_failures where at < now() - interval '1 day';
  insert into public.admin_login_ip_failures (key) values (p_key);
$$;

revoke all on function public.admin_login_ip_wait(text) from public;
revoke all on function public.admin_login_ip_fail(text) from public;
grant execute on function public.admin_login_ip_wait(text) to anon, authenticated;
grant execute on function public.admin_login_ip_fail(text) to anon, authenticated;

-- 4. Writes: admin-only ----------------------------------------------------------------
-- Every public-schema rule for the "authenticated" role that allows everything (true)
-- now requires is_admin(). Rules for visitors (anon) are not touched.
do $$
declare
  p record;
begin
  for p in
    select schemaname, tablename, policyname, cmd
    from pg_policies
    where schemaname = 'public'
      and roles = array['authenticated']::name[]
      and coalesce(qual, 'true') = 'true'
      and coalesce(with_check, 'true') = 'true'
  loop
    if p.cmd = 'INSERT' then
      execute format('alter policy %I on %I.%I with check (public.is_admin())', p.policyname, p.schemaname, p.tablename);
    elsif p.cmd in ('SELECT', 'DELETE') then
      execute format('alter policy %I on %I.%I using (public.is_admin())', p.policyname, p.schemaname, p.tablename);
    else
      execute format('alter policy %I on %I.%I using (public.is_admin()) with check (public.is_admin())', p.policyname, p.schemaname, p.tablename);
    end if;
    raise notice 'admin-only now: %.%', p.tablename, p.policyname;
  end loop;

  -- The old Supabase "media" bucket (photos are on Cloudflare R2 now) had the same rule.
  begin
    alter policy media_authenticated_insert on storage.objects with check (bucket_id = 'media' and public.is_admin());
    alter policy media_authenticated_update on storage.objects using (bucket_id = 'media' and public.is_admin());
    alter policy media_authenticated_delete on storage.objects using (bucket_id = 'media' and public.is_admin());
  exception when others then
    raise notice 'storage rules left as they were: %', sqlerrm;
  end;
end;
$$;

-- 5. Event tables from events-schema.sql (skipped if that hasn't been run) ---------------
do $$
declare
  t text;
begin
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

  -- "Notify me" sign-ups: visitors can add one; only admins can read or remove them.
  if to_regclass('public.event_notify_signups') is not null then
    drop policy if exists "notify_signups_admin_read" on public.event_notify_signups;
    create policy "notify_signups_admin_read" on public.event_notify_signups for select to authenticated using (public.is_admin());
    drop policy if exists "notify_signups_admin_delete" on public.event_notify_signups;
    create policy "notify_signups_admin_delete" on public.event_notify_signups for delete to authenticated using (public.is_admin());
  end if;
end;
$$;

commit;

-- Who is on the admin list now (check this):
select u.email, a.added_at
from public.admin_users a
join auth.users u on u.id = a.user_id
order by a.added_at;


-- ============================================================================
-- docs/proposals/team-officials.sql
-- ============================================================================
-- Team officials: each squad's Team Manager, Coach and Team In-Charges, with a role and an
-- order. Run in Supabase > SQL Editor (also at the end of RUN-ALL.sql). Reviewed by hand; it
-- is NOT in supabase/migrations. Safe to run again. Needs admin-access.sql first (is_admin()).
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


-- ============================================================================
-- docs/proposals/security-pii.sql
-- ============================================================================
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

-- (The admin list again, so it's the result the SQL editor shows. Check it.)
select u.email, a.added_at
from public.admin_users a
join auth.users u on u.id = a.user_id
order by a.added_at;
