"use server";

import { requireAdmin } from "@/lib/admin/guard";
import { EDITORS } from "@/lib/admin/roles";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/data/cache";
import { createClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/audit";
import { deleteImage, uploadImage } from "@/lib/storage";
import { getAllEvents } from "@/lib/data/events";
import { getAchievements } from "@/lib/data/achievements";
import { milestones } from "@/lib/about";
import { REEL_KEY, parseStoredFrames, type StoredFrame } from "@/lib/reel";

// "The club reel" frames on the About page: one JSON list in site_content (about_reel).

type Result = { error?: string; success?: boolean };

async function load(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data } = await supabase.from("site_content").select("content").eq("page_key", REEL_KEY).maybeSingle();
  return parseStoredFrames((data?.content as string | null) ?? null);
}

async function save(supabase: Awaited<ReturnType<typeof createClient>>, frames: StoredFrame[]) {
  const sorted = [...frames].sort((a, b) => a.year.localeCompare(b.year));
  const { error } = await supabase.from("site_content").upsert({ page_key: REEL_KEY, content: JSON.stringify(sorted), updated_at: new Date().toISOString() }, { onConflict: "page_key" });
  if (error) return error.message;
  revalidateTag(TAGS.site);
  revalidatePath("/about");
  revalidatePath("/admin/dashboard/about");
  return null;
}

/** Adds a frame, or updates the one whose id is in the form. */
export async function saveReelFrame(_prev: Result | undefined, formData: FormData): Promise<Result> {
  await requireAdmin(EDITORS);
  const year = String(formData.get("year") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const text = String(formData.get("text") ?? "").trim();
  const href = String(formData.get("href") ?? "").trim() || null;
  const id = String(formData.get("id") ?? "").trim() || crypto.randomUUID();
  if (!/^\d{4}$/.test(year)) return { error: "Year must be four digits, e.g. 1997." };
  if (title.length < 2) return { error: "Add a title." };
  if (text.length < 2) return { error: "Add a line or two of text." };
  if (href && !(href.startsWith("/") || /^https?:\/\//.test(href))) return { error: "The link must start with / or https://." };

  const supabase = await createClient();
  const frames = await load(supabase);
  const existing = frames.find((f) => f.id === id);
  let photo = existing?.photo ?? null;
  const file = formData.get("photo") as File | null;
  if (file && file.size > 0) {
    try {
      photo = await uploadImage("reel", file);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Image upload failed." };
    }
  }
  const frame: StoredFrame = { id, year, title, text, photo, href };
  const next = existing ? frames.map((f) => (f.id === id ? frame : f)) : [...frames, frame];
  const error = await save(supabase, next);
  if (error) return { error };
  // A replaced upload is removed (built-in images like the crest are not uploads).
  if (existing?.photo && existing.photo !== photo && existing.photo.includes("/reel/")) await deleteImage(existing.photo);
  await logAuditEvent(supabase, { action: existing ? "UPDATE" : "CREATE", targetTable: "site_content", targetId: `${REEL_KEY}:${id}` });
  return { success: true };
}

export async function removeReelFrame(id: string) {
  await requireAdmin(EDITORS);
  const supabase = await createClient();
  const frames = await load(supabase);
  const gone = frames.find((f) => f.id === id);
  const error = await save(supabase, frames.filter((f) => f.id !== id));
  if (error) throw new Error(error);
  if (gone?.photo?.includes("/reel/")) await deleteImage(gone.photo);
  await logAuditEvent(supabase, { action: "DELETE", targetTable: "site_content", targetId: `${REEL_KEY}:${id}` });
}

/** Copies the frames the page shows today (built from the club's records) into the CMS. */
export async function importBuiltInFrames() {
  await requireAdmin(EDITORS);
  const supabase = await createClient();
  if ((await load(supabase)).length) return;
  const [events, achievements] = await Promise.all([getAllEvents(), getAchievements()]);
  const frames: StoredFrame[] = milestones(events, achievements).map((m) => ({
    id: m.key,
    year: m.year,
    title: m.title,
    text: m.full.length ? m.full.join("\n\n") : m.story,
    photo: m.photo,
    href: m.href,
  }));
  const error = await save(supabase, frames);
  if (error) throw new Error(error);
  await logAuditEvent(supabase, { action: "CREATE", targetTable: "site_content", targetId: REEL_KEY });
}
