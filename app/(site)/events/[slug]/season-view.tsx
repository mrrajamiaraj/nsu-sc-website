import type { Metadata } from "next";
import { anton } from "@/components/achievements/report/fonts";
import { monoFont } from "@/lib/mono-font";
import { ContactStage } from "@/components/contact/interaction/ContactStage";
import { HomeMotionConfig } from "@/components/home/HomeMotion";
import { SeasonPage, type SeasonProps } from "@/components/events/season/SeasonPage";
import { SITE_URL } from "@/lib/constants";
import { sportLabel, type HubEvent } from "@/lib/events-hub";
import { isArchiveRecord, recordChecks, type Series } from "@/lib/events-series";
import { cleanDescription, organiser, prizeTable, resultRows, rollOfHonour, seasonDescription, seasonTitle, seriesAbout, seriesLine } from "@/lib/season-view";

// Shared by /events/<series> (its default season) and /events/<series>/<season>.
export { loadHub } from "./hub";

export function seasonProps(events: HubEvent[], series: Series, e: HubEvent, seriesNote?: string): SeasonProps {
  const rows = resultRows(e);
  const stats = [
    e.teams && { v: e.teams, l: "Teams" },
    e.athletes && { v: e.athletes, l: "Players" },
    e.matches && { v: e.matches, l: "Matches" },
    e.details.spectators && { v: e.details.spectators, l: "Spectators" },
  ].filter(Boolean) as { v: number; l: string }[];
  // Chronological neighbours across every event (events are newest first).
  const dated = events.filter((x) => x.start);
  const i = dated.findIndex((x) => x.id === e.id);
  return {
    e,
    series: { slug: series.slug, name: series.name, line: seriesLine(series), seasons: series.seasons },
    seriesText: seriesNote?.trim() || seriesAbout(series).join(" "),
    description: cleanDescription(e.description),
    organiser: organiser(e),
    rows,
    prize: prizeTable(e),
    stats,
    roll: rollOfHonour(series, e.id),
    older: i >= 0 && i < dated.length - 1 ? dated[i + 1] : null,
    newer: i > 0 ? dated[i - 1] : null,
    sameYear: e.year ? events.filter((x) => x.year === e.year && x.id !== e.id && x.series.slug !== e.series.slug).slice(0, 8) : [],
    checks: recordChecks(e),
    archive: isArchiveRecord(e),
  };
}

export function seasonMetadata(e: HubEvent): Metadata {
  const title = seasonTitle(e);
  const description = seasonDescription(e);
  const image = `${e.href}/og`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: e.href },
    openGraph: { type: "website", title, description, url: e.href, images: [{ url: image, width: 1200, height: 630, alt: `${e.name}: ${e.champions.length ? "results" : "event"}` }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    ...(isArchiveRecord(e) ? { robots: { index: false, follow: true } } : {}),
  };
}

// schema.org SportsEvent.
function jsonLd(e: HubEvent) {
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: e.name,
    url: `${SITE_URL}${e.href}`,
    ...(e.start && !e.yearOnly ? { startDate: e.start, endDate: e.end ?? e.start } : e.year ? { startDate: String(e.year) } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    ...(e.venue ? { location: { "@type": "Place", name: e.venue, address: "North South University, Bashundhara, Dhaka" } } : {}),
    ...(e.poster ? { image: [e.poster] } : {}),
    description: seasonDescription(e),
    ...(sportLabel(e.sport) ? { sport: sportLabel(e.sport) } : {}),
    ...(e.series.name ? { superEvent: { "@type": "EventSeries", name: e.series.name, url: `${SITE_URL}/events/${e.series.slug}` } } : {}),
    organizer: { "@type": "SportsOrganization", name: "NSU Games & Sports Club", url: SITE_URL },
  };
}

export function SeasonView({ props }: { props: SeasonProps }) {
  return (
    <HomeMotionConfig>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(props.e)).replace(/</g, "\\u003c") }} />
      <div className={`${anton.variable} ${monoFont.variable} -mt-28 overflow-x-clip bg-page pb-4 pt-28 text-ink [font-family:var(--font-home),system-ui,sans-serif]`}>
        <ContactStage>
          <SeasonPage {...props} />
        </ContactStage>
      </div>
    </HomeMotionConfig>
  );
}
