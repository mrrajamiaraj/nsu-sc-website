// Every action the code logs must be on the database's list (log_admin_action, migration 0042 or
// the newest one that redefines it); otherwise the entry is refused and nobody notices.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { actionsInCode } from "./audit-actions.mjs";

test("audit log: the database accepts every action the code uses", () => {
  const dir = new URL("../supabase/migrations/", import.meta.url);
  const sql = readdirSync(dir).sort().map((f) => readFileSync(new URL(f, dir), "utf8")).filter((t) => t.includes("function public.log_admin_action(")).pop();
  const list = sql.slice(sql.indexOf("p_action <> all (array["), sql.indexOf("Unknown audit action")).match(/'[A-Z_]+'/g).map((s) => s.slice(1, -1));
  const { names, unclear } = actionsInCode();
  assert.deepEqual(unclear, [], "calls whose action can't be read");
  assert.deepEqual(names.filter((n) => !list.includes(n)), [], "missing from the database's list");
  for (const reserved of ["LOGIN", "LOGIN_FAILED", "ADMIN_ADDED", "LAUNCH_GO"]) assert.ok(!list.includes(reserved), reserved);
});
