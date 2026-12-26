import { cache } from "react";
import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { ask, read, readPublic } from "@/lib/data/read";
import { MEMBER_COLUMNS, PLAYER_COLUMNS } from "@/lib/data/public-columns";
import { mapMemberRow, mapPlayerRow, mapTeamRow } from "@/lib/mappers";
import type { OfficialRole, Player, Team, TeamOfficial } from "@/lib/types";

const teamRows = cached(() => read(() => publicClient().from("teams").select("*").order("name")), "teams-v1", [TAGS.teams]);
// No players' emails or phone numbers: they are never shown publicly.
const playerRows = cached(async () => readPublic((cols) => publicClient().from("players").select(cols).order("sort_order"), PLAYER_COLUMNS), "players-v1", [TAGS.teams]);
// Officials: the team_officials table (docs/proposals/team-officials.sql), each linked to a
// member or named for an outsider. Until that table exists, the older team_staff links (role
// from the member's tier). Members saves refresh them too, since names and photos live there.
const officialRows = cached(
  async () => {
    const run = (cols: string) => ask(() => publicClient().from("team_officials").select(`id, team_id, member_id, name, photo, role, sort_order, member:members(${cols})`).order("sort_order"));
    let { data, error } = await run(MEMBER_COLUMNS);
    // Album columns not added yet: the member's own fields, without contact details.
    if (error?.code === "42703") ({ data, error } = await run("id, panel_id, name, photo, designation, tier, facebook, linkedin, sort_order"));
    // A computed column list: the rows are plain records.
    return error ? null : ((data as unknown as Record<string, unknown>[] | null) ?? []);
  },
  "team-officials-v1",
  [TAGS.teams, TAGS.members],
);
const staffRows = cached(
  async () => {
    const run = (cols: string) => ask(() => publicClient().from("team_staff").select(`team_id, member:members(${cols})`));
    const first = await run(MEMBER_COLUMNS);
    const rows = first.error ? (await run("id, panel_id, name, photo, designation, tier, facebook, linkedin, sort_order")).data : first.data;
    return (rows as unknown as Record<string, unknown>[] | null) ?? [];
  },
  "team-staff-v1",
  [TAGS.teams, TAGS.members],
);

export const getTeams = cache(async (): Promise<Team[]> => (await teamRows()).map(mapTeamRow));

export const getTeamById = cache(async (teamId: string): Promise<Team | null> => {
  return (await getTeams()).find((team) => team.id === teamId) ?? null;
});

export async function getPlayersByTeam(teamId: string): Promise<Player[]> {
  return (await getPlayersGroupedByTeam()).get(teamId) ?? [];
}

// All players in one query, keyed by team id, each list in admin-defined order.
export const getPlayersGroupedByTeam = cache(async (): Promise<Map<string, Player[]>> => {
  const byTeam = new Map<string, Player[]>();
  for (const player of (await playerRows()).map(mapPlayerRow)) {
    byTeam.set(player.teamId, [...(byTeam.get(player.teamId) ?? []), player]);
  }
  return byTeam;
});

const ROLE_RANK: Record<OfficialRole, number> = { "Team Manager": 0, Coach: 1, "Team In-Charge": 2 };

/** A squad's officials: Team Manager, then Coach, then Team In-Charges, each in the admin's order. */
export async function getTeamOfficials(teamId: string): Promise<TeamOfficial[]> {
  return (await getAllTeamOfficials()).get(teamId) ?? [];
}

// Every team's officials in one query, keyed by team id. A linked member who isn't on the
// active panel comes back without a member record (members RLS) and is left out.
export const getAllTeamOfficials = cache(async (): Promise<Map<string, TeamOfficial[]>> => {
  const byTeam = new Map<string, TeamOfficial[]>();
  const add = (official: TeamOfficial) => byTeam.set(official.teamId, [...(byTeam.get(official.teamId) ?? []), official]);

  const rows = await officialRows();
  if (rows) {
    for (const row of rows) {
      const raw = row.member as unknown as Record<string, unknown> | null;
      const member = raw ? mapMemberRow(raw) : null;
      if (row.member_id && !member) continue;
      add({
        id: row.id as string,
        teamId: row.team_id as string,
        memberId: (row.member_id as string | null) ?? null,
        member,
        name: member?.name ?? (row.name as string),
        photo: member ? member.photo : ((row.photo as string | null) ?? null),
        role: row.role as OfficialRole,
        sortOrder: (row.sort_order as number) ?? 0,
      });
    }
  } else {
    // Before the officials table: Executives manage, Sub-Executives are in-charges.
    for (const row of await staffRows()) {
      const raw = row.member as unknown as Record<string, unknown> | null;
      if (!raw) continue;
      const member = mapMemberRow(raw);
      if (member.tier !== "Executive" && member.tier !== "Sub-Executive") continue;
      add({
        id: `${row.team_id}-${member.id}`,
        teamId: row.team_id as string,
        memberId: member.id,
        member,
        name: member.name,
        photo: member.photo,
        role: member.tier === "Executive" ? "Team Manager" : "Team In-Charge",
        sortOrder: member.sortOrder,
      });
    }
  }
  for (const list of Array.from(byTeam.values())) list.sort((a, b) => ROLE_RANK[a.role] - ROLE_RANK[b.role] || a.sortOrder - b.sortOrder);
  return byTeam;
});
