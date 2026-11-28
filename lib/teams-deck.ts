import { getCutoutFrames } from "@/lib/data/cutouts";
import { getAllTeamStaff, getPlayersGroupedByTeam, getTeams } from "@/lib/data/teams";
import { GENDER_LABEL, slugify, teamSlug, teamSport, type Gender } from "@/lib/squads";
import { buildTeamSheet, type SheetPerson } from "@/lib/team-sheet";

// Every player in NSU colours, for the Teams page's player deck and the orbit's inner ring.
// Staff are left out; contact details are never included (only a Facebook link, as on the
// squad pages).

export interface DeckPlayer extends SheetPerson {
  squad: { slug: string; sport: string; sportSlug: string; gender: Gender; label: string };
}

export async function getDeckPlayers(): Promise<DeckPlayer[]> {
  const [teams, byTeam, staff] = await Promise.all([getTeams(), getPlayersGroupedByTeam(), getAllTeamStaff()]);
  const photos = Array.from(byTeam.values()).flatMap((list) => list.map((p) => p.photo)).filter(Boolean) as string[];
  const frames = await getCutoutFrames(photos);
  const out: DeckPlayer[] = [];
  for (const team of teams) {
    const { sport, gender } = teamSport(team);
    const side: Gender = gender ?? "men";
    const sheet = buildTeamSheet(slugify(sport), byTeam.get(team.id) ?? [], staff.get(team.id) ?? { managers: [], inCharges: [] }, frames);
    const squad = { slug: teamSlug(team), sport, sportSlug: slugify(sport), gender: side, label: `${sport} · ${GENDER_LABEL[side]}` };
    for (const p of sheet.players) {
      out.push({
        ...p,
        // Unique across squads (the same name can play in two).
        slug: `${squad.slug}--${p.slug}`,
        links: p.links.filter((l) => l.key === "facebook"),
        squad,
      });
    }
  }
  return out;
}
