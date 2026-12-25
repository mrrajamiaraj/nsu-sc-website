// Delete photo files that a database update took out of use (the retired_photos table, filled
// by docs/proposals/team-officials.sql), with their smaller copies.
//
//   node scripts/delete-retired-photos.mjs            # dry run: lists what it would delete
//   node scripts/delete-retired-photos.mjs --apply    # deletes
//
// A file is kept if any player, member, alumni profile or official still uses it. Safe to
// run again (deleting a file that's already gone does nothing). Reads .env.local.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { S3Client, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { createClient } = require("@supabase/supabase-js");

const APPLY = process.argv.includes("--apply");
const WIDTHS = [96, 160, 320, 640, 960, 1280]; // keep in step with VARIANT_WIDTHS in lib/image-loader.ts

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")]),
);
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY },
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});
const PUBLIC = env.R2_PUBLIC_URL.replace(/\/$/, "");

const { data: retired, error } = await db.from("retired_photos").select("url, reason");
if (error) {
  console.log("No retired_photos table yet: run docs/proposals/RUN-ALL.sql in Supabase first.");
  process.exit(0);
}

// Every photo still in use.
const inUse = new Set();
for (const [table, column] of [["players", "photo"], ["members", "photo"], ["alumni", "photo"], ["team_officials", "photo"]]) {
  const { data, error: failed } = await db.from(table).select(column);
  // Without the whole list a photo still in use would look unused, and a deleted file is gone.
  if (failed) {
    console.error(`Couldn't read ${table}: ${failed.message}. Nothing was deleted.`);
    process.exit(1);
  }
  for (const row of data) if (row[column]) inUse.add(row[column]);
}

let deleted = 0;
for (const { url, reason } of retired ?? []) {
  if (!url.startsWith(`${PUBLIC}/`)) continue;
  if (inUse.has(url)) {
    console.log(`keep   ${url} (still used)`);
    continue;
  }
  const key = url.slice(PUBLIC.length + 1);
  const keys = [key, ...(key.endsWith(".webp") ? WIDTHS.map((w) => key.replace(/\.webp$/, `-w${w}.webp`)) : [])];
  console.log(`${APPLY ? "delete" : "would delete"} ${url} (${reason}) and ${keys.length - 1} smaller copies`);
  if (APPLY) {
    await Promise.all(keys.map((Key) => r2.send(new DeleteObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key }))));
    deleted++;
  }
}
console.log(APPLY ? `Deleted ${deleted} photo(s).` : "Dry run. Add --apply to delete.");
