-- The Control Room's counters and two Fitness-check lists in one call, instead of ~20 queries
-- (app/admin/dashboard/page.tsx, components/admin/NeedsAttention.tsx).
--
-- SECURITY INVOKER: it reads with the caller's own rights, so row-level security applies as for
-- any other query. Only signed-in accounts may call it; it returns counts, and the ids and
-- titles of stories with no body and squads with no players (all already public).

create or replace function public.admin_dashboard_summary()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with panel as (
    select id from public.panels where is_active limit 1
  )
  select jsonb_build_object(
    'members',                 (select count(*) from public.members m where m.panel_id = (select id from panel)),
    'members_with_photo',      (select count(*) from public.members m where m.panel_id = (select id from panel) and m.photo is not null),
    'players',                 (select count(*) from public.players),
    'squads',                  (select count(*) from public.teams),
    'squads_with_players',     (select count(distinct p.team_id) from public.players p),
    'achievements',            (select count(*) from public.achievements),
    'achievements_with_photo', (select count(*) from public.achievements a where a.photo is not null),
    'posts',                   (select count(*) from public.blog_posts),
    'posts_with_cover',        (select count(*) from public.blog_posts b where b.cover_image is not null),
    'alumni',                  (select count(*) from public.alumni),
    'alumni_with_photo',       (select count(*) from public.alumni a where a.photo is not null),
    'partners',                (select count(*) from public.sponsors),
    'partners_with_logo',      (select count(*) from public.sponsors s where s.logo is not null),
    -- The same rule as isEmptyHtml() in lib/admin/attention.ts: embedded media counts as content,
    -- tags and non-breaking spaces don't.
    'empty_posts', coalesce((
      select jsonb_agg(jsonb_build_object('id', b.id, 'title', b.title) order by b.date desc)
      from public.blog_posts b
      where replace(replace(regexp_replace(regexp_replace(coalesce(b.content, ''), '<(img|iframe|video)\y', 'x', 'gi'), '<[^>]*>', '', 'g'), '&nbsp;', ' '), '&#160;', ' ') ~ '^[[:space:]]*$'
    ), '[]'::jsonb),
    'empty_squads', coalesce((
      select jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name) order by t.name)
      from public.teams t
      where not exists (select 1 from public.players p where p.team_id = t.id)
    ), '[]'::jsonb)
  );
$$;

revoke execute on function public.admin_dashboard_summary() from public, anon;
grant execute on function public.admin_dashboard_summary() to authenticated, service_role;
