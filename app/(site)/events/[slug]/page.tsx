import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { defaultSeason } from "@/lib/events-series";
import { SeasonView, loadHub, seasonMetadata, seasonProps } from "./season-view";

// /events/<series>: the series hub, showing its live or next season, otherwise the latest.
// Old event addresses (/events/nsu-chess-carrom-2026) and ids redirect to the season page.
// Static: built ahead, refreshed every 5 minutes or on an admin save.
export const revalidate = 300;

export async function generateStaticParams() {
  const { series } = await loadHub();
  return series.map((s) => ({ slug: s.slug }));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function resolve(param: string) {
  const hub = await loadHub();
  const key = param.toLowerCase();
  const series = hub.series.find((s) => s.slug === key) ?? null;
  const old = series ? null : (hub.events.find((e) => e.slug === key || (UUID.test(param) && e.id === param)) ?? hub.events.find((e) => e.legacySlug === key) ?? null);
  return { ...hub, seriesHit: series, old };
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { seriesHit } = await resolve(params.slug);
  if (!seriesHit) return { title: "Event" };
  return seasonMetadata(defaultSeason(seriesHit));
}

export default async function SeriesPage({ params }: { params: { slug: string } }) {
  const { events, seriesHit, old } = await resolve(params.slug);
  if (old) permanentRedirect(old.href);
  if (!seriesHit) notFound();
  return <SeasonView props={seasonProps(events, seriesHit, defaultSeason(seriesHit))} />;
}
