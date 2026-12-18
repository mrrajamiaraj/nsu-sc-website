import { countAthletes } from "@/lib/roster";
import { entryPath, sportKey, trophyEntries } from "@/lib/trophy";
import type { Achievement, Player, Team, TeamOfficial } from "@/lib/types";

// "Squad select": the Teams page organised by sport, each with a Men / Women squad, or one
// open (mixed) squad. Teams are stored one per side ("Football Male", "Football Female");
// a team named without a side ("Chess") is the sport's open squad. Everything here is built
// on the server from the teams, players, team staff and achievements on record.

export type Gender = "men" | "women" | "open";
export const GENDERS: Gender[] = ["men", "women", "open"];
export const GENDER_LABEL: Record<Gender, string> = { men: "Men", women: "Women", open: "Open" };

/** The sides a sport's switch offers: its open squad (and any side squads), else Men / Women. */
export const sidesOf = (group: Pick<SportGroup, "squads">): Gender[] => (group.squads.open ? GENDERS.filter((g) => group.squads[g]) : ["men", "women"]);

// The order of the team sheet (and the orbit on /teams). Sports not listed here follow, alphabetically.
const SPORT_ORDER = ["football", "cricket", "volleyball", "basketball", "handball", "badminton", "table-tennis", "chess", "carrom"];

// Players a squad needs before it stops showing "Looking for players". Only sports listed
// here can show the thin-squad state. Table tennis: a team event is 3 singles players plus reserves.
const ROSTER_TARGET: Record<string, number> = { "table-tennis": 5 };

const SIDE = /\s+(Male|Female)$/i;
const STAFF = /coach|manager/i;

export interface SquadFace {
  id: string;
  name: string;
  photo: string | null;
  position: string;
}

export interface SquadStaff {
  role: string; // "Head coach", "Team manager", "Team in-charge"
  names: string[];
}

export interface Squad {
  slug: string; // "football-men"
  teamId: string;
  teamName: string; // "Football Male", the value the contact form uses
  sport: string;
  sportSlug: string;
  gender: Gender;
  athletes: number;
  photo: string | null;
  captain: { name: string; photo: string | null } | null;
  staff: SquadStaff | null;
  lastResult: { title: string; href: string } | null;
  faces: SquadFace[]; // every athlete, photos first
  /** Open places while the squad is below its target size (thin squads only). */
  spotsOpen: number | null;
}

export interface SportGroup {
  slug: string;
  name: string;
  number: string; // "01"
  total: number;
  squads: Partial<Record<Gender, Squad>>;
}

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** "Football Male" -> Football, men; "Chess" (no side) -> Chess, open. */
export function teamSport(team: Pick<Team, "name">): { sport: string; gender: Gender } {
  const side = team.name.match(SIDE)?.[1]?.toLowerCase();
  return {
    sport: team.name.replace(SIDE, "").trim(),
    gender: side === "male" ? "men" : side === "female" ? "women" : "open",
  };
}

/** Public URL slug for a team: "Football Male" -> "football-men"; an open squad is just the sport: "chess". */
export function teamSlug(team: Pick<Team, "name">): string {
  const { sport, gender } = teamSport(team);
  return gender === "open" ? slugify(sport) : `${slugify(sport)}-${gender}`;
}


