import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { mapPlayerRow } from "@/lib/mappers";
import { withContacts } from "@/lib/contacts";
import { MetaLine, PageHeader, shortId } from "@/components/admin/ui/Backstage";
import { PlayerForm } from "@/components/admin/teams/PlayerForm";
import { updatePlayer } from "../../../../actions";
import { RevisionHistory } from "@/components/admin/control/RevisionHistory";

export default async function EditPlayerPage({
  params,
}: {
  params: Promise<{ id: string; playerId: string }>;
}) {
  const { id, playerId } = await params;
  const supabase = await createClient();
  const [{ data: row }, { data: team }] = await Promise.all([
    supabase.from("players").select("*").eq("id", playerId).maybeSingle(),
    supabase.from("teams").select("name").eq("id", id).maybeSingle(),
  ]);
  if (!row) notFound();
  const [withContact] = await withContacts(supabase, "player", [row]);
  const player = mapPlayerRow(withContact);

  return (
    <div className="space-y-6">
      <div>
        <PageHeader eyebrow={`Backstage / Squads / ${team?.name ?? "Team"} / Players`} title="Edit" outline={player.name} />
        <MetaLine className="mt-3" items={[`ID ${shortId(player.id)}`, team?.name]} />
      </div>
      <PlayerForm player={player} teamId={id} action={updatePlayer.bind(null, id, playerId)} />
      <RevisionHistory table="players" id={playerId} />
    </div>
  );
}
