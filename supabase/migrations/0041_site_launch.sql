-- 0041 Launch Night: the countdown that can stand in front of the public site.
--
--   1. public.site_launch (one row, id = 1): the single source of truth. It starts as 'live', so
--      running this changes nothing for visitors until a Super Admin starts a countdown.
--   2. public.site_launch_events: every go / abort / reset / settings change, for the panel's history.
--   3. private.launch_screens: which countdown pages are open right now (a heartbeat, no personal data).
--   4. The only way to change the state: launch_go(), launch_abort(), launch_reset(),
--      launch_update_settings(), launch_rehearse(). Super Admin with the authenticator step done;
--      every time is the DATABASE clock; every call is written to the audit log.
--   5. launch_state(): what any visitor may read, with the database clock next to it.
--
-- The stored mode is what an admin last asked for. What visitors see follows from it and the
-- clock (private.launch_mode, mirrored in lib/launch/state.ts): a launch that has passed
-- launch_at IS live and a countdown past its target IS standby, with no job to flip a switch.

begin;

create schema if not exists private;

-- ===========================================================================================
-- 1. The state
-- ===========================================================================================

create table if not exists public.site_launch (
  id int primary key default 1 check (id = 1),
  mode text not null default 'live' check (mode in ('hold', 'standby', 'launching', 'live')),
  target_at timestamptz not null default '2026-12-19T20:00:00+06:00',
  countdown_seconds int not null default 10 check (countdown_seconds between 5 and 30),
  hold_started_at timestamptz null,
  launch_started_at timestamptz null,
  launch_at timestamptz null,
  auto_launch boolean not null default false,
  stage_sound boolean not null default true,
  headline text not null default 'Going live' check (char_length(headline) between 1 and 24),
  subline text not null default 'At the AGM' check (char_length(subline) between 1 and 24),
  event_line text not null default 'Saturday 19 December · 8:00 PM · North South University' check (char_length(event_line) between 1 and 90),
  rehearsal_at timestamptz null,
  launch_count int not null default 0,
  updated_by uuid null references auth.users (id) on delete set null,
  updated_at timestamptz not null default now(),
  check (mode <> 'launching' or launch_at is not null)
);
insert into public.site_launch (id) values (1) on conflict (id) do nothing;

alter table public.site_launch enable row level security;
drop policy if exists "site_launch_public_read" on public.site_launch;
create policy "site_launch_public_read" on public.site_launch for select to anon, authenticated using (true);

-- Reading only, and not who changed it. (No write grant and no write policy: the functions below
-- are the only way in.)
revoke all on table public.site_launch from anon, authenticated;
grant select (id, mode, target_at, countdown_seconds, hold_started_at, launch_started_at, launch_at, auto_launch,
  stage_sound, headline, subline, event_line, rehearsal_at, launch_count, updated_at)
  on table public.site_launch to anon, authenticated;

-- Every open countdown page hears about a change as it happens.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'site_launch') then
    alter publication supabase_realtime add table public.site_launch;
  end if;
end;
$$;

-- ===========================================================================================
-- 2. History
-- ===========================================================================================

create table if not exists public.site_launch_events (
  id bigint generated always as identity primary key,
  action text not null check (action in ('go', 'abort', 'reset', 'settings', 'rehearse')),
  mode_before text not null,
  mode_after text not null,
  target_at timestamptz null,
  launch_at timestamptz null,
  screens int not null default 0,
  admin_id uuid null references auth.users (id) on delete set null,
  admin_name text null,
  created_at timestamptz not null default now()
);
create index if not exists site_launch_events_created_idx on public.site_launch_events (created_at desc);

alter table public.site_launch_events enable row level security;
revoke all on table public.site_launch_events from anon, authenticated;
grant select on table public.site_launch_events to authenticated;
drop policy if exists "site_launch_events_super_read" on public.site_launch_events;
create policy "site_launch_events_super_read" on public.site_launch_events for select to authenticated
  using ((select private.is_super_admin()));

-- ===========================================================================================
-- 3. Open screens
-- ===========================================================================================

create table if not exists private.launch_screens (
  id uuid primary key,
  kind text not null check (kind in ('public', 'stage', 'rehearsal')),
  linked boolean not null default false,
  seen_at timestamptz not null default now()
);
create index if not exists launch_screens_seen_idx on private.launch_screens (seen_at);
alter table private.launch_screens enable row level security;
revoke all on table private.launch_screens from public, anon, authenticated;

