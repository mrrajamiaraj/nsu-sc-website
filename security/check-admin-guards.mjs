// Fails if any exported Server Action under app/admin/dashboard doesn't start with a
// requireAdmin() call (security/REPORT.md, S-03). Accepted first statements (lib/admin/guard.ts):
//   await requireAdmin();                                   (any admin)
//   await requireAdmin("events");                           (a section; "edit" by default)
//   const supabase = await requireAdmin("backups", "view"); (keeping its client)
//   await requireTeam(teamId);  await requireTeam(null, "delete");   (squad scope)
//   await requireSeries(id);  await requireEvent(id, "delete");      (event-series scope)
//   const r = await superAdmin(true);                       (Super Admin, fresh MFA)
// Run: node security/check-admin-guards.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

// requireAdmin's optional section and action, as string literals.
const STR = String.raw`"[a-z_]+"`;
const ADMIN = String.raw`requireAdmin\((?:${STR}(?:\s*,\s*${STR})?)?\)`;
// The scoped guards take one expression without semicolons (an id, null, or a form value).
const SCOPED = String.raw`require(?:Team|Series|Event)\([^;]+\)|(?:requireSuperAdmin|superAdmin)\([^;]*\)`;
export const GUARD = new RegExp(String.raw`^(?:(?:const|let)\s+\w+\s*=\s*)?await (?:${ADMIN}|${SCOPED});$`);

/** Whether this first line of an action is an accepted admin check. */
export const isGuard = (line) => GUARD.test(line.trim());

/** Every exported action in `src` whose first statement isn't a guard. */
export function unguarded(src) {
  const out = [];
  for (const m of src.matchAll(/export async function (\w+)\s*\(/g)) {
    // Body = text after the first "{" that ends a line, following the signature.
    const rest = src.slice(m.index);
    const open = rest.search(/\{\r?\n/);
    const firstLine = rest.slice(open + 1).trimStart().split(/\r?\n/)[0];
    if (!isGuard(firstLine)) out.push(m[1]);
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
  const files = walk("app/admin/dashboard").filter((f) => /actions\.ts$/.test(f));
  let checked = 0;
  const missing = [];
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    if (!src.includes('"use server"')) continue;
    checked += [...src.matchAll(/export async function (\w+)\s*\(/g)].length;
    for (const name of unguarded(src)) missing.push(`${file}: ${name}`);
  }
  if (missing.length) {
    console.error(`FAIL: ${missing.length} admin action(s) without requireAdmin():\n  ` + missing.join("\n  "));
    process.exit(1);
  }
  console.log(`PASS: all ${checked} admin actions call requireAdmin() first`);
}
