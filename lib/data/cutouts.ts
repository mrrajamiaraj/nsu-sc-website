import { cache } from "react";
import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { ask } from "@/lib/data/read";
import type { CutoutFrame } from "@/lib/team-sheet";

// Where the person sits in each photo, so every line-up and card frames them the same way.
// Measured once, at upload (lib/photo-measure.ts), and saved in photo_frames (0044). Pages only
// read it: a photo with nothing saved is left out here, and is drawn in the default frame.

/** Where the head sits in a cut-out, as fractions of the image. */
export interface HeadFrame {
  ratio: number; // image width / height
  top: number; // top of the head
  chin: number; // the neck, just below the chin
  cx: number; // middle of the head
  measured: boolean; // false when the neck couldn't be found and `chin` is an estimate
}

interface PhotoRow {
  path: string;
  ratio: number;
  frame: CutoutFrame | null;
  head: HeadFrame | null;
}

/** A photo's name in storage ("members/<id>.webp"): the same whichever address serves it. */
export const photoPath = (url: string) => url.replace(/^https?:\/\/[^/]+\//, "");

const PAGE = 1000; // the most rows Supabase returns at a time

const photoRows = cached(
  async (): Promise<PhotoRow[]> => {
    const rows: PhotoRow[] = [];
    for (;;) {
      const { data, error } = await ask(() => publicClient().from("photo_frames").select("path, ratio, frame, head").order("path").range(rows.length, rows.length + PAGE - 1));
      if (error) return rows; // 0044 hasn't been run: nothing saved yet
      rows.push(...(data as PhotoRow[]));
      if (data.length < PAGE) return rows;
    }
  },
  "photo-frames-v1",
  [TAGS.photos],
);

const byPath = cache(async () => new Map((await photoRows()).map((row) => [row.path, row])));

async function pick<K extends "ratio" | "frame" | "head">(urls: string[], key: K): Promise<Record<string, NonNullable<PhotoRow[K]>>> {
  const saved = await byPath();
  const out: Record<string, NonNullable<PhotoRow[K]>> = {};
  for (const url of urls) {
    const value = url ? saved.get(photoPath(url))?.[key] : null;
    if (value) out[url] = value;
  }
  return out;
}

export const getCutoutFrames = (urls: string[]) => pick(urls, "frame");

/** Heads, for portraits that must all show the face at the same size and place. */
export const getHeadFrames = (urls: string[]) => pick(urls, "head");

/** Width / height, so posters render at their natural ratio with no layout shift. */
export const getImageRatios = (urls: string[]) => pick(urls, "ratio");
