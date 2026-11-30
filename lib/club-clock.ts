import { dateRange, type HubEvent } from "@/lib/events-hub";
import { entryPath, trophyEntries } from "@/lib/trophy";
import type { Achievement } from "@/lib/types";

// "Today at NSU SC": the homepage club clock and its today panel. Built on the server from
// the hub events and the trophy room; everything that depends on today's date is picked on
// the client (lib/club-clock-time.ts), because the homepage is cached for five minutes and
// may be served across midnight.

export interface ClockEvent {
  code: string; // "NCC'26"
  name: string;
  start: string; // ISO date, always a real day (year-only events are left out)
  end: string | null;
  range: string; // "6–7 Oct 2026"
  href: string;
}

export interface PanelEvent extends ClockEvent {
  venue: string | null;
  poster: string | null;
  live: boolean;
  registerUrl: string | null;
  champions: { category: string | null; names: string }[];
}

/** One line of club history, shown on the day it happened in a later year. */
export interface HistoryLine {
  monthDay: string; // "10-06"
  lastDay: string | null; // "10-07" for a multi-day event; null for one day
  year: number;
  text: string;
  href: string;
}

export interface ClockData {
  /** Every dated event; the clock keeps the current season's (or the latest season's). */
  events: ClockEvent[];
  /** Live or coming up, soonest first; the panel drops any that ended before today. */
  upcoming: PanelEvent[];
  /** The latest finished event, champions first. */
  last: PanelEvent | null;
  history: HistoryLine[];
}

const clockEvent = (e: HubEvent): ClockEvent => ({
  code: e.code,
  name: e.name,
  start: e.start!,
  end: e.end,
  range: dateRange(e) ?? "",
  href: e.href || "/events",
});

const panelEvent = (e: HubEvent): PanelEvent => ({
  ...clockEvent(e),
  venue: e.venue,
  poster: e.poster,
  live: e.status === "live",
  registerUrl: e.status === "registration-open" ? e.registration.url : null,
  champions: e.champions.slice(0, 3),
});

// A 1 January date with nothing else known is a placeholder for "some time that year".
const realDay = (iso: string | null): iso is string => Boolean(iso && !iso.endsWith("-01-01"));

// "NSU won the 6th ULAB Fair Play Cup …, in 2013." → drop the year: the line already says it.
const withoutYear = (text: string, year: number) => text.replace(new RegExp(`,?\\s+in\\s+${year}\\.?$`), "").replace(/\.$/, "");

export function clockData(events: HubEvent[], achievements: Achievement[]): ClockData {
  const dated = events.filter((e) => e.start && !e.yearOnly && !e.archiveOnly);
  const upcoming = dated
    .filter((e) => e.status !== "finished")
    .sort((a, b) => a.start!.localeCompare(b.start!))
    .map(panelEvent);
  const finished = dated.filter((e) => e.status === "finished").sort((a, b) => (b.end ?? b.start!).localeCompare(a.end ?? a.start!));
  const last = finished.find((e) => e.champions.length > 0) ?? finished[0] ?? null;

  const history: HistoryLine[] = [];
  for (const e of dated) {
    if (!realDay(e.start)) continue;
    history.push({
      monthDay: e.start!.slice(5),
      lastDay: e.end ? e.end.slice(5) : null,
      year: Number(e.start!.slice(0, 4)),
      text: e.champions.length > 0 ? `${e.name}, won by ${e.champions[0].names}` : e.name,
      href: e.href || "/events",
    });
  }
  const dates = new Map(achievements.map((a) => [a.id, a.date]));
  for (const t of trophyEntries(achievements)) {
    const day = dates.get(t.id) ?? null;
    if (!t.year || !realDay(day)) continue;
    history.push({ monthDay: day.slice(5), lastDay: null, year: t.year, text: withoutYear(t.summary, t.year), href: entryPath(t) });
  }

  return { events: dated.map(clockEvent), upcoming, last: last ? panelEvent(last) : null, history };
}
