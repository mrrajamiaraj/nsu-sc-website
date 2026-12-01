import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { mapMemberRow } from "@/lib/mappers";
import { withContacts } from "@/lib/contacts";
import { GlassCard } from "@/components/ui/GlassCard";
import { MemberForm } from "@/components/admin/members/MemberForm";
import { updateMember } from "../../actions";
import { RevisionHistory } from "@/components/admin/control/RevisionHistory";

export default async function EditMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: row } = await supabase.from("members").select("*").eq("id", id).maybeSingle();
  if (!row) notFound();
  const [withContact] = await withContacts(supabase, "member", [row]);
  const member = mapMemberRow(withContact);

  const [{ data: teams }, { data: staffRows }, officials] = await Promise.all([
    supabase.from("teams").select("id, name").order("name"),
    supabase.from("team_staff").select("team_id").eq("member_id", id),
    // The officials table, once it exists, is the record (see docs/proposals/team-officials.sql).
    supabase.from("team_officials").select("team_id").eq("member_id", id),
  ]);
  const teamRows = officials.error ? staffRows : officials.data;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-hi">Edit Member</h1>
      <GlassCard className="mt-6">
        <MemberForm
          member={member}
          action={updateMember.bind(null, id)}
          teams={teams ?? []}
          staffTeamIds={(teamRows ?? []).map((staff) => staff.team_id as string)}
        />
      </GlassCard>
      <RevisionHistory table="members" id={id} />
    </div>
  );
}
