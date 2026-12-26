import type { Metadata } from "next";
import { OpeningWhistle } from "@/components/about/long-game/OpeningWhistle";
import { KitRoom } from "@/components/about/long-game/kit-room/KitRoom";
import { Seasons } from "@/components/about/long-game/Seasons";
import { StandFor } from "@/components/about/long-game/StandFor";
import { ThePanel } from "@/components/about/long-game/ThePanel";
import { KitWall } from "@/components/about/long-game/KitWall";
import { YourTurn } from "@/components/about/long-game/YourTurn";
import { ContactStage } from "@/components/contact/interaction/ContactStage";
import { Reveal } from "@/components/contact/interaction/Pointer";
import { HomeMotionConfig } from "@/components/home/HomeMotion";
import { getPlayersGroupedByTeam, getTeams } from "@/lib/data/teams";
import { getCutoutFrames, getHeadFrames } from "@/lib/data/cutouts";
import { panelSheet, rosterSquads } from "@/lib/members-sheet";
import { getSponsors } from "@/lib/data/sponsors";
import { getRegistrationSettings } from "@/lib/data/registration";
import { getAllEvents } from "@/lib/data/events";
import { getAchievements } from "@/lib/data/achievements";
import { getActivePanel, getPanelMembers } from "@/lib/data/members";
import { getSiteContentImages } from "@/lib/data/site-content";
import { clubRegistration } from "@/lib/registration";
import { FOUNDED } from "@/lib/gazette";
import { DEFAULT_JOIN_PHOTO } from "@/lib/home";
import { heroTiles, milestones, panelPeople, kitStats, partnerRows, statementPhotos } from "@/lib/about";

// Static; refreshed daily (after midnight in Dhaka) and on admin saves.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "About Us",
  description:
    "NSU Games & Sports Club is North South University's student-run sports club: its seasons, its people and the partners behind it.",
};

// "The long game": the club's story told from its own records (squads, panel, events,
// achievements, partners). Every number on the page is counted on the server.
export default async function AboutPage() {
  const [teams, sponsors, registration, events, achievements, panel, joinImages] = await Promise.all([
    getTeams(),
    getSponsors(),
    getRegistrationSettings(),
    getAllEvents(),
    getAchievements(),
    getActivePanel(),
    getSiteContentImages("home_join_image"),
  ]);
  const members = panel ? await getPanelMembers(panel.id) : [];
  // The home stand opens the same member card as the Members page, so it gets the same people
  // (framing, head crops, squads). Contact details stay off the page; a card fetches its own.
  const photos = members.map((m) => m.photo).filter(Boolean) as string[];
  const [frames, heads, rosters] = await Promise.all([getCutoutFrames(photos), getHeadFrames(photos), getPlayersGroupedByTeam()]);
  const stand = panelSheet(members, frames, rosterSquads(teams, rosters), heads).map(({ contacts, ...person }) => {
    void contacts;
    return person;
  });
  const year = Number(new Date().toLocaleDateString("en-CA", { year: "numeric", timeZone: "Asia/Dhaka" }));
  const partners = partnerRows(sponsors);
  const people = panelPeople(members);

  return (
    <HomeMotionConfig>
      <div className="-mt-28 bg-page pt-28 [font-family:var(--font-home),system-ui,sans-serif]">
        <ContactStage>
          <OpeningWhistle tiles={heroTiles(teams, events)} founded={FOUNDED} />
          <KitRoom stats={kitStats(teams, members, events, year, panel?.name ?? null)} />
          <Seasons stops={milestones(events, achievements)} founded={FOUNDED} year={year} />
          <Reveal>
            <StandFor photos={statementPhotos(events)} />
          </Reveal>
          {people.length > 0 && (
            <Reveal>
              <ThePanel people={people} panelName={panel?.name ?? "Panel"} stand={stand} />
            </Reveal>
          )}
          <Reveal>
            <KitWall corporate={partners.corporate} media={partners.media} eventCount={events.length} />
          </Reveal>
          <YourTurn photo={joinImages[0] ?? DEFAULT_JOIN_PHOTO} club={clubRegistration(registration)} />
        </ContactStage>
      </div>
    </HomeMotionConfig>
  );
}
