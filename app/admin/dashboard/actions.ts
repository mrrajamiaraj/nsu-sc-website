"use server";

import { requireAdmin } from "@/lib/admin/guard";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/data/cache";
import { createClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/audit";
import { uploadImage, uploadVideo, deleteImage } from "@/lib/storage";
import { isHeroFocus } from "@/lib/home";

export async function updateHomeContent(
  _prevState: { error?: string; success?: boolean } | undefined,
  formData: FormData,
) {
  await requireAdmin("site");
  const tagline = (formData.get("tagline") as string)?.trim();
  const orgName = (formData.get("orgName") as string)?.trim();
  let videoUrl = (formData.get("videoUrl") as string)?.trim() ?? "";
  const videoFile = formData.get("videoFile") as File | null;
  const featuredEventId = (formData.get("featuredEventId") as string) || null;

  if (!tagline) return { error: "Tagline is required." };
  if (!orgName) return { error: "Badge text is required." };

  const supabase = await createClient();

  let uploadedVideoUrl: string | null = null;
  if (videoFile && videoFile.size > 0) {
    try {
      uploadedVideoUrl = await uploadVideo("home", videoFile);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Video upload failed." };
    }
    videoUrl = uploadedVideoUrl;
  } else if (videoUrl && !/^https?:\/\//i.test(videoUrl)) {
    return { error: "Video URL must start with http:// or https://." };
  }

  const { error: taglineError } = await supabase
    .from("site_content")
    .update({ content: tagline, updated_at: new Date().toISOString() })
    .eq("page_key", "home_tagline");

  if (taglineError) return { error: taglineError.message };

  const { error: orgNameError } = await supabase
    .from("site_content")
    .update({ content: orgName, updated_at: new Date().toISOString() })
    .eq("page_key", "home_badge");

  if (orgNameError) return { error: orgNameError.message };

  let previousVideoUrl: string | null = null;
  if (uploadedVideoUrl) {
    const { data: existingVideo } = await supabase
      .from("site_content")
      .select("content")
      .eq("page_key", "home_video_url")
      .maybeSingle();
    previousVideoUrl = (existingVideo?.content as string) || null;
  }

  const { error: videoError } = await supabase
    .from("site_content")
    .update({ content: videoUrl, updated_at: new Date().toISOString() })
    .eq("page_key", "home_video_url");

  if (videoError) return { error: videoError.message };

  if (uploadedVideoUrl && previousVideoUrl) await deleteImage(previousVideoUrl, "home");

  const { error: featuredError } = await supabase
    .from("site_content")
    .update({ featured_event_id: featuredEventId, updated_at: new Date().toISOString() })
    .eq("page_key", "home_featured_event");

  if (featuredError) return { error: featuredError.message };

  await logAuditEvent(supabase, { action: "UPDATE_SITE_CONTENT", targetTable: "site_content", targetId: "home" });
  revalidateTag(TAGS.site);
  revalidatePath("/admin/dashboard/home");
  revalidatePath("/");
  return { success: true };
}

const HERO_KEY = "home_hero_image";

function revalidateHome() {
  revalidateTag(TAGS.site);
  revalidatePath("/admin/dashboard/home");
  revalidatePath("/");
}

// The homepage's full-screen photo. Choosing no file keeps the photo and only moves its focus.
export async function updateHeroPhoto(_prevState: { error?: string } | undefined, formData: FormData) {
  await requireAdmin("site");
  const file = formData.get("photo") as File | null;
  const focus = formData.get("focus");
  if (!isHeroFocus(focus)) return { error: "Choose which side to keep in view." };

  const supabase = await createClient();
  const { data: existing, error: readError } = await supabase.from("site_content").select("images").eq("page_key", HERO_KEY).maybeSingle();
  if (readError) return { error: readError.message };
  const previous = ((existing?.images as string[] | null) ?? [])[0] ?? null;

  let url = previous;
  if (file && file.size > 0) {
    try {
      url = await uploadImage("home", file);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Image upload failed." };
    }
  }
  if (!url) return { error: "Choose a photo to upload." };

  // The row doesn't exist until the first photo is saved.
  const { error } = await supabase
    .from("site_content")
    .upsert({ page_key: HERO_KEY, content: focus, images: [url], updated_at: new Date().toISOString() }, { onConflict: "page_key" });
  if (error) {
    if (url !== previous) await deleteImage(url, "home");
    return { error: error.message };
  }
  if (previous && url !== previous) await deleteImage(previous, "home");

  await logAuditEvent(supabase, { action: "UPDATE_SITE_CONTENT", targetTable: "site_content", targetId: HERO_KEY });
  revalidateHome();
  return {};
}

/** Back to the club's archive photo. */
export async function removeHeroPhoto() {
  await requireAdmin("site");
  const supabase = await createClient();
  const { data: existing } = await supabase.from("site_content").select("images").eq("page_key", HERO_KEY).maybeSingle();

  const { error } = await supabase.from("site_content").update({ content: "", images: [], updated_at: new Date().toISOString() }).eq("page_key", HERO_KEY);
  if (error) throw new Error(error.message);

  await deleteImage(((existing?.images as string[] | null) ?? [])[0], "home");
  await logAuditEvent(supabase, { action: "UPDATE_SITE_CONTENT", targetTable: "site_content", targetId: HERO_KEY });
  revalidateHome();
}

function revalidateSitewide() {
  // Every cached page that shows this data, not only the paths below.
  revalidateTag(TAGS.site);
  // The logo renders in the Navbar/Footer shared by every page under app/(site)/layout.tsx.
  revalidatePath("/", "layout");
  revalidatePath("/admin/dashboard/home");
}

export async function updateSiteLogo(_prevState: { error?: string } | undefined, formData: FormData) {
  await requireAdmin("site");
  const file = formData.get("logo") as File | null;
  if (!file || file.size === 0) return { error: "Choose an image to upload." };

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("site_content")
    .select("content")
    .eq("page_key", "site_logo")
    .maybeSingle();

  let url: string;
  try {
    url = await uploadImage("branding", file);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Image upload failed." };
  }

  const { error } = await supabase
    .from("site_content")
    .update({ content: url, updated_at: new Date().toISOString() })
    .eq("page_key", "site_logo");

  if (error) return { error: error.message };

  if (existing?.content) await deleteImage(existing.content as string, "branding");

  await logAuditEvent(supabase, { action: "UPDATE_SITE_CONTENT", targetTable: "site_content", targetId: "site_logo" });
  revalidateSitewide();
  return {};
}

export async function removeSiteLogo() {
  await requireAdmin("site");
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("site_content")
    .select("content")
    .eq("page_key", "site_logo")
    .maybeSingle();

  const { error } = await supabase
    .from("site_content")
    .update({ content: "", updated_at: new Date().toISOString() })
    .eq("page_key", "site_logo");

  if (error) throw new Error(error.message);

  if (existing?.content) await deleteImage(existing.content as string, "branding");

  await logAuditEvent(supabase, { action: "UPDATE_SITE_CONTENT", targetTable: "site_content", targetId: "site_logo" });
  revalidateSitewide();
}
