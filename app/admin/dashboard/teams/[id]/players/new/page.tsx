import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui/Backstage";
import { PlayerForm } from "@/components/admin/teams/PlayerForm";
import { createPlayer } from "../../../actions";

export default async function NewPlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: team } = await supabase.from("teams").select("name").eq("id", id).maybeSingle();
  if (!team) notFound();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={`Backstage / Squads / ${team.name} / New player`} title="New" outline="Player" />
      <PlayerForm teamId={id} action={createPlayer.bind(null, id)} />
    </div>
  );
}
