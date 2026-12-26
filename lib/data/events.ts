import { cache } from "react";
import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { read } from "@/lib/data/read";
import { mapEventRow, mapEventSeriesRow } from "@/lib/mappers";
import { getFeaturedEventId } from "@/lib/data/site-content";
import { statusToday, todayInDhaka } from "@/lib/events";
import type { Event, EventSeries, EventStatus } from "@/lib/types";

// Status, dates and the hub's classification are worked out from these rows by the pages, so
// event pages refresh every 5 minutes (statuses follow the date) and on every admin save.
const EVENTS_TTL = 300;

const seriesRows = cached(
  () => read(() => publicClient().from("event_series").select("*").order("name")),
  "event-series-v1",
  [TAGS.events],
  EVENTS_TTL,
);
// created_at order is the tiebreak for events sharing a date (the sorts below are stable).
const eventRows = cached(
  () => read(() => publicClient().from("events").select("*").order("created_at", { ascending: true })),
  "events-v1",
  [TAGS.events],
  EVENTS_TTL,
);

export const getAllSeries = cache(async (): Promise<EventSeries[]> => (await seriesRows()).map(mapEventSeriesRow));

export const getSeriesById = cache(async (id: string): Promise<EventSeries | null> => {
  return (await getAllSeries()).find((series) => series.id === id) ?? null;
});

// Every season of a series, for the season switcher.
export async function getSeasonsOfSeries(seriesId: string): Promise<Event[]> {
  return (await getAllEvents()).filter((event) => event.seriesId === seriesId);
}

export const getAllEvents = cache(async (): Promise<Event[]> => (await eventRows()).map(mapEventRow));

export const getEventById = cache(async (eventId: string): Promise<Event | null> => {
  return (await getAllEvents()).find((event) => event.id === eventId) ?? null;
});

// Upcoming and running: soonest first. Finished: newest first. Undated events always last.
function sortByDate(events: Event[], status: EventStatus): Event[] {
  const direction = status === "Finished" ? -1 : 1;
  return [...events].sort((a, b) => {
    if (!a.date || !b.date) return (a.date ? 0 : 1) - (b.date ? 0 : 1);
    return direction * (new Date(a.date).getTime() - new Date(b.date).getTime());
  });
}

const asOfToday = (event: Event): Event => ({ ...event, status: statusToday(event, todayInDhaka()) });

export async function getEventsGroupedByStatus(): Promise<Record<EventStatus, Event[]>> {
  const events = (await getAllEvents()).map(asOfToday);
  const group = (status: EventStatus) =>
    sortByDate(
      events.filter((event) => event.status === status),
      status,
    );
  return { Running: group("Running"), Upcoming: group("Upcoming"), Finished: group("Finished") };
}

// The event the admin picked for the home page, if any.
export async function getFeaturedEvent(): Promise<Event | null> {
  const featuredId = await getFeaturedEventId();
  const event = featuredId ? await getEventById(featuredId) : null;
  return event && asOfToday(event);
}
