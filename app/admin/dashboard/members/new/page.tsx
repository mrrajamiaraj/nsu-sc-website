import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui/Backstage";
import { MemberForm } from "@/components/admin/members/MemberForm";
import { createMember } from "../actions";

export default async function NewMemberPage() {
  const supabase = await createClient();
  const { data: teams } = await supabase.from("teams").select("id, name").order("name");

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Backstage / People / Members / New" title="New" outline="Member" subline="Added to the active panel." />
      <MemberForm action={createMember} teams={teams ?? []} />
    </div>
  );
}
