import sharp from "sharp";
import { unstable_cache } from "next/cache";
import { NextResponse } from "next/server";
import { getActivePanel, getPanelMembers } from "@/lib/data/members";
import { mediaUrl } from "@/lib/image-loader";
import { thumbUrl } from "@/lib/members-sheet";

// Small round-portrait thumbnails from the transparent cut-outs: head and shoulders, square,
// WebP with transparency, a few KB each instead of a 1920px original. The address is the photo's
// own name in the club's storage (thumbUrl), so nothing from anywhere else is processed. Browsers
// keep one for a year: an upload gets a new file name each time, so it never goes stale.
//
// They are served as saved files. The current panel's are cut while the site is built, any other
// the first time someone asks for it. (Cutting them for visitors after each deployment cost up to
// 11 seconds of processor time.)
export const dynamic = "force-static";

type Params = { size: string; folder: string; file: string };

const SIZES = new Set(["80", "112", "176", "240"]);
const BUILT = [112, 176, 240]; // the sizes pages show the panel at
const ALPHA = 170; // high enough to ignore soft glows some cut-outs have around them
const SAMPLE = 240;

/** The photo to cut from: the stored 640px copy (lib/storage.ts) when there is one, else the original. */
async function source(path: string): Promise<Buffer | null> {
  const src = mediaUrl(`${process.env.R2_PUBLIC_URL}/${path}`);
  for (const url of [src.replace(/\.webp$/, "-w640.webp"), src]) {
    const response = await fetch(url, { cache: "force-cache" });
    if (response.ok) return Buffer.from(await response.arrayBuffer());
    // Busy is not the same as missing: "missing" is remembered.
    if (response.status !== 404) throw new Error(`the photo's storage answered ${response.status}`);
  }
  return null;
}

async function cutFace(input: Buffer, size: number): Promise<Buffer> {
  const meta = await sharp(input).metadata();
  const W = meta.width ?? 0;
  const H = meta.height ?? 0;
  let crop = { left: 0, top: 0, side: Math.min(W, H) };

  if (meta.hasAlpha && W && H) {
    // Find the person: their top edge, and the middle of the head (the opaque pixels in the
    // first eighth of their height), on a small copy.
    const { data, info } = await sharp(input).resize({ width: SAMPLE }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const at = (x: number, y: number) => data[(y * info.width + x) * info.channels + 3] > ALPHA;
    let top = -1;
    let bottom = -1;
    const rowHasPerson = (y: number) => {
      for (let x = 0; x < info.width; x++) if (at(x, y)) return true;
      return false;
    };
    for (let y = 0; y < info.height && top < 0; y++) if (rowHasPerson(y)) top = y;
    for (let y = info.height - 1; y >= 0 && bottom < 0; y--) if (rowHasPerson(y)) bottom = y;
    if (top >= 0) {
      const height = bottom - top + 1;
      const headRows = Math.max(4, Math.round(height / 8));
      let sum = 0;
      let count = 0;
      for (let y = top; y < Math.min(info.height, top + headRows); y++)
        for (let x = 0; x < info.width; x++)
          if (at(x, y)) {
            sum += x;
            count++;
          }
      const scale = W / info.width;
      const side = Math.round(height * 0.62 * scale);
      const cx = (count ? sum / count : info.width / 2) * scale;
      crop = { left: Math.round(cx - side / 2), top: Math.round(top * scale - side * 0.08), side };
    }
  }

  // Pad with transparency where the square runs past the image edge.
  const pad = {
    left: Math.max(0, -crop.left),
    top: Math.max(0, -crop.top),
    right: Math.max(0, crop.left + crop.side - W),
    bottom: Math.max(0, crop.top + crop.side - H),
  };
  // Padded as a step of its own: in one go, sharp would add the padding after the cut.
  const padded = Object.values(pad).some(Boolean)
    ? await sharp(input)
        .extend({ ...pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer()
    : input;
  return sharp(padded)
    .extract({ left: crop.left + pad.left, top: crop.top + pad.top, width: crop.side, height: crop.side })
    .resize(size, size)
    .webp({ quality: 72, alphaQuality: 80, effort: 5 })
    .toBuffer();
}

// Also kept in the data cache, so the next build can reuse it. A failure throws: it's never kept.
const face = (path: string, size: string) =>
  unstable_cache(
    async () => {
      const input = await source(path);
      if (!input) throw new Error("not-found");
      return (await cutFace(input, Number(size))).toString("base64");
    },
    ["portrait-v2", path, size],
    { revalidate: false },
  )();

/** The current panel. A face that can't be cut now is left out, for its first visitor to try again: it must not stop the build. */
export async function generateStaticParams(): Promise<Params[]> {
  const panel = process.env.R2_PUBLIC_URL ? await getActivePanel() : null;
  const members = panel ? await getPanelMembers(panel.id) : [];
  const todo = members.flatMap((m) => BUILT.map((size) => thumbUrl(m.photo, size))).filter((url) => url !== null);
  const cut: Params[] = [];
  const worker = async () => {
    for (let url = todo.pop(); url; url = todo.pop()) {
      const [size, folder, file] = url.split("/").slice(-3);
      try {
        await face(`${folder}/${file}`, size);
        cut.push({ size, folder, file });
      } catch (error) {
        console.warn(`Portrait ${size}/${folder}/${file} left out: ${error instanceof Error ? error.message : error}`);
      }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  return cut;
}

export async function GET(_request: Request, props: { params: Promise<Params> }) {
  const { size, folder, file } = await props.params;
  const path = `${folder}/${file}`;
  const missing = () => NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!SIZES.has(size) || !thumbUrl(`https://photos/${path}`)) return missing();

  try {
    const out = Buffer.from(await face(path, size), "base64");
    return new NextResponse(new Uint8Array(out), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch (error) {
    if (error instanceof Error && error.message === "not-found") return missing();
    throw error; // not kept: the next request tries again
  }
}
