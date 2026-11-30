-- The Panel Album: run this once in the Supabase SQL editor (Project > SQL editor).
-- Reviewed by hand; it is NOT in supabase/migrations, so nothing applies it automatically.
-- Safe to re-run: every column is added only if missing. It changes no existing data.
--
-- Adds the member details the album's card backs show. The bio uses the existing
-- additional_info column. Each value shows on /members only once it is filled in for that
-- member in Admin > Members.
--
-- Email, phone and WhatsApp are NOT here: they live in contact_details
-- (supabase/migrations/0034), visible to visitors only with "Show contact publicly".
--
-- photo_focus_x / photo_focus_y / photo_zoom hand-tune one portrait's crop. Empty means the
-- site frames the photo automatically (head top at 12% of the card, chin near 45%).

begin;

alter table public.members
  add column if not exists department text,
  add column if not exists batch text,
  add column if not exists sport text,
  add column if not exists instagram text,
  add column if not exists photo_focus_x numeric check (photo_focus_x between 0 and 100),
  add column if not exists photo_focus_y numeric check (photo_focus_y between 0 and 100),
  add column if not exists photo_zoom numeric check (photo_zoom between 0.5 and 3);

commit;
