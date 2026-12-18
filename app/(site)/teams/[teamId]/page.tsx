import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ContactStage } from "@/components/contact/interaction/ContactStage";
import { Reveal } from "@/components/contact/interaction/Pointer";
import { HomeMotionConfig } from "@/components/home/HomeMotion";
import { LineupHero, type HeroInfo } from "@/components/teams/announcement/LineupHero";
import { ProfileDrawer } from "@/components/teams/announcement/ProfileDrawer";
import { SquadCta, SquadRecord } from "@/components/teams/announcement/RecordAndCta";
import { RosterFromUrl } from "@/components/teams/FromUrl";
import { TeamSheet } from "@/components/teams/announcement/TeamSheet";
import { getAchievements } from "@/lib/data/achievements";
import { getCutoutFrames } from "@/lib/data/cutouts";
import { getRegistrationSettings } from "@/lib/data/registration";
import { getPlayersByTeam, getPlayersGroupedByTeam, getTeamById, getTeamOfficials, getTeams } from "@/lib/data/teams";
import { getActivePanel, getPanelMembers } from "@/lib/data/members";
import { getHeadFrames } from "@/lib/data/cutouts";
import { panelSheet, rosterKey, rosterSquads, type PanelPerson } from "@/lib/members-sheet";
import { anton } from "@/components/achievements/report/fonts";
import { clubRegistration } from "@/lib/registration";
import { detailPageMetadata } from "@/lib/seo";
import { GENDER_LABEL, slugify, squadHonours, teamSlug, teamSport } from "@/lib/squads";
import { buildTeamSheet } from "@/lib/team-sheet";
import type { Team } from "@/lib/types";
import squad from "@/components/teams/announcement/squad.module.css";

// Static: every squad is built ahead, refreshed hourly and on admin saves. Old links by team id
// are rendered on demand and redirect.
export const revalidate = 3600;

export async function generateStaticParams() {
  const teams = await getTeams();
  return teams.map((team) => ({ teamId: teamSlug(team) }));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Squads live at /teams/<sport>-<men|women> ("cricket-men"). Older links by team id still
// resolve; the page itself sends them on to the readable address.
async function findTeam(param: string) {
  if (UUID.test(param)) return getTeamById(param);
  return (await getTeams()).find((team) => teamSlug(team) === param.toLowerCase()) ?? null;
}

function names(team: Team) {
  const { sport, gender } = teamSport(team);
  const side = GENDER_LABEL[gender];
  return { sport, gender, side, title: `NSU ${sport} · ${gender === "open" ? "Open squad" : `${side}'s squad`}` };
}

// The club's season is the active panel's: "Panel 2025-26" -> "2025–26".
const seasonOf = (panelName: string | undefined) => panelName?.match(/(\d{4})\s*[-–/]\s*(\d{2,4})/)?.slice(1, 3).join("–") ?? null;

export async function generateMetadata(props: { params: Promise<{ teamId: string }> }): Promise<Metadata> {
  const params = await props.params;
  const team = await findTeam(params.teamId);
  if (!team) return { title: "Team" };
  const { title, sport, side, gender } = names(team);
  return detailPageMetadata({
    title,
    description: `The NSU ${sport.toLowerCase()} ${gender === "open" ? "open" : `${side.toLowerCase()}'s`} squad: officials, players by role, captain and honours.`,
    path: `/teams/${teamSlug(team)}`,
    image: team.bannerImage,
  });
}

// "Team announcement": the whole squad in one team photo, then a formation board of kit cards
// by position, then the officials in the dugout, honours and the way to trials. One template
// for every sport.
export default async function TeamDetailPage(props: { params: Promise<{ teamId: string }> }) {
  const params = await props.params;
  const team = await findTeam(params.teamId);
  if (!team) notFound();
  if (params.teamId !== teamSlug(team)) permanentRedirect(`/teams/${teamSlug(team)}`);

  const [roster, staff, achievements, registration, panel, teams, rosters] = await Promise.all([
    getPlayersByTeam(team.id),
    getTeamOfficials(team.id),
    getAchievements(),
    getRegistrationSettings(),
    getActivePanel(),
    getTeams(),
    getPlayersGroupedByTeam(),
  ]);
  const { sport, gender, side } = names(team);
  const playerPhotos = roster.map((p) => p.photo).filter(Boolean) as string[];
  // Head frames size every face in the squad photo to one head height per row.
  const [frames, playerHeads] = await Promise.all([
    getCutoutFrames([...playerPhotos, ...(staff.map((o) => o.photo).filter(Boolean) as string[])]),
    getHeadFrames(playerPhotos),
  ]);
  const sheet = buildTeamSheet(slugify(sport), roster, staff, frames);
  const honours = squadHonours(team, achievements);
  const club = clubRegistration(registration);

  // Officials who are on this year's panel open their members album card (same slug, so the
  // card fetches its contact rows as it does on /members). Matched by id, else by name.
  const cards: Record<string, PanelPerson> = {};
  if (panel && sheet.staff.length) {
    const members = await getPanelMembers(panel.id);
    const officialPhotos = members.filter((m) => sheet.staff.some((o) => o.id === m.id || rosterKey(o.name) === rosterKey(m.name))).map((m) => m.photo).filter(Boolean) as string[];
    const [memberFrames, heads] = await Promise.all([getCutoutFrames(officialPhotos), getHeadFrames(officialPhotos)]);
    const people = panelSheet(members, memberFrames, rosterSquads(teams, rosters), heads);
    for (const o of sheet.staff) {
      const hit = people.find((p) => p.id === o.id) ?? people.find((p) => rosterKey(p.name) === rosterKey(o.name));
      if (hit) {
        // Contact rows stay off the page; the card fetches them when it opens.
        const { contacts, ...card } = hit;
        void contacts;
        cards[o.id] = card;
      }
    }
  }
  const season = seasonOf(panel?.name);
  const info: HeroInfo = {
    sportSlug: slugify(sport),
    sport,
    side,
    // An open squad's line is just the sport and season ("Chess 2025–26"); the label above says "Open".
    teamLine: [sport, gender === "open" ? null : side, season].filter(Boolean).join(" "),
    backHref: `/teams?sport=${slugify(sport)}&g=${gender}`,
    players: sheet.players,
    captain: sheet.captain,
    teamPhoto: team.bannerImage,
    heads: playerHeads,
  };

  return (
    <HomeMotionConfig>
      {/* squad.page: clears the floating admin bar while an admin is signed in. */}
      <div className={`${anton.variable} ${squad.page} -mt-28 overflow-x-clip bg-page pb-4 pt-28 [font-family:var(--font-home),system-ui,sans-serif]`}>
        <ContactStage>
          <RosterFromUrl people={[...sheet.players, ...sheet.staff]}>
            <LineupHero info={info} />
            {sheet.players.length > 0 || sheet.staff.length > 0 ? (
              <TeamSheet sport={slugify(sport)} groups={sheet.groups} officials={sheet.staff} cards={cards} />
            ) : null}
            <ProfileDrawer squadLabel={`${sport} · ${side}`} honours={honours} />
          </RosterFromUrl>
          <Reveal>
            <SquadRecord honours={honours} />
          </Reveal>
          <SquadCta sport={sport} teamName={team.name} club={club} />
        </ContactStage>
      </div>
    </HomeMotionConfig>
  );
}
