import type { Metadata } from "next";
import { ArchiveFromUrl, StadiumFromUrl } from "@/components/events/hub/FromUrl";
import { NowBoard } from "@/components/events/hub/NowBoard";
import { HostCta, PlayCta, Records } from "@/components/events/hub/Records";
import { SportDivider } from "@/components/events/hub/Divider";
import { EventsHeader, ResultsTicker } from "@/components/events/hub/Header";
import { ContactStage } from "@/components/contact/interaction/ContactStage";
import { Reveal } from "@/components/contact/interaction/Pointer";
import { HomeMotionConfig } from "@/components/home/HomeMotion";
import { getAllEvents } from "@/lib/data/events";
import { getRegistrationSettings } from "@/lib/data/registration";
import { getSponsors } from "@/lib/data/sponsors";
import { getTeams } from "@/lib/data/teams";
import { todayInDhaka } from "@/lib/events";
import { hubEvents, records, seasonYears } from "@/lib/events-hub";
import { clubRegistration } from "@/lib/registration";
import { slugify, teamSport } from "@/lib/squads";

// Static, refreshed after midnight in Dhaka (each event's status is worked out from today's date) and
// whenever an event is saved in the admin.
export const revalidate = 86400;

const DESCRIPTION = "What's on, how to register, and results and photos from every tournament NSU Games & Sports Club has run.";
export const metadata: Metadata = {
  title: "Events",
  description: DESCRIPTION,
  alternates: { canonical: "/events" },
  openGraph: { title: "Events | NSU Games & Sports Club", description: DESCRIPTION, url: "/events" },
};

// "Fixtures & results": header and results ticker, the Now board (only when something is live
// or coming up), the stadium calendar, the archive of every tournament, records and the two
// calls to action.
export default async function EventsPage() {
  const [raw, registration, sponsors, teams] = await Promise.all([getAllEvents(), getRegistrationSettings(), getSponsors(), getTeams()]);
  const today = todayInDhaka();
  const events = hubEvents(raw, today);
  const years = seasonYears(events, today);
  const club = clubRegistration(registration);

  const partners = sponsors.filter((s) => s.category === "Corporate" && s.logo).slice(0, 8).map((s) => ({ name: s.name, logo: s.logo! }));
  const squadSports = Array.from(new Map(teams.map((t) => [slugify(teamSport(t).sport), teamSport(t).sport])).entries()).map(([key, label]) => ({ key, label }));

  return (
    <HomeMotionConfig>
      <div className="relative -mt-28 overflow-x-clip bg-page pb-4 pt-28 [font-family:var(--font-home),system-ui,sans-serif]">
        {/* A 2% film grain over the whole page, for a printed-poster feel (not on phones: too slow to draw). */}
        {/* Drawn as SVG noise, not a CSS background: a full-screen background image counts as
            the page's largest paint, and the old blend mode repainted the screen on every frame. */}
        <svg aria-hidden className="pointer-events-none fixed inset-0 z-[1] hidden h-full w-full opacity-[0.035] [will-change:transform] md:block">
          <filter id="events-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#events-grain)" />
        </svg>
        <ContactStage>
          <EventsHeader events={events} />
          <ResultsTicker events={events} />
          <NowBoard events={events} />
          <div className="pt-12">
            <StadiumFromUrl events={events} years={years} today={today} />
          </div>
          <SportDivider className="mt-16" />
          <ArchiveFromUrl events={events} />
          <SportDivider kind="cricket" className="mt-6" />
          <Reveal>
            <Records rec={records(events)} />
          </Reveal>
          <HostCta partners={partners} />
          <PlayCta sports={squadSports} club={club} />
        </ContactStage>
      </div>
    </HomeMotionConfig>
  );
}
