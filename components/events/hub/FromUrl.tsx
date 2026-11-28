"use client";

import { Archive, type ArchiveState } from "@/components/events/hub/Archive";
import { EventPage } from "@/components/events/hub/EventPage";
import { StadiumCalendar } from "@/components/events/hub/StadiumCalendar";
import { SPORTS, TYPES, parseSeason, type HubEvent, type SeasonKey, type SportKey, type TypeKey } from "@/lib/events-hub";
import { useUrlParams } from "@/lib/use-url-params";

// The events page is static; filters, search and the season in the address bar are applied
// in the browser (see lib/use-url-params.ts).

export const ARCHIVE_DEFAULT: ArchiveState = { sport: "", type: "", q: "", sort: "newest", view: "grid" };

function archiveFromUrl(p: URLSearchParams): ArchiveState {
  const sport = p.get("sport") ?? "";
  const type = p.get("type") ?? "";
  const sort = p.get("sort") ?? "";
  const year = p.get("year") ?? "";
  return {
    sport: SPORTS.some((s) => s.key === sport) ? (sport as SportKey) : "",
    type: TYPES.some((t) => t.key === type) ? (type as TypeKey) : "",
    // ?year=2026 (linked from the Gazette) searches the archive for that year.
    q: (p.get("q") || (/^\d{4}$/.test(year) ? year : "")).slice(0, 60),
    sort: sort === "oldest" || sort === "az" ? sort : "newest",
    view: p.get("view") === "list" ? "list" : "grid",
  };
}

export function ArchiveFromUrl({ events }: { events: HubEvent[] }) {
  const { value, key } = useUrlParams(archiveFromUrl, ARCHIVE_DEFAULT);
  return <Archive key={key} events={events} initial={value} />;
}

export function EventFromUrl(props: Omit<React.ComponentProps<typeof EventPage>, "initialTab">) {
  const { value, key } = useUrlParams<string | null>((p) => p.get("tab"), null);
  return <EventPage key={key} {...props} initialTab={value} />;
}

export function StadiumFromUrl({ events, years, today }: { events: HubEvent[]; years: number[]; today: string }) {
  const fallback: SeasonKey = Number(today.slice(0, 4));
  const { value, key } = useUrlParams((p) => parseSeason(p.get("season") ?? undefined, years) ?? fallback, fallback);
  return <StadiumCalendar key={key} events={events} years={years} initial={value} today={today} />;
}
