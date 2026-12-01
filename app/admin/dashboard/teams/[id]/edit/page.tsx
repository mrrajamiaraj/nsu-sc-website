import { notFound } from "next/navigation";
import { ExternalLink, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapTeamRow, mapPlayerRow } from "@/lib/mappers";
import { AdminButton, Card, MetaLine, PageHeader, shortId } from "@/components/admin/ui/Backstage";
import { parsePosition } from "@/lib/team-sheet";
import { teamSlug } from "@/lib/squads";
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

  const squadSize = players.filter((p) => !parsePosition(p.position).staff).length;

  return (
    <div className="space-y-6">
      <div>
        <PageHeader
          eyebrow={`Backstage / Squads / Teams / ${team.name}`}
          title="Edit"
          outline={team.name}
          actions={
            <AdminButton href={`/teams/${teamSlug(team)}`} variant="secondary" size="sm" icon={ExternalLink}>
              View on site
            </AdminButton>
          }
        />
        <MetaLine className="mt-3" items={[`ID ${shortId(team.id)}`, `${squadSize} player${squadSize === 1 ? "" : "s"}`, `${officials.length} official${officials.length === 1 ? "" : "s"}`]} />
      </div>

      <TeamForm team={team} players={squadSize} action={updateTeam.bind(null, id)} />

      <Card number="03" label={`Officials · ${officials.length}`} title="Manager, coach and in-charges">
        <p className="-mt-2 mb-5 text-[14px] text-ink/65">Shown above the players on the team page. Drag to set the order.</p>
        {officialsMissing ? (
          <p className="rounded-[10px] border border-[#FBBF24]/40 p-4 text-[13px] text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]">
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
      </Card>

      <Card
        number="04"
        label={`Players · ${players.length}`}
        title="The squad"
        actions={
          <AdminButton href={`/admin/dashboard/teams/${id}/players/new`} size="sm" icon={Plus}>
            New player
          </AdminButton>
        }
      >
        <p className="-mt-2 mb-5 text-[14px] text-ink/65">Drag to set the order on the team sheet.</p>
        <PlayerList teamId={id} players={players} onReorder={reorderPlayers.bind(null, id)} onDelete={deletePlayer.bind(null, id)} />
      </Card>
      <RevisionHistory table="teams" id={id} />
    </div>
  );
}
