-- 0044 Saved photo measurements.
--
-- Where the person and their head sit in each cut-out photo, measured once when the photo is
-- uploaded (lib/photo-measure.ts). Pages used to work this out again whenever they were rebuilt.
--
-- Run this BEFORE the new code goes live, then fill in the photos already uploaded with
-- scripts/measure-photos.mjs. Until a photo has a row here it is drawn in the default frame.
-- The code before it doesn't use this table, so running it early changes nothing on the site.
--
-- Undo: drop table public.photo_frames; (put the old code back first)

begin;

create table if not exists public.photo_frames (
  -- The photo's name in storage, e.g. "members/<id>.webp". An upload never reuses a name, so a
  -- row never goes stale. Rows of deleted photos are left: nothing reads them.
  path text primary key check (path ~ '^[a-z0-9-]+/[0-9a-f-]{36}\.webp$'),
  ratio double precision not null check (ratio > 0),
  frame jsonb check (frame is null or (jsonb_typeof(frame) = 'object' and pg_column_size(frame) < 1000)),
  head jsonb check (head is null or (jsonb_typeof(head) = 'object' and pg_column_size(head) < 1000)),
  created_at timestamptz not null default now()
);

alter table public.photo_frames enable row level security;

-- The numbers are part of the public pages. Only an admin who may upload photos adds a row, and
-- nobody changes or deletes one through the API.
revoke all on table public.photo_frames from public, anon, authenticated;
grant select on table public.photo_frames to anon, authenticated;
grant insert on table public.photo_frames to authenticated;
grant all on table public.photo_frames to service_role;

drop policy if exists "photo_frames_read" on public.photo_frames;
create policy "photo_frames_read" on public.photo_frames for select to anon, authenticated using (true);

drop policy if exists "photo_frames_admin_insert" on public.photo_frames;
create policy "photo_frames_admin_insert" on public.photo_frames for insert to authenticated
  with check ((select private.has_permission('media', 'edit')));

commit;

-- Supabase's API learns about the new table at once.
notify pgrst, 'reload schema';
