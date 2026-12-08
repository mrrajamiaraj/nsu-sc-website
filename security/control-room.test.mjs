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

test("permissions: who sees what", async () => {
  const { navFor } = await import("../lib/admin/nav.ts");
  const { PRESETS, can } = await import("../lib/admin/permissions.ts");
  const as = (k, extra = {}) => ({ superAdmin: PRESETS[k].superAdmin, permissions: PRESETS[k].permissions, squadIds: [], seriesIds: [], ...extra });
  const hrefs = (access) => navFor(access).flatMap((g) => g.items.map((i) => i.href));
  assert.ok(hrefs(as("super_admin")).includes("/admin/dashboard/team"));
  assert.ok(!hrefs(as("editor")).includes("/admin/dashboard/team"));
  assert.deepEqual(hrefs(as("gazette_writer")).sort(), ["/admin/dashboard", "/admin/dashboard/bench", "/admin/dashboard/blog"].sort());
  const squad = hrefs(as("squad_manager"));
  assert.ok(squad.includes("/admin/dashboard/teams") && !squad.includes("/admin/dashboard/events"));
  const events = hrefs(as("events_manager"));
  assert.ok(events.includes("/admin/dashboard/events") && events.includes("/admin/dashboard/registration") && !events.includes("/admin/dashboard/members"));
  assert.equal(hrefs(null).length, 0);
  assert.equal(can(as("events_manager"), "events", "edit"), true);
  assert.equal(can(as("events_manager"), "members", "edit"), false);
  assert.equal(can(as("events_manager"), "contacts", "view"), false);
  assert.equal(can(as("events_manager"), "achievements", "delete"), false);
  assert.equal(can(as("editor"), "gazette", "delete"), false);
  assert.equal(can(as("gazette_writer"), "gazette", "publish"), false);
  assert.equal(can(as("viewer"), "backups", "view"), false);
  assert.equal(can(as("viewer"), "events", "edit"), false);
  assert.equal(can(null, "events"), false);
});

test("permissions: normalise, presets, scopes, summary, form", async () => {
  const P = await import("../lib/admin/permissions.ts");
  const { readAccess } = await import("../lib/admin/access-form.ts");
  assert.deepEqual(P.normalise({ events: ["delete"], site: ["publish", "edit"], nope: ["view"], audit_log: ["edit"] }), { events: ["view", "delete"], site: ["view", "edit"] });
  assert.equal(P.presetOf({ superAdmin: false, permissions: P.PRESETS.events_manager.permissions }), "events_manager");
  assert.equal(P.presetLabel({ superAdmin: false, permissions: { events: ["view"] } }), "Custom access");
  const squad = { superAdmin: false, permissions: { teams: ["view", "edit"] }, squadIds: ["t1"], seriesIds: [] };
  assert.equal(P.teamInScope(squad, "t1"), true);
  assert.equal(P.teamInScope(squad, "t2"), false);
  assert.equal(P.teamInScope(squad, null), false, "scoped managers can't create squads");
  assert.equal(P.teamInScope({ ...squad, squadIds: [] }, null), true);
  const em = { superAdmin: false, permissions: P.PRESETS.events_manager.permissions, squadIds: [], seriesIds: [] };
  const text = P.summarise(em);
  assert.match(text, /Can edit and delete Events for all series\. Can edit Registration and Achievements\./);
  assert.match(text, /Can upload photos and delete them\./);
  assert.match(text, /Cannot see contact details\./);
  assert.match(P.summarise({ ...squad }, { t1: "Football Men" }), /Can edit Teams for Football Men\./);
  assert.match(P.summarise({ superAdmin: false, permissions: {}, squadIds: [], seriesIds: [] }), /No access/);
  assert.equal(P.termEnd({ name: "Panel 2025-26" }), "2026-12-31");
  assert.equal(P.termEnd({ name: "Panel 2025-26", term_ends_on: "2026-08-31" }), "2026-08-31");
  assert.equal(P.termEnd({ name: "Founders" }), null);
  const form = (pairs) => ({ getAll: (k) => pairs.filter(([n]) => n === k).map(([, v]) => v), get: (k) => pairs.find(([n]) => n === k)?.[1] ?? null });
  const t1 = "11111111-1111-1111-1111-111111111111";
  const r = readAccess(form([["role", "admin"], ["perm", "teams:edit"], ["perm", "media:edit"], ["squadIds", t1], ["squadIds", "junk"], ["seriesIds", t1], ["expiresOn", "2999-01-31"]]));
  assert.deepEqual(r.permissions, { teams: ["view", "edit"], media: ["view", "edit"] });
  assert.deepEqual(r.squadIds, [t1]);
  assert.deepEqual(r.seriesIds, [], "series scope dropped without Events");
  assert.equal(r.expiresAt, "2999-01-31T17:59:59.000Z");
  assert.ok("error" in readAccess(form([["role", "admin"]])), "empty access refused");
  assert.ok("error" in readAccess(form([["role", "admin"], ["perm", "events:view"], ["expiresOn", "2001-01-01"]])), "past expiry refused");
  const sup = readAccess(form([["role", "super_admin"], ["perm", "events:view"], ["expiresOn", "2999-01-01"]]));
  assert.deepEqual([sup.role, sup.permissions, sup.expiresAt], ["super_admin", {}, null]);
});
