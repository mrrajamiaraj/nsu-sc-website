import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { RENAMED_EVENTS } from "@/lib/events-hub";
import { defaultSeason } from "@/lib/events-series";
import { SeasonView, loadHub, seasonMetadata, seasonProps } from "./season-view";

// /events/<series>: the series hub, showing its live or next season, otherwise the latest.
// Old event addresses (/events/nsu-chess-carrom-2026) and ids redirect to the season page.
// Static: built ahead, refreshed after midnight in Dhaka or on an admin save.
export const revalidate = 86400;

export async function generateStaticParams() {
  const { series, events } = await loadHub();
  // The old addresses too: Next 15 sends the Location header twice when it renders a redirect
  // on demand, and once when the redirect was built ahead.
  const slugs = new Set([...series.map((s) => s.slug), ...events.flatMap((e) => [e.id, e.slug, e.legacySlug]), ...Object.keys(RENAMED_EVENTS)].filter((s): s is string => Boolean(s)));
  return Array.from(slugs, (slug) => ({ slug }));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function resolve(param: string) {
  const hub = await loadHub();
  const key = RENAMED_EVENTS[param.toLowerCase()] ?? param.toLowerCase();
  const series = hub.series.find((s) => s.slug === key) ?? null;
  const old = series ? null : (hub.events.find((e) => e.slug === key || (UUID.test(param) && e.id === param)) ?? hub.events.find((e) => e.legacySlug === key) ?? null);
  return { ...hub, seriesHit: series, old };
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const { seriesHit } = await resolve(params.slug);
  if (!seriesHit) return { title: "Event" };
  return seasonMetadata(defaultSeason(seriesHit));
}

export default async function SeriesPage(props0: { params: Promise<{ slug: string }> }) {
  const params = await props0.params;
  const { events, seriesHit, old, seriesNotes } = await resolve(params.slug);
  if (old) permanentRedirect(old.href);
  if (!seriesHit) notFound();
  return <SeasonView props={seasonProps(events, seriesHit, defaultSeason(seriesHit), seriesNotes[seriesHit.slug])} />;
}
