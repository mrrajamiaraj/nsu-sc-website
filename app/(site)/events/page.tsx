import type { Metadata } from "next";
import { Archive, type ArchiveState } from "@/components/events/hub/Archive";
import { NowBoard } from "@/components/events/hub/NowBoard";
import { HostCta, PlayCta, Records } from "@/components/events/hub/Records";
import { SportDivider } from "@/components/events/hub/Divider";
import { EventsHeader, ResultsTicker } from "@/components/events/hub/Header";
import { StadiumCalendar } from "@/components/events/hub/StadiumCalendar";
import { ContactStage } from "@/components/contact/interaction/ContactStage";
import { Reveal } from "@/components/contact/interaction/Pointer";
import { HomeMotionConfig } from "@/components/home/HomeMotion";
import { getAllEvents } from "@/lib/data/events";
import { getRegistrationSettings } from "@/lib/data/registration";
import { getSponsors } from "@/lib/data/sponsors";
import { getTeams } from "@/lib/data/teams";
import { todayInDhaka } from "@/lib/events";
import { SPORTS, TYPES, hubEvents, parseSeason, records, seasonYears, type SportKey, type TypeKey } from "@/lib/events-hub";
import { clubRegistration } from "@/lib/registration";
import { slugify, teamSport } from "@/lib/squads";

// Rendered per request: the status of every event is worked out from today's date.
export const dynamic = "force-dynamic";

const DESCRIPTION = "What's on, how to register, and results and photos from every tournament NSU Games & Sports Club has run.";
export const metadata: Metadata = {
  title: "Events",
  description: DESCRIPTION,
  alternates: { canonical: "/events" },
  openGraph: { title: "Events | NSU Games & Sports Club", description: DESCRIPTION, url: "/events" },
};

type Search = Record<"sport" | "type" | "q" | "sort" | "view" | "year" | "season", string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

// "Fixtures & results": header and results ticker, the Now board (only when something is live
// or coming up), the stadium calendar, the archive of every tournament, records and the two
// calls to action.
export default async function EventsPage({ searchParams }: { searchParams: Search }) {
  const [raw, registration, sponsors, teams] = await Promise.all([getAllEvents(), getRegistrationSettings(), getSponsors(), getTeams()]);
  const today = todayInDhaka();
  const events = hubEvents(raw, today);
  const years = seasonYears(events, today);
  const season = parseSeason(one(searchParams.season), years) ?? Number(today.slice(0, 4));
  const club = clubRegistration(registration);

  const sport = one(searchParams.sport);
  const type = one(searchParams.type);
  const sort = one(searchParams.sort);
  const initial: ArchiveState = {
    sport: SPORTS.some((s) => s.key === sport) ? (sport as SportKey) : "",
    type: TYPES.some((t) => t.key === type) ? (type as TypeKey) : "",
    // ?year=2026 (linked from the Gazette) searches the archive for that year.
    q: (one(searchParams.q) || (/^\d{4}$/.test(one(searchParams.year)) ? one(searchParams.year) : "")).slice(0, 60),
    sort: sort === "oldest" || sort === "az" ? sort : "newest",
    view: one(searchParams.view) === "list" ? "list" : "grid",
  };
  const partners = sponsors.filter((s) => s.category === "Corporate" && s.logo).slice(0, 8).map((s) => ({ name: s.name, logo: s.logo! }));
  const squadSports = Array.from(new Map(teams.map((t) => [slugify(teamSport(t).sport), teamSport(t).sport])).entries()).map(([key, label]) => ({ key, label }));

  return (
    <HomeMotionConfig>
      <div className="relative -mt-28 overflow-x-clip bg-[#0b2524] pb-4 pt-28 [font-family:var(--font-home),system-ui,sans-serif]">
        {/* A 2% film grain over the whole page, for a printed-poster feel. */}
        <div aria-hidden className="events-grain pointer-events-none fixed inset-0 z-[1]" />
        <ContactStage>
          <EventsHeader events={events} />
          <ResultsTicker events={events} />
          <NowBoard events={events} />
          <div className="pt-12">
            <StadiumCalendar events={events} years={years} initial={season} today={today} />
          </div>
          <SportDivider className="mt-16" />
          <Archive events={events} initial={initial} />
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
