import type { Metadata } from "next";
import { ContactStage } from "@/components/contact/interaction/ContactStage";
import { HomeMotionConfig } from "@/components/home/HomeMotion";
import { anton } from "@/components/achievements/report/fonts";
import { PlayerDeck } from "@/components/teams/deck/PlayerDeck";
import { TeamsPlayers } from "@/components/teams/deck/TeamsPlayers";
import { OrbitHero } from "@/components/teams/orbit/OrbitHero";
import { SquadsFromUrl } from "@/components/teams/FromUrl";
import { getAchievements } from "@/lib/data/achievements";
import { getRegistrationSettings } from "@/lib/data/registration";
import { getSiteContent } from "@/lib/data/site-content";
import { getAllTeamStaff, getPlayersGroupedByTeam, getTeams } from "@/lib/data/teams";
import { clubRegistration } from "@/lib/registration";
import { buildSquads, titleCount } from "@/lib/squads";

export const metadata: Metadata = {
  title: "Teams",
  description: "Every NSU Games & Sports Club squad by sport, men's and women's, with captains, staff and results.",
};

// Static; refreshed hourly and whenever a squad, player or member is saved in the admin.
export const revalidate = 3600;

// The club orbit (sports circling the crest), then "Squad select" (the squads by sport, each with
// a Men / Women switch; the default squad is in the HTML, one asked for in the address bar is
// picked in the browser), the player deck, and the trials band. Players for the orbit's faces
// and the deck load after the page paints, from /api/teams/deck.
export default async function TeamsPage() {
  const [teams, playersByTeam, staffByTeam, achievements, registration, crest] = await Promise.all([
    getTeams(),
    getPlayersGroupedByTeam(),
    getAllTeamStaff(),
    getAchievements(),
    getRegistrationSettings(),
    getSiteContent("site_logo"),
  ]);
  const groups = buildSquads(teams, playersByTeam, staffByTeam, achievements);
  const club = clubRegistration(registration);
  const squadCount = groups.reduce((n, g) => n + Object.keys(g.squads).length, 0);
  const athletes = groups.reduce((n, g) => n + g.total, 0);

  return (
    <HomeMotionConfig>
      <div className={`${anton.variable} -mt-28 overflow-x-clip bg-[#0b2524] pb-4 pt-28 [font-family:var(--font-home),system-ui,sans-serif]`}>
        <ContactStage>
          <TeamsPlayers>
            <OrbitHero groups={groups} crest={crest} athletes={athletes} squads={squadCount} titles={titleCount(achievements)} />
            <SquadsFromUrl groups={groups} signup={{ open: club.open, formUrl: club.formUrl }} club={club}>
              {groups.length > 0 ? <PlayerDeck groups={groups} /> : <p className="mx-auto max-w-[1280px] px-4 text-[#f5f1e8]/60 sm:px-6 lg:px-8">No squads have been added yet.</p>}
            </SquadsFromUrl>
          </TeamsPlayers>
        </ContactStage>
      </div>
    </HomeMotionConfig>
  );
}
