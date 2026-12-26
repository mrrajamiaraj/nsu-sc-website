import { cache } from "react";
import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { ask, read } from "@/lib/data/read";
import { SEED_BLOG_ROWS } from "@/lib/data/blog-seed";
import { mapBlogPostRow } from "@/lib/mappers";
import type { BlogPost } from "@/lib/types";

const postRows = cached(
  () => read(() => publicClient().from("blog_posts").select("*").order("date", { ascending: false }).order("created_at", { ascending: false })),
  "blog-posts-v1",
  [TAGS.blog],
);

const allPosts = cache(async (): Promise<BlogPost[]> => {
  const rows = await postRows();
  // The bundled first stories, for any the database doesn't have yet (matched by slug).
  const stored = new Set(rows.map((r) => r.slug).filter(Boolean));
  return [...rows, ...SEED_BLOG_ROWS.filter((r) => !stored.has(r.slug))].map(mapBlogPostRow).sort((a, b) => b.date.localeCompare(a.date));
});

export async function getBlogPosts(limit?: number): Promise<BlogPost[]> {
  const merged = await allPosts();
  return limit ? merged.slice(0, limit) : merged;
}

export const getBlogPostById = cache(async (id: string): Promise<BlogPost | null> => {
  return (await postRows()).map(mapBlogPostRow).find((post) => post.id === id) ?? null;
});

// "Send congrats" count for a story, or null when the count table isn't there yet
// (docs/proposals/blog-gazette.sql), so the page can leave the reaction out. A clap
// refreshes the count's tag.
const clapCount = cached(
  async (postId: string): Promise<number | null> => {
    const { data, error } = await ask(() => publicClient().from("blog_claps").select("count").eq("post_id", postId).maybeSingle());
    if (error) return null;
    return (data?.count as number | undefined) ?? 0;
  },
  "blog-claps-v1",
  [TAGS.blogClaps],
);

export async function getBlogClaps(postId: string): Promise<number | null> {
  // A count that can't be read leaves out the reaction, not the story.
  return clapCount(postId).catch(() => null);
}
