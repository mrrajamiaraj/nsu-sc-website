import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidateTag } from "next/cache";
import sharp from "sharp";
import { validateImageFile, validateVideoFile } from "@/lib/validation/shared";
import { sniffImage, sniffVideo } from "@/lib/file-signature";
import { VARIANT_WIDTHS } from "@/lib/image-loader";
import { uploadKey } from "@/lib/upload-key";
import { requireAdmin } from "@/lib/admin/guard";
import { measurePhoto } from "@/lib/photo-measure";
import { TAGS } from "@/lib/data/cache";

// Cloudflare R2 (S3-compatible).
// requestChecksumCalculation/responseChecksumValidation must be forced to WHEN_REQUIRED:
// newer AWS SDK v3 versions default to always sending flexible-checksum headers, which
// R2 doesn't support the same way as S3 and causes "signature does not match" errors.
const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

const BUCKET = process.env.R2_BUCKET_NAME!;
const PUBLIC_URL = process.env.R2_PUBLIC_URL!;

// Re-encoded to WebP and capped at 1920px on the longest side — larger than any
// layout on the site displays an image at.
async function compressImage(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .rotate() // apply EXIF orientation, then strip EXIF (also drops GPS/location data)
    .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
}

// Uploaded keys never change (a new upload gets a new name), so browsers and the CDN may keep
// them for a year.
const IMMUTABLE = "public, max-age=31536000, immutable";

// Smaller copies of an upload for the image loader (lib/image-loader.ts): <key>-w320.webp etc.
// Every width is stored, because the loader can't know a photo's width. Sizes at or above the
// original's width are the original itself (never enlarged).
async function uploadVariants(key: string, image: Buffer) {
  const { width = 0 } = await sharp(image).metadata();
  await Promise.all(
    VARIANT_WIDTHS.map(async (w) => {
      const body = w < width ? await sharp(image).resize({ width: w }).webp({ quality: w <= 160 ? 70 : 75, alphaQuality: 80 }).toBuffer() : image;
      await r2.send(new PutObjectCommand({ Bucket: BUCKET, Key: key.replace(/\.webp$/, `-w${w}.webp`), Body: body, ContentType: "image/webp", CacheControl: IMMUTABLE }));
    }),
  );
}

// The sections whose photos the pages frame by measurement (keep in step with scripts/measure-photos.mjs).
const MEASURED = new Set(["members", "alumni", "players", "officials", "achievements"]);

// Saves where the person sits in the photo, so the pages never have to work it out. The photo is
// already stored: if this fails it only shows in the default frame, until the script fills it in.
async function saveMeasure(supabase: SupabaseClient, key: string, image: Buffer) {
  const measure = await measurePhoto(image);
  const { error } = measure ? await supabase.from("photo_frames").insert({ path: key, ...measure }) : { error: { message: "not readable" } };
  if (error) return console.error(`Photo ${key} has no saved frame: ${error.message}`);
  revalidateTag(TAGS.photos);
}

// Uploads re-validate server-side — the client's own check can't be trusted.
// Every upload also needs Photos / edit (the admin's access), whatever the section.
export async function uploadImage(entityFolder: string, file: File): Promise<string> {
  const supabase = await requireAdmin("media", "edit");
  const invalid = validateImageFile(file);
  if (invalid) throw new Error(invalid);

  const originalBuffer = Buffer.from(await file.arrayBuffer());
  // The content must really be a JPG, PNG or WebP (not an SVG or HTML file with an image
  // name), and stay under 40 megapixels; sharp then re-encodes it, dropping metadata.
  if (!sniffImage(originalBuffer)) throw new Error("Image must be JPG, PNG, or WebP.");
  const meta = await sharp(originalBuffer, { limitInputPixels: 40_000_000 }).metadata().catch(() => null);
  if (!meta?.width) throw new Error("That image file couldn't be read.");
  const compressed = await compressImage(originalBuffer);
  const key = `${entityFolder}/${crypto.randomUUID()}.webp`;

  await r2.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: compressed,
      ContentType: "image/webp",
      CacheControl: IMMUTABLE,
    }),
  );
  await uploadVariants(key, compressed);
  if (MEASURED.has(entityFolder)) await saveMeasure(supabase, key, compressed);

  return `${PUBLIC_URL}/${key}`;
}

// No compression — sharp can't touch video, so this uploads the file as-is.
export async function uploadVideo(entityFolder: string, file: File): Promise<string> {
  await requireAdmin("media", "edit");
  const invalid = validateVideoFile(file);
  if (invalid) throw new Error(invalid);

  // The type comes from the file's content, not the label the browser sent.
  const body = Buffer.from(await file.arrayBuffer());
  const kind = sniffVideo(body);
  if (!kind) throw new Error("Video must be MP4 or WebM.");
  const key = `${entityFolder}/${crypto.randomUUID()}.${kind}`;

  await r2.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: kind === "webm" ? "video/webm" : "video/mp4",
      CacheControl: IMMUTABLE,
    }),
  );

  return `${PUBLIC_URL}/${key}`;
}

// Despite the name, this deletes any R2 upload by its public URL (video included), as long as it
// is in `folder`: a deleted file can't be brought back, so one section's screens never remove
// another section's photos. The caller checks the URL belongs to the record being changed.
export async function deleteImage(publicUrl: string | null | undefined, folder: string): Promise<void> {
  const key = uploadKey(publicUrl, PUBLIC_URL, folder);
  if (!key) return; // not one of this section's uploads (e.g. a static /images/... placeholder)
  await r2.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
  // Its smaller copies too (deleting a copy that was never made is harmless).
  if (key.endsWith(".webp")) {
    await Promise.all(VARIANT_WIDTHS.map((w) => r2.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key.replace(/\.webp$/, `-w${w}.webp`) }))));
  }
}
