// Fails if any exported Server Action under app/admin/dashboard doesn't start with
// `await requireAdmin();` (security/REPORT.md, S-03). Run: node security/check-admin-guards.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
const files = walk("app/admin/dashboard").filter((f) => /actions\.ts$/.test(f));
let checked = 0;
const missing = [];
for (const file of files) {
  const src = readFileSync(file, "utf8");
  if (!src.includes('"use server"')) continue;
  for (const m of src.matchAll(/export async function (\w+)\s*\(/g)) {
    checked++;
    // Body = text after the first "{" that ends a line, following the signature.
    const rest = src.slice(m.index);
    const open = rest.search(/\{\r?\n/);
    const firstLine = rest.slice(open + 1).trimStart().split(/\r?\n/)[0];
    if (firstLine.trim() !== "await requireAdmin();") missing.push(`${file}: ${m[1]}`);
  }
}
if (missing.length) {
  console.error(`FAIL: ${missing.length} admin action(s) without requireAdmin():\n  ` + missing.join("\n  "));
  process.exit(1);
}
console.log(`PASS: all ${checked} admin actions call requireAdmin() first`);
