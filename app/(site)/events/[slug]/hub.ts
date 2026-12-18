import { getAllEvents, getAllSeries } from "@/lib/data/events";
import { todayInDhaka } from "@/lib/events";
import { hubEvents } from "@/lib/events-hub";
import { allSeries } from "@/lib/events-series";

// Every event as a season of its series. No UI imports, so the share-image route can use it.
export async function loadHub() {
  const [rows, seriesRows] = await Promise.all([getAllEvents(), getAllSeries()]);
  const events = hubEvents(rows, todayInDhaka());
  const series = allSeries(events);
  // The series write-up from the admin's event_series table: linked by a season's series_id,
  // or by the series code matching its abbreviation. Keyed by the hub series slug.
  const seriesNotes: Record<string, string> = {};
  for (const s of series) {
    const ids = new Set(s.seasons.map((x) => x.seriesId).filter(Boolean));
    const hit = seriesRows.find((r) => ids.has(r.id)) ?? seriesRows.find((r) => r.abbreviation && r.abbreviation.trim().toLowerCase() === s.code.toLowerCase());
    if (hit?.description?.trim()) seriesNotes[s.slug] = hit.description.trim();
  }
  return { events, series, seriesNotes };
}
