import type { HubEvent } from "@/lib/events-hub";

// "The tournament hub": every event belongs to a series (NSU Chess & Carrom, NBL…) and is one
// season of it. Series are grouped by the event code's prefix (NCC'26 → NCC) until the
// event_series table is filled in the admin; the names below are each series' full name.
// URLs: /events/<series> (its latest season) and /events/<series>/<season> ("2026", or
// "season-2" when a year has more than one season).

export interface SeriesRef {
  slug: string; // "ncc"
  name: string; // "NSU Chess & Carrom"
  code: string; // "NCC"
}

const NAMES: Record<string, string> = {
  NCC: "NSU Chess & Carrom",
  NSM: "NSUSC Shuttle Masters",
  NBL: "NSU Basketball League",
  NWCF: "NSU World Cup Fiesta",
  KHAR: "Khar Nights",
  NIBCT: "NSU Inter Batch Cricket Tournament",
  NIBFT: "NSU Inter Batch Football Tournament",
  NFL: "NSU Football League",
  NPL: "NSU Premier League",
  NSC: "NSUSC Sports Carnival",
  IFT: "Intra NSU Football Tournament",
  ICT: "Intra NSU Cricket Tournament",
  ITT: "Intra NSU Table Tennis Tournament",
  NIFT: "NSUSC Internal Football Tournament",
  AMFT: "Abir Memorial Football Tournament",
  CUCC: "Clemon Uni Campus Cricket",
  BIUSC: "Bangabandhu Inter University Sports Championship",
  "BIUSC-B": "BIUSC Basketball",
  IUF: "Inter University Futsal",
  CC: "Club Carnival",
};

const prefixOf = (code: string) => code.replace(/·.*$/, "").replace(/['’].*$/, "").trim().toUpperCase();
const slugOf = (prefix: string) =>
  prefix
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const plainName = (name: string) =>
  name
    .replace(/\b(19|20)\d{2}\b/g, "")
    .replace(/\bseason\s*0*\d+\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();

/** Fills in each event's series, season slug and page address (/events/ncc/2026). */
export function assignSeries(events: HubEvent[]): void {
  const groups = new Map<string, HubEvent[]>();
  for (const e of events) {
    const prefix = prefixOf(e.code) || e.slug.toUpperCase();
    groups.set(prefix, [...(groups.get(prefix) ?? []), e]);
  }
  for (const [prefix, list] of Array.from(groups.entries())) {
    // Oldest first: by season number when every season has one, otherwise by date.
    const numbered = list.every((e) => e.season !== null);
    list.sort((a, b) => (numbered ? a.season! - b.season! : (a.start ?? "0").localeCompare(b.start ?? "0")));
    const newest = list[list.length - 1];
    const ref: SeriesRef = { slug: slugOf(prefix), name: NAMES[prefix] ?? plainName(newest.name), code: prefix };
    const perYear = new Map<number, number>();
    for (const e of list) if (e.year) perYear.set(e.year, (perYear.get(e.year) ?? 0) + 1);
    const used = new Set<string>();
    for (const e of list) {
      let s = e.year && perYear.get(e.year) === 1 ? String(e.year) : e.season ? `season-${e.season}` : e.slug;
      for (let n = 2; used.has(s); n++) s = `${s}-${n}`;
      used.add(s);
      e.series = ref;
      e.seasonSlug = s;
      e.href = `/events/${ref.slug}/${s}`;
    }
  }
}

export interface Series extends SeriesRef {
  seasons: HubEvent[]; // oldest first
  href: string;
}

/** The series, each with its seasons oldest first. */
export function allSeries(events: HubEvent[]): Series[] {
  const map = new Map<string, Series>();
  for (const e of events) {
    const s = map.get(e.series.slug) ?? { ...e.series, seasons: [], href: `/events/${e.series.slug}` };
    s.seasons.push(e);
    map.set(e.series.slug, s);
  }
  for (const s of Array.from(map.values())) {
    const numbered = s.seasons.every((e) => e.season !== null);
    s.seasons.sort((a, b) => (numbered ? a.season! - b.season! : (a.start ?? "0").localeCompare(b.start ?? "0")));
  }
  return Array.from(map.values());
}

/** The season people want by default: the live or next one, otherwise the latest. */
export function defaultSeason(series: Series): HubEvent {
  const open = series.seasons.find((e) => e.status !== "finished");
  return open ?? series.seasons[series.seasons.length - 1];
}

/** "Season 2 · 2026", "Season 1", "2013". */
export function seasonLabel(e: Pick<HubEvent, "season" | "year">): string {
  return [e.season ? `Season ${e.season}` : null, e.year ? String(e.year) : null].filter(Boolean).join(" · ") || "Season";
}

// ---- How complete a season's record is (shown to admins only)

export interface RecordCheck {
  key: string;
  label: string;
  done: boolean;
}

export function recordChecks(e: HubEvent): RecordCheck[] {
  const finished = e.status === "finished";
  return [
    { key: "dates", label: "Dates", done: Boolean(e.start && !e.yearOnly) },
    { key: "venue", label: "Venue", done: Boolean(e.venue) },
    { key: "poster", label: "Poster", done: Boolean(e.poster) },
    { key: "description", label: "Description", done: Boolean(e.description.trim()) },
    ...(finished ? [{ key: "results", label: "Results", done: e.champions.length > 0 }] : [{ key: "registration", label: "Registration link", done: Boolean(e.registration.url) }]),
    { key: "numbers", label: "Teams or players", done: Boolean(e.teams || e.athletes) },
    { key: "prizes", label: "Prize pool", done: e.prizes.length > 0 },
    { key: "photos", label: "Photos", done: e.gallery.length > 0 },
  ];
}

/** Archive seasons with almost nothing on record get the short "archive record" card. */
export function isArchiveRecord(e: HubEvent): boolean {
  if (e.archiveOnly) return true;
  return e.status === "finished" && e.champions.length === 0 && e.gallery.length === 0 && !e.description.trim();
}
