import sharp from "sharp";
import type { CutoutFrame } from "@/lib/team-sheet";
import type { HeadFrame } from "@/lib/data/cutouts";

// Player photos are transparent cut-outs, but each sport framed them differently (cricket
// fills the canvas, badminton is a small figure in a tall one). Measuring where the person
// and their head sit in each image lets every line-up and card frame them the same way.
//
// This decodes the photo, which is slow, so it runs once: when the photo is uploaded
// (lib/storage.ts), or from scripts/measure-photos.mjs for older ones. Pages read the saved
// result (lib/data/cutouts.ts) and must never import this file.

const ALPHA = 40; // pixels more opaque than this count as the person
const SAMPLE = 200; // measure on a small copy; plenty for a bounding box
const HEAD_SAMPLE = 240;

/** What is saved for a photo. `frame` and `head` are null when it has no transparent background. */
export interface PhotoMeasure {
  ratio: number; // image width / height
  frame: CutoutFrame | null;
  head: HeadFrame | null;
}

type Size = { width: number; height: number };

/** Measures an image file; null when it can't be read as an image. */
export async function measurePhoto(input: Buffer): Promise<PhotoMeasure | null> {
  try {
    const { width, height, hasAlpha } = await sharp(input).metadata();
    if (!width || !height) return null;
    const meta = { width, height };
    const [frame, head] = hasAlpha ? await Promise.all([measureFrame(input, meta), measureHead(input, meta)]) : [null, null];
    return { ratio: width / height, frame, head };
  } catch {
    return null;
  }
}

async function measureFrame(input: Buffer, meta: Size): Promise<CutoutFrame | null> {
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
}

async function measureHead(input: Buffer, meta: Size): Promise<HeadFrame | null> {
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
}
