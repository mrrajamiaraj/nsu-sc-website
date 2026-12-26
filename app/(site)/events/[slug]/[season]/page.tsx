import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { SeasonView, loadHub, seasonMetadata, seasonProps } from "../season-view";

// /events/<series>/<season>: one season of a tournament ("2026", or "season-2" when a year
// has more than one). Static: built ahead, refreshed after midnight in Dhaka or on an admin save.
export const revalidate = 86400;

export async function generateStaticParams() {
  const { series } = await loadHub();
  return series.flatMap((s) => s.seasons.map((e) => ({ slug: s.slug, season: e.seasonSlug })));
}

async function resolve(slug: string, season: string) {
  const hub = await loadHub();
  const series = hub.series.find((s) => s.slug === slug.toLowerCase()) ?? null;
  const e = series?.seasons.find((x) => x.seasonSlug === season.toLowerCase()) ?? null;
  // "/events/ncc/season-2" also finds Season 2 when its address is the year.
  const byNumber = !e && series && /^season-(\d+)$/.test(season) ? (series.seasons.find((x) => x.season === Number(season.slice(7))) ?? null) : null;
  return { ...hub, series, e, byNumber };
}

export async function generateMetadata(props: { params: Promise<{ slug: string; season: string }> }): Promise<Metadata> {
  const params = await props.params;
  const { e } = await resolve(params.slug, params.season);
  return e ? seasonMetadata(e) : { title: "Event" };
}

export default async function SeasonRoute(props0: { params: Promise<{ slug: string; season: string }> }) {
  const params = await props0.params;
  const { events, series, e, byNumber, seriesNotes } = await resolve(params.slug, params.season);
  if (byNumber) permanentRedirect(byNumber.href);
  if (!series || !e) notFound();
  return <SeasonView props={seasonProps(events, series, e, seriesNotes[series.slug])} />;
}
