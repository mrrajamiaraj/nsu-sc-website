// Launch Night: the state rules, the clock and the preview pass (lib/launch). Run: node --test security/
import { test } from "node:test";
import assert from "node:assert/strict";
import { LAUNCH_DEFAULTS, banksLit, bestOffset, fromDhakaInput, inWords, isoTime, modeAt, nextChange, partsUntil, readState, sample, toDhakaInput } from "../lib/launch/state.ts";
import { PREVIEW_MS, checkPreview, makePreview } from "../lib/launch/preview.ts";

const T = Date.parse("2026-12-19T14:00:00Z");
const hold = { ...LAUNCH_DEFAULTS };
const go = { ...hold, mode: "launching", launch_at: new Date(T + 10_000).toISOString() };

test("the state follows the clock", () => {
  assert.equal(modeAt(hold, T - 1), "hold");
  assert.equal(modeAt(hold, T), "standby");
  assert.equal(modeAt(hold, T + 86400_000), "standby"); // nobody pressed GO: still standing by
  assert.equal(modeAt(go, T + 9_999), "launching");
  assert.equal(modeAt(go, T + 10_000), "live");
  assert.equal(modeAt({ ...hold, mode: "live" }, T - 1), "live");
  const auto = { ...hold, auto_launch: true };
  assert.equal(modeAt(auto, T - 10_001), "hold");
  assert.equal(modeAt(auto, T - 10_000), "launching");
  assert.equal(modeAt(auto, T), "live");
});

test("the next change is known ahead", () => {
  assert.equal(nextChange(hold, T - 5), T);
  assert.equal(nextChange(hold, T), null);
  assert.equal(nextChange({ ...hold, auto_launch: true }, T - 60_000), T - 10_000);
  assert.equal(nextChange(go, T + 1), T + 10_000);
});

test("the clock's digits", () => {
  assert.deepEqual(partsUntil(T, T - (3 * 86400 + 4 * 3600 + 5 * 60 + 6) * 1000), { days: 3, hours: 4, minutes: 5, seconds: 6 });
  assert.equal(partsUntil(T, T - 1).seconds, 1); // zero only at zero
  assert.deepEqual(partsUntil(T, T + 5000), { days: 0, hours: 0, minutes: 0, seconds: 0 });
});

test("ten banks come on over the count, whatever its length", () => {
  assert.deepEqual([10, 9, 5, 1].map((n) => banksLit(n, 10)), [1, 2, 6, 10]);
  for (const total of [5, 8, 13, 30]) assert.equal(banksLit(1, total), 10);
});

test("the clock offset ignores slow answers", () => {
  const fast = sample(1000, 1040, 6020); // 5000 ahead
  assert.equal(fast.offset, 5000);
  assert.equal(bestOffset([fast, sample(2000, 2044, 7022), sample(3000, 5000, 9900)]), 5000);
  assert.equal(bestOffset([]), null);
});

test("rows are checked, and Postgres times read in every browser", () => {
  assert.equal(isoTime("2026-12-19 14:00:00+00"), "2026-12-19T14:00:00.000Z");
  assert.equal(isoTime("2026-12-19T14:00:00.123456+00:00"), "2026-12-19T14:00:00.123Z");
  assert.equal(readState({ mode: "open", target_at: "2026-12-19" }), null);
  assert.equal(readState(null), null);
  assert.equal(readState({ mode: "hold", target_at: "2026-12-19 14:00:00+00", countdown_seconds: 900 }).countdown_seconds, 10);
});

test("dates are Dhaka dates", () => {
  assert.equal(fromDhakaInput("2026-12-19T20:00"), "2026-12-19T14:00:00.000Z");
  assert.equal(toDhakaInput("2026-12-19T14:00:00.000Z"), "2026-12-19T20:00");
  assert.equal(fromDhakaInput("tomorrow"), null);
  assert.equal(inWords(T, T - (3 * 24 + 4) * 3600_000), "in 3 days 4 hours");
  assert.equal(inWords(T, T + 60_000), "1 minute ago");
});

test("the preview pass can't be forged, reused late, or used without a secret", async () => {
  const secret = "0123456789abcdef0123456789abcdef";
  const pass = await makePreview(secret, T);
  assert.equal(await checkPreview(pass, secret, T + 1), true);
  assert.equal(await checkPreview(pass, secret, T + PREVIEW_MS + 1), false);
  assert.equal(await checkPreview(pass, "another-secret-another-secret", T), false);
  assert.equal(await checkPreview(pass.replace(/^\d/, "9"), secret, T), false);
  assert.equal(await checkPreview(pass, undefined, T), false);
  assert.equal(await checkPreview(pass, "", T), false);
  assert.equal(await checkPreview(undefined, secret, T), false);
});