-- A countdown page checks in (through the site's server, never straight from a browser).
create or replace function public.launch_ping(p_id uuid, p_kind text, p_linked boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_id is null or p_kind is null or p_kind not in ('public', 'stage', 'rehearsal') then return; end if;
  update private.launch_screens set kind = p_kind, linked = coalesce(p_linked, false), seen_at = now() where id = p_id;
  if found then return; end if;
  delete from private.launch_screens where seen_at < now() - interval '3 minutes';
  -- A ceiling, so made-up ids can't fill the table.
  if (select count(*) from private.launch_screens) >= 5000 then return; end if;
  insert into private.launch_screens (id, kind, linked) values (p_id, p_kind, coalesce(p_linked, false))
  on conflict (id) do update set kind = excluded.kind, linked = excluded.linked, seen_at = now();
end;
$$;
revoke all on function public.launch_ping(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.launch_ping(uuid, text, boolean) to service_role;

-- ===========================================================================================
-- 4. Helpers
-- ===========================================================================================

create or replace function private.launch_mode(l public.site_launch, p_at timestamptz)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when l.mode = 'live' then 'live'
    when l.mode = 'launching' then case when p_at >= l.launch_at then 'live' else 'launching' end
    when l.auto_launch and p_at >= l.target_at then 'live'
    when l.auto_launch and p_at >= l.target_at - make_interval(secs => l.countdown_seconds) then 'launching'
    when p_at >= l.target_at then 'standby'
    else 'hold'
  end;
$$;

-- Super Admin, past the authenticator-app step. (The panel also asks for a code entered in the
-- last 15 minutes before GO LIVE and Reset.)
create or replace function private.launch_operator()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_super_admin() then
    raise exception 'Only the Super Admin can control the launch.' using errcode = '42501';
  end if;
  if coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'aal', '') <> 'aal2' then
    raise exception 'Enter the code from your authenticator app first.' using errcode = '42501';
  end if;
end;
$$;

create or replace function private.launch_screen_count()
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::int from private.launch_screens where seen_at > now() - interval '90 seconds' and kind <> 'rehearsal';
$$;

create or replace function private.launch_log(p_action text, p_before text, p_after text, l public.site_launch)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  seen int := private.launch_screen_count();
  who text := coalesce(
    (select nullif(btrim(a.full_name), '') from public.admins a where a.user_id = (select auth.uid())),
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email');
begin
  insert into public.site_launch_events (action, mode_before, mode_after, target_at, launch_at, screens, admin_id, admin_name)
  values (p_action, p_before, p_after, l.target_at, l.launch_at, seen, (select auth.uid()), who);
  perform private.audit('LAUNCH_' || upper(p_action), 'site_launch', '1',
    jsonb_build_object('before', p_before, 'after', p_after, 'target_at', l.target_at, 'launch_at', l.launch_at, 'screens', seen));
end;
$$;

-- What a visitor may see, plus the database clock.
create or replace function private.launch_json(l public.site_launch, p_at timestamptz)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object(
    'mode', l.mode,
    'target_at', l.target_at,
    'countdown_seconds', l.countdown_seconds,
    'hold_started_at', l.hold_started_at,
    'launch_started_at', l.launch_started_at,
    'launch_at', l.launch_at,
    'auto_launch', l.auto_launch,
    'stage_sound', l.stage_sound,
    'headline', l.headline,
    'subline', l.subline,
    'event_line', l.event_line,
    'rehearsal_at', l.rehearsal_at,
    'launch_count', l.launch_count,
    'updated_at', l.updated_at,
    'server_now', p_at
  );
$$;

-- ===========================================================================================
-- 5. The functions the site calls
-- ===========================================================================================

create or replace function public.launch_state()
returns jsonb
language sql
volatile
security definer
set search_path = ''
as $$
  select private.launch_json(l, clock_timestamp()) from public.site_launch l where l.id = 1;
$$;

-- GO LIVE. Pressing it twice (or on a site that's already live) changes nothing.
create or replace function public.launch_go()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  l public.site_launch;
  at timestamptz;
  before text;
begin
  perform private.launch_operator();
  select * into l from public.site_launch where id = 1 for update;
  at := clock_timestamp();
  before := private.launch_mode(l, at);
  if before in ('launching', 'live') then return private.launch_json(l, at); end if;
  update public.site_launch
    set mode = 'launching', launch_started_at = at, launch_at = at + make_interval(secs => countdown_seconds),
        rehearsal_at = null, launch_count = launch_count + 1, updated_by = (select auth.uid()), updated_at = at
    where id = 1 returning * into l;
  perform private.launch_log('go', before, 'launching', l);
  return private.launch_json(l, clock_timestamp());
end;
$$;

-- Stops a running launch: back to the countdown (or to standby, if its time has passed). Also
-- switches auto-launch off, or it would start again by itself.
create or replace function public.launch_abort()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  l public.site_launch;
  at timestamptz;
begin
  perform private.launch_operator();
  select * into l from public.site_launch where id = 1 for update;
  at := clock_timestamp();
  if private.launch_mode(l, at) <> 'launching' then
    raise exception 'Nothing to abort: the launch isn''t running.' using errcode = 'P0001';
  end if;
  update public.site_launch
    set mode = 'hold', launch_started_at = null, launch_at = null, auto_launch = false,
        updated_by = (select auth.uid()), updated_at = at
    where id = 1 returning * into l;
  perform private.launch_log('abort', 'launching', private.launch_mode(l, at), l);
  return private.launch_json(l, clock_timestamp());
end;
$$;

-- Puts the countdown up (first time, or again after a launch), as often as needed.
create or replace function public.launch_reset(p_target_at timestamptz default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  l public.site_launch;
  at timestamptz;
  before text;
  goal timestamptz;
begin
  perform private.launch_operator();
  select * into l from public.site_launch where id = 1 for update;
  at := clock_timestamp();
  before := private.launch_mode(l, at);
  if before = 'launching' then
    raise exception 'The launch is running. Abort it first.' using errcode = 'P0001';
  end if;
  goal := coalesce(p_target_at, l.target_at);
  if goal > at + interval '1 year' then
    raise exception 'That target is more than a year away.' using errcode = 'P0001';
  end if;
  update public.site_launch
    set mode = 'hold', target_at = goal, hold_started_at = at, launch_started_at = null, launch_at = null, rehearsal_at = null,
        -- A target that's (nearly) here would launch by itself the moment this is saved.
        auto_launch = auto_launch and goal > at + make_interval(secs => countdown_seconds + 30),
        updated_by = (select auth.uid()), updated_at = at
    where id = 1 returning * into l;
  perform private.launch_log('reset', before, private.launch_mode(l, at), l);
  return private.launch_json(l, clock_timestamp());
end;
$$;

create or replace function public.launch_update_settings(
  p_target_at timestamptz,
  p_countdown_seconds int,
  p_headline text,
  p_subline text,
  p_event_line text,
  p_auto_launch boolean,
  p_stage_sound boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  l public.site_launch;
  at timestamptz;
  before text;
begin
  perform private.launch_operator();
  select * into l from public.site_launch where id = 1 for update;
  at := clock_timestamp();
  before := private.launch_mode(l, at);
  if before = 'launching' then
    raise exception 'The launch is running. Abort it first.' using errcode = 'P0001';
  end if;
  if p_auto_launch and before <> 'live' and p_target_at <= at + make_interval(secs => p_countdown_seconds + 30) then
    raise exception 'Auto-launch needs a target at least a minute away.' using errcode = 'P0001';
  end if;
  update public.site_launch
    set target_at = p_target_at, countdown_seconds = p_countdown_seconds, headline = btrim(p_headline), subline = btrim(p_subline),
        event_line = btrim(p_event_line), auto_launch = p_auto_launch, stage_sound = p_stage_sound,
        -- A site that went live by itself is still stored as a countdown: write down that it's
        -- live first, or a later target would take it away again.
        mode = case when before = 'live' then 'live' else l.mode end,
        launch_at = case when before = 'live' then coalesce(l.launch_at, case when l.mode <> 'live' then l.target_at end) else l.launch_at end,
        updated_by = (select auth.uid()), updated_at = at
    where id = 1 returning * into l;
  perform private.launch_log('settings', before, private.launch_mode(l, at), l);
  return private.launch_json(l, clock_timestamp());
end;
$$;

-- A rehearsal: only screens opened with ?stage=1&rehearsal=1 play it. Visitors' pages ignore it.
create or replace function public.launch_rehearse()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  l public.site_launch;
  at timestamptz;
  before text;
begin
  perform private.launch_operator();
  select * into l from public.site_launch where id = 1 for update;
  at := clock_timestamp();
  before := private.launch_mode(l, at);
  if before = 'launching' then
    raise exception 'The real launch is running.' using errcode = 'P0001';
  end if;
  update public.site_launch set rehearsal_at = at + interval '1 second', updated_by = (select auth.uid()), updated_at = at
    where id = 1 returning * into l;
  perform private.launch_log('rehearse', before, before, l);
  return private.launch_json(l, clock_timestamp());
end;
$$;

-- The screens open right now, for the panel.
create or replace function public.launch_screens()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_super_admin() then
    raise exception 'Only the Super Admin can control the launch.' using errcode = '42501';
  end if;
  return (
    select jsonb_build_object(
      'public', count(*) filter (where s.kind = 'public'),
      'stage', count(*) filter (where s.kind = 'stage'),
      'stage_linked', count(*) filter (where s.kind = 'stage' and s.linked),
      'rehearsal', count(*) filter (where s.kind = 'rehearsal'),
      'rehearsal_linked', count(*) filter (where s.kind = 'rehearsal' and s.linked))
    from private.launch_screens s
    -- Stage screens check in every 10 seconds, visitors' pages every minute.
    where s.seen_at > now() - case when s.kind = 'public' then interval '90 seconds' else interval '25 seconds' end
  );
end;
$$;

do $$
declare
  f text;
begin
  foreach f in array array['private.launch_mode(public.site_launch, timestamptz)', 'private.launch_operator()', 'private.launch_screen_count()',
    'private.launch_log(text, text, text, public.site_launch)', 'private.launch_json(public.site_launch, timestamptz)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['public.launch_go()', 'public.launch_abort()', 'public.launch_reset(timestamptz)', 'public.launch_rehearse()', 'public.launch_screens()',
    'public.launch_update_settings(timestamptz, int, text, text, text, boolean, boolean)'] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end;
$$;
revoke all on function public.launch_state() from public;
grant execute on function public.launch_state() to anon, authenticated, service_role;

commit;