// Strip the jersey number for tooltips: "Libero (L) · #19" -> "Libero (L)".
const cleanPosition = (position: string) => position.replace(/\s*·\s*#.*$/, "").trim();

function captainOf(players: Player[]) {
  const captain = players.find((p) => /\bcaptain\b/i.test(p.position) && !/vice/i.test(p.position));
  return captain ? { name: captain.name, photo: captain.photo } : null;
}

// Prefer a coach, then a manager (staff Executives or a "Manager" on the roster), then the
// panel's in-charges for the squad.
function staffOf(players: Player[], officials: TeamOfficial[] = []): SquadStaff | null {
  const named = (role: string, fromRoster: RegExp) => Array.from(new Set([...officials.filter((o) => o.role === role).map((o) => o.name), ...players.filter((p) => fromRoster.test(p.position)).map((p) => p.name)]));
  const coaches = named("Coach", /coach/i);
  if (coaches.length) return { role: "Head coach", names: coaches };
  const managers = named("Team Manager", /manager/i);
  if (managers.length) return { role: "Team manager", names: managers };
  const inCharges = officials.filter((o) => o.role === "Team In-Charge").map((o) => o.name);
  if (inCharges.length) return { role: inCharges.length > 1 ? "Team in-charges" : "Team in-charge", names: inCharges };
  return null;
}

export interface SquadHonour {
  id: string;
  type: "title" | "podium";
  /** The competition's sport ("Futsal"), shown with the result: it may be a related sport. */
  sport: string;
  title: string;
  year: number | null;
  href: string;
}

// This squad's titles and podiums, newest first: linked to the team, or filed under its
// sport. Records filed under a sport without a side ("Cricket") are historic men's squads,
// unless the sport has an open squad, which takes every record of its sport.
// The sport a result was won in: the competition's name says it when it differs from the squad's
// own ("BSL Inter-University Futsal Tournament" for the football squad); else the record's sport.
const NAMED_SPORTS = ["Futsal", "Table Tennis", "Football", "Cricket", "Volleyball", "Basketball", "Handball", "Badminton", "Chess", "Carrom"];
function honourSport(title: string, sport: string) {
  const words = ` ${title.toLowerCase().replace(/[^a-z]+/g, " ")} `;
  return NAMED_SPORTS.find((name) => words.includes(` ${name.toLowerCase()} `)) ?? sport.replace(/\s*\(.*\)$/, "").trim();
}

export function squadHonours(team: Team, achievements: Achievement[]): SquadHonour[] {
  const { sport, gender } = teamSport(team);
  const byId = new Map(achievements.map((a) => [a.id, a]));
  return trophyEntries(achievements)
    .filter((entry) => {
      if (entry.type !== "title" && entry.type !== "podium") return false;
      if (byId.get(entry.id)?.teamId === team.id) return true;
      if (sportKey(entry.sport) !== sport.toLowerCase()) return false;
      if (gender === "open") return true;
      const side = /\(female\)/i.test(entry.sport) ? "women" : "men";
      return side === gender;
    })
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
    .map((entry) => ({ id: entry.id, type: entry.type as "title" | "podium", sport: honourSport(entry.title, entry.sport), title: entry.title, year: entry.year, href: entryPath(entry) }));
}

export function buildSquads(
  teams: Team[],
  playersByTeam: Map<string, Player[]>,
  staffByTeam: Map<string, TeamOfficial[]>,
  achievements: Achievement[],
): SportGroup[] {
  const groups = new Map<string, SportGroup>();

  for (const team of teams) {
    const { sport, gender } = teamSport(team);
    const sportSlug = slugify(sport);
    const players = playersByTeam.get(team.id) ?? [];
    const athletes = players.filter((p) => !STAFF.test(p.position));
    const count = countAthletes(players);
    const target = ROSTER_TARGET[sportSlug];
    const side = gender;

    const squad: Squad = {
      slug: teamSlug(team),
      teamId: team.id,
      teamName: team.name,
      sport,
      sportSlug,
      gender: side,
      athletes: count,
      photo: team.bannerImage,
      captain: captainOf(players),
      staff: staffOf(players, staffByTeam.get(team.id)),
      lastResult: squadHonours(team, achievements)[0] ?? null,
      faces: [...athletes]
        .sort((a, b) => Number(Boolean(b.photo)) - Number(Boolean(a.photo)))
        .map((p) => ({ id: p.id, name: p.name, photo: p.photo, position: cleanPosition(p.position) })),
      spotsOpen: target && count > 0 && count < target ? target - count : null,
    };

    const group = groups.get(sportSlug) ?? { slug: sportSlug, name: sport, number: "", total: 0, squads: {} };
    group.squads[side] = squad;
    group.total += count;
    groups.set(sportSlug, group);
  }

  const rank = (slug: string) => {
    const i = SPORT_ORDER.indexOf(slug);
    return i === -1 ? SPORT_ORDER.length : i;
  };
  return Array.from(groups.values())
    .sort((a, b) => rank(a.slug) - rank(b.slug) || a.name.localeCompare(b.name))
    .map((group, i) => ({ ...group, number: String(i + 1).padStart(2, "0") }));
}

/** The selection a URL asks for (?sport=football&g=men), falling back to the sport's first
 * squad (so an old ?sport=chess&g=men opens the open chess squad), then the first sport. */
export function resolveSelection(groups: SportGroup[], sport?: string, g?: string): { sport: string; gender: Gender } {
  const group = groups.find((x) => x.slug === sport) ?? groups[0];
  if (!group) return { sport: "", gender: "men" };
  return { sport: group.slug, gender: firstSide(group, GENDERS.find((x) => x === g)) };
}

/** The side to show for a sport: the one asked for when it has a squad, else its first squad. */
export function firstSide(group: Pick<SportGroup, "squads">, wanted?: Gender): Gender {
  return wanted && group.squads[wanted] ? wanted : (GENDERS.find((x) => group.squads[x]) ?? "men");
}

export function titleCount(achievements: Achievement[]): number {
  return trophyEntries(achievements).filter((entry) => entry.type === "title").length;
}
