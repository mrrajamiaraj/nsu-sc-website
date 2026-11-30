// Rebuilds docs/proposals/RUN-ALL.sql from the individual proposal files, in order.
// Run: node scripts/build-run-all.mjs
import { readFileSync, writeFileSync } from "node:fs";

const dir = new URL("../docs/proposals/", import.meta.url);
const parts = ["members-album.sql", "events-schema.sql", "perf-indexes.sql", "blog-gazette.sql", "event-tables-access.sql", "team-officials.sql"];
const rule = "-- " + "=".repeat(76);

let out = `-- ALL pending database updates in one go. Paste the whole file into Supabase > SQL Editor > Run.
-- FIRST run supabase/migrations/0034_security_hardening.sql (the admin list, contact details and
-- admin-only writes); these updates rely on it.
-- Safe to run again: every change is 'if not exists' or keyed, so a second run changes nothing new.
-- Order: member photo crop fields, event details, speed indexes, blog stories, access rules for
-- the new tables, team officials.
-- The last result lists who is on the admin list: check that only club admins are there.
`;
for (const part of parts) {
  out += `\n${rule}\n-- docs/proposals/${part}\n${rule}\n`;
  out += readFileSync(new URL(part, dir), "utf8").trimEnd() + "\n";
}
out += `
-- (The admin list, so it's the result the SQL editor shows. Check it.)
select u.email, a.created_at
from public.admins a
join auth.users u on u.id = a.user_id
order by a.created_at;
`;
writeFileSync(new URL("RUN-ALL.sql", dir), out);
console.log("RUN-ALL.sql:", out.split("\n").length, "lines");
