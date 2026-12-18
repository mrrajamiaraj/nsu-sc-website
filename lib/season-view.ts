import { dateRange, sportLabel, typeLabel, type HubChampion, type HubEvent } from "@/lib/events-hub";
import { seasonLabel, type Series } from "@/lib/events-series";

// What a season page shows, worked out from the season's record. Nothing here invents a fact:
// every line comes from the event record or from the list of seasons.

const ORGANISED = new Set(["intra", "inter-batch", "festival"]);
export const organiser = (e: HubEvent) => (e.type && ORGANISED.has(e.type) ? "NSU Games & Sports Club" : null);

/** The admin's write-up as plain report text: no emoji, hashtags or "Organized by" sign-off. */
export function cleanDescription(text: string): string {
  return text
    .replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]|[☀-➿⬀-⯿️‍]/g, "")
    .replace(/#[A-Za-z0-9_]+/g, "")
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .map((p) => p.replace(/[ \t]+\n/g, "\n").replace(/[ \t]{2,}/g, " ").trim())
    .filter((p) => p && !/^organi[sz]ed by\b/i.test(p))
    .join("\n\n")
    .trim();
}

/** Evergreen lines about the series: what it is, who it's for, how often it has run. */
export function seriesAbout(series: Series): string[] {
  const latest = series.seasons[series.seasons.length - 1];
  const sport = sportLabel(latest.sport)?.toLowerCase();
  const kind = latest.type === "intra" ? "an intra-NSU" : latest.type === "inter-batch" ? "an inter-batch" : latest.type === "festival" ? "a campus festival" : latest.type === "inter-university" ? "an inter-university" : "an";
  const lines: string[] = [];
  if (latest.type === "inter-university") lines.push(`${series.name} is ${kind}${sport && sport !== "multi-sport" ? ` ${sport}` : ""} competition that NSU teams have played in.`);
  else lines.push(`${series.name} is ${kind}${sport && sport !== "multi-sport" ? ` ${sport}` : ""} event run by NSU Games & Sports Club.`);
  if (latest.type === "intra") lines.push("It is open to NSU students.");
  if (latest.type === "inter-batch") lines.push("Teams represent NSU batches.");
  const years = Array.from(new Set(series.seasons.map((s) => s.year).filter(Boolean))) as number[];
  if (series.seasons.length > 1 && years.length) lines.push(`${series.seasons.length} seasons on record: ${years.join(", ")}.`);
  return lines;
}

/** "2 seasons · since 2019". */
export function seriesLine(series: Series): string {
  const first = series.seasons.find((s) => s.year)?.year;
  const n = series.seasons.length;
  return [`${n} ${n === 1 ? "season" : "seasons"}`, first ? `since ${first}` : null].filter(Boolean).join(" · ");
}

// ---- Results

export type ResultRow = { category: string | null; champion: string | null; runnerUp: string | null; third: string | null };

const key = (c: string | null) => (c ?? "").toLowerCase();

export function resultRows(e: HubEvent): ResultRow[] {
  const cats: (string | null)[] = [];
  for (const c of [...e.champions, ...e.runnersUp, ...e.third]) if (!cats.some((x) => key(x) === key(c.category))) cats.push(c.category);
  const find = (list: HubChampion[], c: string | null) => list.find((x) => key(x.category) === key(c))?.names ?? null;
  return cats.map((c) => ({ category: c, champion: find(e.champions, c), runnerUp: find(e.runnersUp, c), third: find(e.third, c) }));
}

/** For the meta description and the share card: "Male doubles: Shadow Hunters; Chess: Ragib Arif Sharar". */
export function resultsSentence(e: HubEvent): string | null {
  const rows = resultRows(e).filter((r) => r.champion);
  if (!rows.length) return null;
  return rows.map((r) => (r.category ? `${r.category}: ${r.champion}` : r.champion)).join("; ");
}

// ---- Prize pool

export type PrizeLine = { label: string; amount: string };

export const taka = (v: string) => (/^\d[\d,]*(\.\d+)?$/.test(v.trim()) ? `৳${Number(v.replace(/,/g, "")).toLocaleString("en-IN")}` : v.trim());

/** Per-place prizes as recorded, and a total (the stored pool, or the places added up). */
export function prizeTable(e: HubEvent): { total: string | null; lines: PrizeLine[] } | null {
  const raw = e.prize;
  const lines = [
    raw.first && { label: "Champions", amount: taka(raw.first) },
    raw.second && { label: "Runners-up", amount: taka(raw.second) },
    raw.third && { label: "Third place", amount: taka(raw.third) },
  ].filter(Boolean) as PrizeLine[];
  if (!lines.length && !raw.pool) return null;
  const numbers = [raw.first, raw.second, raw.third].filter(Boolean).map((v) => v!.replace(/,/g, ""));
  const sum = numbers.length && numbers.every((v) => /^\d+(\.\d+)?$/.test(v)) ? numbers.reduce((a, v) => a + Number(v), 0) : null;
  const total = raw.pool ? taka(raw.pool) : sum !== null && lines.length > 1 ? taka(String(sum)) : null;
  return { total, lines };
}

// ---- Roll of honour: every season, one column per category champion

export type RollRow = { id: string; href: string; label: string; year: number | null; cells: (string | null)[]; current: boolean; archive: boolean };

export function rollOfHonour(series: Series, currentId: string): { columns: string[]; rows: RollRow[] } {
  const columns: string[] = [];
  for (const s of series.seasons) for (const c of s.champions) if (!columns.some((x) => key(x) === key(c.category ?? "Champions"))) columns.push(c.category ?? "Champions");
  const rows = [...series.seasons].reverse().map((s) => ({
    id: s.id,
    href: s.href,
    label: s.season ? `Season ${s.season}` : (s.year ? String(s.year) : "Season"),
    year: s.year,
    cells: columns.map((col) => s.champions.find((c) => key(c.category ?? "Champions") === key(col))?.names ?? null),
    current: s.id === currentId,
    archive: s.archiveOnly || (s.status === "finished" && !s.champions.length),
  }));
  return { columns, rows };
}

// ---- Meta

export function seasonTitle(e: HubEvent): string {
  const tail = e.status === "finished" ? (e.champions.length ? "Results & Photos" : "Archive") : e.status === "registration-open" ? "Registration Open" : e.status === "live" ? "Live" : "Upcoming";
  return `${e.series.name}${e.year ? ` ${e.year}` : ""}${e.season ? ` (Season ${e.season})` : ""}: ${tail} | NSU SC`;
}

export function seasonDescription(e: HubEvent): string {
  const results = resultsSentence(e);
  const when = dateRange(e);
  const facts = [seasonLabel(e), when && when !== String(e.year) ? when : null, e.venue].filter(Boolean).join(" · ");
  if (results) return `${e.series.name} ${facts}. Champions: ${results}.`.slice(0, 300);
  return `${e.series.name} ${facts}. ${[sportLabel(e.sport), typeLabel(e.type)].filter(Boolean).join(", ")} event at North South University.`.slice(0, 300);
}
