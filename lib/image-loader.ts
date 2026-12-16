// next/image loader for the club's media (Cloudflare R2). Every upload is stored as a WebP
// original (at most 1920px) plus smaller copies next to it: <key>-w96.webp … <key>-w1280.webp (96, 160, 320, 640, 960, 1280)
// (lib/storage.ts makes them on upload; scripts/image-variants.mjs made them for older files).
// Every size exists for every photo: a size wider than the photo is the original itself.
// The loader picks the smallest copy at least as wide as the browser asks for, so a 36px logo
// loads the 96px file instead of a 1920px original. No image optimizer runs anywhere.
//
// NEXT_PUBLIC_IMAGE_VARIANTS=1 switches the sized copies on. Leave it unset until
// `node scripts/image-variants.mjs --apply` has made them for the files already in the bucket;
// until then every image is served as its original, exactly as before.
//
// NEXT_PUBLIC_MEDIA_URL (e.g. https://media.nsusc.org, a custom domain on the bucket) replaces
// the rate-limited pub-….r2.dev host in every URL, including ones already saved in the database.

export const VARIANT_WIDTHS = [96, 160, 320, 640, 960, 1280] as const;

const MEDIA = (process.env.NEXT_PUBLIC_MEDIA_URL ?? "").replace(/\/$/, "");
const VARIANTS = process.env.NEXT_PUBLIC_IMAGE_VARIANTS === "1";
// Club uploads: <host>/<folder>/<uuid>.webp, on the R2 public host or the media domain.
const R2_UPLOAD = /^https:\/\/[^/]+\/([a-z0-9-]+\/[0-9a-f-]{36})\.webp$/i;
const R2_HOST = /^https:\/\/pub-[a-z0-9]+\.r2\.dev(?=\/)/i;

export function mediaUrl(src: string): string {
  return MEDIA ? src.replace(R2_HOST, MEDIA) : src;
}

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  const match = src.match(R2_UPLOAD);
  if (!match || !(R2_HOST.test(src) || (MEDIA && src.startsWith(MEDIA)))) {
    // Static files in /public and anything else: served as they are. The same address at every
    // width, so a file shown at two sizes downloads once (?full only quiets next/image's
    // "loader ignores width" warning).
    return src.startsWith("/") && !src.includes("?") ? `${src}?full` : src;
  }
  if (!VARIANTS) return mediaUrl(src);
  const base = mediaUrl(src).replace(/\.webp$/i, "");
  const fit = VARIANT_WIDTHS.find((w) => w >= width);
  return fit ? `${base}-w${fit}.webp` : `${base}.webp`;
}
