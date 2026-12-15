import sharp from "sharp";
import { unstable_cache } from "next/cache";
import type { CutoutFrame } from "@/lib/team-sheet";

// Player photos are transparent cut-outs, but each sport framed them differently (cricket
// fills the canvas, badminton is a small figure in a tall one). Measuring where the person
// sits in each image lets every line-up and card frame them the same way.

const ALPHA = 40; // pixels more opaque than this count as the person
const SAMPLE = 200; // measure on a small copy; plenty for a bounding box

async function measure(url: string): Promise<CutoutFrame | null> {
  try {
    const response = await fetch(url, { cache: "force-cache" });
    if (!response.ok) return null;
    const input = Buffer.from(await response.arrayBuffer());
    const meta = await sharp(input).metadata();
    if (!meta.width || !meta.height || !meta.hasAlpha) return null;
    const { data, info } = await sharp(input).resize({ width: SAMPLE }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let minX = info.width;
    let maxX = -1;
    let minY = info.height;
    let maxY = -1;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        if (data[(y * info.width + x) * info.channels + 3] > ALPHA) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < 0) return null;
    return {
      ratio: meta.width / meta.height,
      x: minX / info.width,
      y: minY / info.height,
      w: (maxX - minX + 1) / info.width,
      h: (maxY - minY + 1) / info.height,
    };
  } catch {
    return null;
  }
}

// Uploads get a new file name each time, so a measurement never goes stale.
const measureCached = (url: string) => unstable_cache(() => measure(url), ["cutout-frame-v1", url], { revalidate: false })();

export async function getCutoutFrames(urls: string[]): Promise<Record<string, CutoutFrame>> {
  const unique = Array.from(new Set(urls.filter(Boolean)));
  const frames = await Promise.all(unique.map(measureCached));
  const out: Record<string, CutoutFrame> = {};
  unique.forEach((url, i) => {
    const frame = frames[i];
    if (frame) out[url] = frame;
  });
  return out;
}

// ---- Heads, for portraits that must all show the face at the same size and place.

/** Where the head sits in a cut-out, as fractions of the image. */
export interface HeadFrame {
  ratio: number; // image width / height
  top: number; // top of the head
  chin: number; // the neck, just below the chin
  cx: number; // middle of the head
  measured: boolean; // false when the neck couldn't be found and `chin` is an estimate
}

const HEAD_SAMPLE = 240;

async function measureHead(url: string): Promise<HeadFrame | null> {
  try {
    const response = await fetch(url, { cache: "force-cache" });
    if (!response.ok) return null;
    const input = Buffer.from(await response.arrayBuffer());
    const meta = await sharp(input).metadata();
    if (!meta.width || !meta.height || !meta.hasAlpha) return null;
    const { data, info } = await sharp(input).resize({ width: HEAD_SAMPLE }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const opaque = (x: number, y: number) => data[(y * info.width + x) * info.channels + 3] > 120;
    // Each row's opaque span, top to bottom.
    const spans: { y: number; l: number; r: number }[] = [];
    for (let y = 0; y < info.height; y++) {
      let l = -1;
      let r = -1;
      for (let x = 0; x < info.width; x++)
        if (opaque(x, y)) {
          if (l < 0) l = x;
          r = x;
        }
      // Rows narrower than 4% of the image are stray specks or wisps, not the head yet.
      if (l >= 0 && (spans.length > 0 || r - l + 1 >= info.width * 0.04)) spans.push({ y, l, r });
    }
    if (spans.length < 10) return null;
    const top = spans[0].y;
    // Walk down from the top of the head: it widens to the cheeks, narrows at the neck, then
    // the shoulders widen. The neck is the narrowest row after the widest head row, found
    // before anything gets much wider than the head.
    let widest = 0;
    let peak = top;
    let neck = -1;
    let narrowest = Infinity;
    for (const s of spans) {
      const w = s.r - s.l + 1;
      if (neck < 0 && w >= widest) {
        widest = w;
        peak = s.y;
      }
      if (w > widest * 1.35) break;
      if (s.y > peak && w <= widest * 0.92 && w < narrowest) {
        narrowest = w;
        neck = s.y;
      }
    }
    // No believable neck (a hijab, long hair, a graduation cap's brim, a stray shape): assume the typical framing,
    // where the neck sits 0.38 of the image height below the top of the head. The admin's
    // focus fields fine-tune any photo this gets wrong.
    const span = neck >= 0 ? (neck - top) / info.height : 0;
    const found = span >= 0.18 && span <= 0.7;
    if (!found) neck = -1;
    const chin = found ? neck / info.height : Math.min(0.95, top / info.height + 0.38);
    const headRows = spans.filter((s) => s.y < (neck >= 0 ? neck : top + info.height * 0.25));
    const cx = headRows.reduce((sum, s) => sum + (s.l + s.r) / 2, 0) / Math.max(1, headRows.length);
    return { ratio: meta.width / meta.height, top: top / info.height, chin, cx: cx / info.width, measured: found };
  } catch {
    return null;
  }
}

const measureHeadCached = (url: string) => unstable_cache(() => measureHead(url), ["cutout-head-v4", url], { revalidate: false })();

export async function getHeadFrames(urls: string[]): Promise<Record<string, HeadFrame>> {
  const unique = Array.from(new Set(urls.filter(Boolean)));
  const heads = await Promise.all(unique.map(measureHeadCached));
  const out: Record<string, HeadFrame> = {};
  unique.forEach((url, i) => {
    const head = heads[i];
    if (head) out[url] = head;
  });
  return out;
}
