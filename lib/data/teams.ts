import { cache } from "react";
import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { mapMemberRow, mapPlayerRow, mapTeamRow } from "@/lib/mappers";
import type { Member, Player, Team } from "@/lib/types";

const teamRows = cached(async () => (await publicClient().from("teams").select("*").order("name")).data ?? [], "teams-v1", [TAGS.teams]);
const playerRows = cached(async () => (await publicClient().from("players").select("*").order("sort_order")).data ?? [], "players-v1", [TAGS.teams]);
// Staff come from the members table, so a members save refreshes them too.
const staffRows = cached(
  async () => (await publicClient().from("team_staff").select("team_id, member:members(*)")).data ?? [],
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

// Team staff come from the members table: Executives are the team's managers,
// Sub-Executives its in-charges. Members RLS hides non-active panels publicly,
// so those rows come back with a null member and are dropped.
export async function getTeamStaff(teamId: string): Promise<{ managers: Member[]; inCharges: Member[] }> {
  return (await getAllTeamStaff()).get(teamId) ?? { managers: [], inCharges: [] };
}

// Every team's staff in one query, keyed by team id (same split as getTeamStaff).
export const getAllTeamStaff = cache(async (): Promise<Map<string, { managers: Member[]; inCharges: Member[] }>> => {
  const byTeam = new Map<string, { managers: Member[]; inCharges: Member[] }>();
  for (const row of await staffRows()) {
    const raw = row.member as unknown as Record<string, unknown> | null;
    if (!raw) continue;
    const member = mapMemberRow(raw);
    const entry = byTeam.get(row.team_id as string) ?? { managers: [], inCharges: [] };
    if (member.tier === "Executive") entry.managers.push(member);
    else if (member.tier === "Sub-Executive") entry.inCharges.push(member);
    byTeam.set(row.team_id as string, entry);
  }
  for (const entry of Array.from(byTeam.values())) {
    entry.managers.sort((a, b) => a.sortOrder - b.sortOrder);
    entry.inCharges.sort((a, b) => a.sortOrder - b.sortOrder);
  }
  return byTeam;
});
