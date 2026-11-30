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
