import { notFound } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapTeamRow, mapPlayerRow } from "@/lib/mappers";
import { GlassCard } from "@/components/ui/GlassCard";
import { TeamForm } from "@/components/admin/teams/TeamForm";
import { PlayerList } from "@/components/admin/teams/PlayerList";
import { OfficialsEditor, type EditorOfficial } from "@/components/admin/teams/OfficialsEditor";
import { updateTeam, deletePlayer, reorderPlayers } from "../../actions";
import { addOfficial, removeOfficial, reorderOfficials, setOfficialRole } from "../../officials-actions";
import type { OfficialRole } from "@/lib/types";
import { RevisionHistory } from "@/components/admin/control/RevisionHistory";

export default async function EditTeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: teamRow } = await supabase.from("teams").select("*").eq("id", id).maybeSingle();
  if (!teamRow) notFound();
  const team = mapTeamRow(teamRow);

  const { data: playerRows } = await supabase.from("players").select("*").eq("team_id", id).order("sort_order");
  const players = (playerRows ?? []).map(mapPlayerRow);

  // Officials (team_officials) and this year's members to pick from.
  const [{ data: officialRows, error: officialsMissing }, { data: panel }] = await Promise.all([
    supabase.from("team_officials").select("id, member_id, name, photo, role, member:members(name, photo, designation)").eq("team_id", id).order("sort_order"),
    supabase.from("panels").select("id").eq("is_active", true).maybeSingle(),
  ]);
  const { data: memberRows } = panel ? await supabase.from("members").select("id, name, photo, designation").eq("panel_id", panel.id).order("sort_order") : { data: [] };
  const officials: EditorOfficial[] = (officialRows ?? []).map((row) => {
    const member = row.member as unknown as { name: string; photo: string | null; designation: string | null } | null;
    return {
      // A member's row is keyed by its own id; "member" marks it as linked.
      id: row.id as string,
      memberId: (row.member_id as string | null) ?? null,
      name: member?.name ?? (row.name as string) ?? "Unknown",
      photo: member ? member.photo : ((row.photo as string | null) ?? null),
      role: row.role as OfficialRole,
      member: Boolean(row.member_id),
      detail: member ? (member.designation ?? "Club member") : null,
    };
  });

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-hi">Edit Team</h1>
        <GlassCard className="mt-6">
          <TeamForm team={team} action={updateTeam.bind(null, id)} />
        </GlassCard>
      </div>

      <div>
        <h2 className="text-xl font-bold text-hi">Officials</h2>
        <p className="mt-1 text-sm text-ink/60">Team Manager, Coach and Team In-Charges, shown above the players on the team page. Drag to set the order.</p>
        <div className="mt-4">
          {officialsMissing ? (
            <p className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-4 text-sm text-amber-200">
              Officials are managed here once docs/proposals/RUN-ALL.sql has been run in Supabase. Until then, tick &ldquo;Team Manager of&rdquo; / &ldquo;Team In-charge of&rdquo; on each member in Admin &gt; Members.
            </p>
          ) : (
            <OfficialsEditor
              officials={officials}
              members={(memberRows ?? []).map((m) => ({ id: m.id as string, name: m.name as string, photo: (m.photo as string | null) ?? null, designation: (m.designation as string | null) ?? null }))}
              onAdd={addOfficial.bind(null, id)}
              onRole={setOfficialRole.bind(null, id)}
              onReorder={reorderOfficials.bind(null, id)}
              onRemove={removeOfficial.bind(null, id)}
            />
          )}
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-hi">Players</h2>
          <Link
            href={`/admin/dashboard/teams/${id}/players/new`}
            className="flex items-center gap-2 rounded-full border border-hi/15 bg-hi/5 px-4 py-2 text-sm text-ink/75 hover:bg-hi/10"
          >
            <Plus className="h-4 w-4" />
            Add Player
          </Link>
        </div>
        <div className="mt-4">
          <PlayerList
            teamId={id}
            players={players}
            onReorder={reorderPlayers.bind(null, id)}
            onDelete={deletePlayer.bind(null, id)}
          />
        </div>
      </div>
      <RevisionHistory table="teams" id={id} />
    </div>
  );
}
