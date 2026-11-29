// Backfill the smaller copies the image loader expects (lib/image-loader.ts) for every image
// already in the R2 bucket, and give every upload a one-year immutable Cache-Control.
//
//   node scripts/image-variants.mjs            # dry run: lists what it would do, writes nothing
//   node scripts/image-variants.mjs --apply    # does it
//
// Only uploads named <folder>/<uuid>.webp (what lib/storage.ts writes) are touched. It never
// deletes anything and it skips copies that already exist, so it is safe to run again.
// Reads R2_* from .env.local.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { S3Client, ListObjectsV2Command, GetObjectCommand, PutObjectCommand, CopyObjectCommand } = require("@aws-sdk/client-s3");

const APPLY = process.argv.includes("--apply");
const WIDTHS = [96, 160, 320, 640, 960, 1280]; // keep in step with VARIANT_WIDTHS in lib/image-loader.ts
const IMMUTABLE = "public, max-age=31536000, immutable";
const ORIGINAL = /^[a-z0-9-]+\/[0-9a-f-]{36}\.webp$/i;

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")]),
);
const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY },
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});
const Bucket = env.R2_BUCKET_NAME;

// Every key in the bucket.
const keys = new Set();
let token;
do {
  const page = await r2.send(new ListObjectsV2Command({ Bucket, ContinuationToken: token }));
  for (const o of page.Contents ?? []) keys.add(o.Key);
  token = page.IsTruncated ? page.NextContinuationToken : undefined;
} while (token);

const originals = [...keys].filter((k) => ORIGINAL.test(k));
console.log(`${keys.size} objects, ${originals.length} uploads to check${APPLY ? "" : " (dry run)"}`);

let made = 0;
let bytes = 0;
let done = 0;
async function handle(key) {
  const missing = WIDTHS.filter((w) => !keys.has(key.replace(/\.webp$/, `-w${w}.webp`)));
  if (missing.length === 0) return;
  const res = await r2.send(new GetObjectCommand({ Bucket, Key: key }));
  const image = Buffer.from(await res.Body.transformToByteArray());
  const { width = 0 } = await sharp(image).metadata();
  for (const w of missing) {
    // Never enlarge: a size at or above the original's width is the original itself. The loader
    // can't know each photo's width, so every size must exist.
    const body = w < width ? await sharp(image).resize({ width: w }).webp({ quality: w <= 160 ? 70 : 75, alphaQuality: 80 }).toBuffer() : image;
    made++;
    bytes += body.length;
    if (APPLY) await r2.send(new PutObjectCommand({ Bucket, Key: key.replace(/\.webp$/, `-w${w}.webp`), Body: body, ContentType: "image/webp", CacheControl: IMMUTABLE }));
  }
  // The original keeps its bytes; only its Cache-Control header changes.
  if (APPLY && res.CacheControl !== IMMUTABLE) {
    await r2.send(new CopyObjectCommand({ Bucket, Key: key, CopySource: `${Bucket}/${key}`, MetadataDirective: "REPLACE", ContentType: "image/webp", CacheControl: IMMUTABLE }));
  }
}

// A few at a time.
const queue = [...originals];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const key = queue.shift();
      try {
        await handle(key);
      } catch (err) {
        console.error(`  ${key}: ${err.message}`);
      }
      if (++done % 50 === 0) console.log(`  ${done}/${originals.length}`);
    }
  }),
);
console.log(`${APPLY ? "Made" : "Would make"} ${made} copies (${Math.round(bytes / 1024)} KB in all).`);
