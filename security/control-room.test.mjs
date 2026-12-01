// Unit tests for the Control Room helpers. Run: node --test security/control-room.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { commentary, actorName } from "../lib/admin/commentary.ts";
import { daysUntil, filled, nextEvent, pct, standTone } from "../lib/admin/control-room.ts";
import { activeItem, NAV_ITEMS } from "../lib/admin/nav.ts";

test("commentary reads like a match report", () => {
  const row = { id: "1", action: "UPDATE_EVENT", target_table: "events", target_id: "e1", actor_label: "eraj@x.com", created_at: "2026-12-01T15:04:00Z" };
  const line = commentary(row, { e1: "NCC'26" });
  assert.equal(line.text, "eraj updated NCC'26 (Events)");
  assert.equal(line.time, "21:04"); // Dhaka is UTC+6
  assert.equal(line.href, "/admin/dashboard/events/e1/edit");
  const del = commentary({ ...row, action: "DELETE_PLAYER", target_table: "players" });
  assert.equal(del.tone, "delete");
  assert.equal(del.href, null, "no link to a deleted record");
  assert.equal(commentary({ ...row, action: "LOGIN", target_table: null, target_id: null }).text, "eraj signed in");
  assert.equal(actorName(null), "Someone");
});

test("Control Room numbers", () => {
  assert.equal(pct(3, 4), 75);
  assert.equal(pct(5, 0), 0);
  assert.equal(pct(9, 4), 100);
  assert.equal(filled(["a", " ", null, undefined, "b"]), 2);
  assert.deepEqual([standTone(100), standTone(80), standTone(10)], ["full", "good", "low"]);
  assert.equal(daysUntil("2026-12-14", "2026-12-01"), 13);
  const ev = (date, endDate = null, yearOnly = false) => ({ date, endDate, yearOnly });
  const pick = nextEvent([ev("2026-11-01"), ev("2026-12-20"), ev("2026-12-05"), ev("2026-11-30", "2026-12-02"), ev("2027-01-01", null, true)], "2026-12-01");
  assert.equal(pick.date, "2026-11-30", "an event still running counts as next");
});

test("the rail lights the most specific section", () => {
  assert.equal(activeItem("/admin/dashboard").label, "Control Room");
  assert.equal(activeItem("/admin/dashboard/events/series/1/edit").label, "Event series");
  assert.equal(activeItem("/admin/dashboard/events/1/edit").label, "Events");
  assert.equal(new Set(NAV_ITEMS.map((i) => i.href)).size, NAV_ITEMS.length, "no duplicate links");
});

test("change history: diffs, labels and restore order", async () => {
  const { diffRows, rowLabel, restorePlan, shortValue, fieldLabel } = await import("../lib/admin/history.ts");
  assert.deepEqual(diffRows({ name: "A", updated_at: 1, bio: "x" }, { name: "B", updated_at: 2, bio: "x" }), [{ field: "name", from: "A", to: "B" }]);
  assert.equal(rowLabel({ title: "NCC'26" }, "k"), "NCC'26");
  assert.equal(rowLabel(null, "k"), "k");
  assert.equal(shortValue("<p>Hello</p>"), "Hello");
  assert.equal(shortValue([1, 2]), "2 items");
  assert.equal(fieldLabel("photo_focus_x"), "Photo focus x");
  const rev = (id, table_name, action = "DELETE") => ({ id, table_name, action, before: { id }, after: null, row_key: String(id), admin_id: null, txid: 1, created_at: "" });
  const plan = restorePlan([rev(1, "players"), rev(2, "contact_details"), rev(3, "teams"), rev(4, "teams", "UPDATE"), rev(5, "unknown_table")]);
  assert.deepEqual(plan.map((r) => r.table_name), ["teams", "players", "contact_details"], "parents first, only deletes, only known tables");
});

test("roles: who sees what", async () => {
  const { navFor } = await import("../lib/admin/nav.ts");
  const { allows, EDITORS } = await import("../lib/admin/roles.ts");
  const hrefs = (role) => navFor(role).flatMap((g) => g.items.map((i) => i.href));
  assert.ok(hrefs("super_admin").includes("/admin/dashboard/admins"));
  assert.ok(!hrefs("editor").includes("/admin/dashboard/admins"));
  assert.deepEqual(hrefs("media").sort(), ["/admin/dashboard", "/admin/dashboard/audit-log", "/admin/dashboard/bench", "/admin/dashboard/blog"].sort());
  assert.ok(hrefs("squad_manager").includes("/admin/dashboard/teams") && !hrefs("squad_manager").includes("/admin/dashboard/events"));
  assert.equal(allows("media", EDITORS), false);
  assert.equal(allows("editor", EDITORS), true);
  assert.equal(allows(null), false);
});
