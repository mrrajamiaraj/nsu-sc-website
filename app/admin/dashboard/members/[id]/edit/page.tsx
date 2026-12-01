import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { mapMemberRow } from "@/lib/mappers";
import { withContacts } from "@/lib/contacts";
import { ExternalLink } from "lucide-react";
import { AdminButton, MetaLine, PageHeader, shortId } from "@/components/admin/ui/Backstage";
import { getCutoutFrames, getHeadFrames } from "@/lib/data/cutouts";
import { normaliseMemberName } from "@/lib/members-sheet";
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
  // The same frames the Members page uses, so the live card crops the photo the same way.
  const photos = member.photo ? [member.photo] : [];
  const [frames, heads] = await Promise.all([getCutoutFrames(photos), getHeadFrames(photos)]);
  const name = normaliseMemberName(member.name);

  return (
    <div className="space-y-6">
      <div>
        <PageHeader
          eyebrow={`Backstage / People / Members / ${member.tier}`}
          title="Edit"
          outline={name}
          actions={
            <AdminButton href="/members" variant="secondary" size="sm" icon={ExternalLink}>
              View album
            </AdminButton>
          }
        />
        <MetaLine className="mt-3" items={[`ID ${shortId(member.id)}`, member.tier, member.designation]} />
      </div>
      <MemberForm
        member={member}
        action={updateMember.bind(null, id)}
        teams={teams ?? []}
        staffTeamIds={(teamRows ?? []).map((staff) => staff.team_id as string)}
        frame={member.photo ? (frames[member.photo] ?? null) : null}
        head={member.photo ? (heads[member.photo] ?? null) : null}
      />
      <RevisionHistory table="members" id={id} />
    </div>
  );
}
