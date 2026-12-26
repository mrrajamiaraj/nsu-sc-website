import { cache } from "react";
import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { read } from "@/lib/data/read";

type SiteContentRow = { content: string | null; images: string[] | null; featured_event_id: string | null };

// Pages read many site_content keys; the whole (small) table is cached as one entry.
const siteContentRows = cached(
  () => read(() => publicClient().from("site_content").select("page_key, content, images, featured_event_id")),
  "site-content-v1",
  [TAGS.site],
);

const getSiteContentRows = cache(async (): Promise<Map<string, SiteContentRow>> => {
  return new Map((await siteContentRows()).map(({ page_key, ...row }) => [page_key as string, row as SiteContentRow]));
});

export async function getSiteContent(pageKey: string): Promise<string | null> {
  return (await getSiteContentRows()).get(pageKey)?.content ?? null;
}

export async function getSiteContentImages(pageKey: string): Promise<string[]> {
  return (await getSiteContentRows()).get(pageKey)?.images ?? [];
}

export async function getSiteContentJson<T>(pageKey: string, fallback: T): Promise<T> {
  const raw = await getSiteContent(pageKey);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getFeaturedEventId(): Promise<string | null> {
  return (await getSiteContentRows()).get("home_featured_event")?.featured_event_id ?? null;
}
