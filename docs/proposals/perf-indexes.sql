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
