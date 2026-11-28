import { getAllEvents } from "@/lib/data/events";
import { todayInDhaka } from "@/lib/events";
import { hubEvents } from "@/lib/events-hub";
import { allSeries } from "@/lib/events-series";

// Every event as a season of its series. No UI imports, so the share-image route can use it.
export async function loadHub() {
  const events = hubEvents(await getAllEvents(), todayInDhaka());
  return { events, series: allSeries(events) };
}
