// Fills in photo_frames (0044) for photos uploaded before measurements were saved, or whose
// measurement couldn't be saved at upload. Pages only read that table (lib/data/cutouts.ts).
//
//   node scripts/measure-photos.mjs                 # measures what is missing and reports; writes nothing
//   node scripts/measure-photos.mjs --sql out.sql   # also writes the rows as a file for Supabase's SQL editor
//   node scripts/measure-photos.mjs --apply         # also saves the rows (needs SUPABASE_SERVICE_ROLE_KEY)
//
// Only ever adds rows that aren't there, so it is safe to run again. Settings come from the
// environment or .env.local: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. With
// SUPABASE_SERVICE_ROLE_KEY it also covers past panels, which the public key can't list.
import { existsSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { measurePhoto } from "../lib/photo-measure.ts";

// Keep in step with MEASURED in lib/storage.ts.
const SOURCES = [["members", ["photo"]], ["alumni", ["photo"]], ["players", ["photo"]], ["team_officials", ["photo"]], ["achievements", ["photo", "gallery"]]];
const PATH = /^https:\/\/[^/]+\/([a-z0-9-]+\/[0-9a-f-]{36}\.webp)$/; // uploads only, not built-in pictures
const PAGE = 1000;

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
const apply = process.argv.includes("--apply");
const sqlFile = process.argv.includes("--sql") ? process.argv[process.argv.indexOf("--sql") + 1] : null;
if (!url || !(service || anon)) fail("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY first.");
if (apply && !service) fail("--apply needs SUPABASE_SERVICE_ROLE_KEY. Use --sql <file> instead, and run the file in Supabase's SQL editor.");
const db = createClient(url, service || anon, { auth: { persistSession: false } });

function fail(message) {
  console.error(message);
  process.exit(1);
}

async function all(table, columns) {
  const rows = [];
  for (;;) {
    const { data, error } = await db.from(table).select("*").order(columns).range(rows.length, rows.length + PAGE - 1);
    if (error) return { error, rows };
    rows.push(...data);
    if (data.length < PAGE) return { rows };
  }
}

const photos = new Map(); // path -> address
for (const [table, columns] of SOURCES) {
  const { rows, error } = await all(table, "id");
  if (error) fail(`${table} couldn't be read: ${error.message}`);
  const before = photos.size;
  for (const address of rows.flatMap((row) => columns.flatMap((c) => row[c] ?? []))) {
    const path = String(address).match(PATH)?.[1];
    if (path) photos.set(path, address);
  }
  console.log(`${table}: ${photos.size - before} photos`);
}
const saved = await all("photo_frames", "path");
if (saved.error && (apply || !["42P01", "PGRST205"].includes(saved.error.code))) fail(`photo_frames couldn't be read (has 0044 been run?): ${saved.error.message}`);
for (const row of saved.rows) photos.delete(row.path);
console.log(`${photos.size} to measure, ${saved.rows.length} already saved`);

const done = [];
const failed = [];
const queue = [...photos];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let next = queue.pop(); next; next = queue.pop()) {
      const [path, address] = next;
      const response = await fetch(address).catch(() => null);
      const measure = response?.ok ? await measurePhoto(Buffer.from(await response.arrayBuffer())) : null;
      if (measure) done.push({ path, ...measure });
      else failed.push(`${path} (${response?.status ?? "no answer"})`);
    }
  }),
);
done.sort((a, b) => a.path.localeCompare(b.path));
console.log(`measured ${done.length}: ${done.filter((r) => r.frame).length} cut-outs, ${done.filter((r) => !r.frame).length} with a background`);
if (failed.length) console.log(`couldn't measure ${failed.length}:\n  ${failed.join("\n  ")}`);

if (sqlFile) {
  // Paths match PATH and the rest are numbers and true/false, so nothing needs escaping.
  const values = done.map((r) => `('${r.path}',${r.ratio},${r.frame ? `'${JSON.stringify(r.frame)}'` : "null"},${r.head ? `'${JSON.stringify(r.head)}'` : "null"})`);
  writeFileSync(sqlFile, values.length ? `insert into public.photo_frames (path, ratio, frame, head) values\n${values.join(",\n")}\non conflict (path) do nothing;\n` : "-- nothing to add\n");
  console.log(`wrote ${sqlFile}`);
}
if (apply && done.length) {
  const { error } = await db.from("photo_frames").upsert(done, { onConflict: "path", ignoreDuplicates: true });
  if (error) fail(`Not saved: ${error.message}`);
  console.log(`saved ${done.length}. Pages pick them up when they next refresh.`);
}
if (failed.length) process.exitCode = 1;
