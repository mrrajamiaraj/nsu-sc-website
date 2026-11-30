/** Numbers for the Control Room dashboard. Pure, so they can be unit-tested. */

/** Share of `done` in `total` as a whole percentage; an empty section counts as 0%. */
export function pct(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((Math.max(0, Math.min(done, total)) / total) * 100);
}

/** How many of these values are filled in (non-empty after trimming). */
export function filled(values: Array<string | null | undefined>): number {
  return values.filter((v) => typeof v === "string" && v.trim().length > 0).length;
}

export type StandTone = "full" | "good" | "low";
export const standTone = (percent: number): StandTone => (percent >= 100 ? "full" : percent >= 70 ? "good" : "low");

/** The next event on or after `today` (YYYY-MM-DD, Dhaka), soonest first; else null. */
export function nextEvent<T extends { date: string | null; endDate: string | null; yearOnly: boolean }>(events: T[], today: string): T | null {
  return (
    events
      .filter((e) => e.date && !e.yearOnly && (e.endDate ?? e.date) >= today)
      .sort((a, b) => (a.date! < b.date! ? -1 : a.date! > b.date! ? 1 : 0))[0] ?? null
  );
}

/** Whole days from `today` to `date` (both YYYY-MM-DD); 0 = today, negative = past. */
export function daysUntil(date: string, today: string): number {
  const ms = Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}
