import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { mapSponsorRow } from "@/lib/mappers";
import { MetaLine, PageHeader, shortId } from "@/components/admin/ui/Backstage";
import { SponsorForm } from "@/components/admin/sponsors/SponsorForm";
import { updateSponsor } from "../../actions";
import { RevisionHistory } from "@/components/admin/control/RevisionHistory";

export default async function EditSponsorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: row } = await supabase.from("sponsors").select("*").eq("id", id).maybeSingle();
  if (!row) notFound();
  const sponsor = mapSponsorRow(row);

  return (
    <div className="space-y-6">
      <div>
        <PageHeader eyebrow={`Backstage / Partners / Sponsors / ${sponsor.name}`} title="Edit" outline={sponsor.name} />
        <MetaLine className="mt-3" items={[`ID ${shortId(sponsor.id)}`, sponsor.category === "Media" ? "Media partner" : "Corporate partner", `Position #${sponsor.sortOrder + 1}`]} />
      </div>
      <SponsorForm sponsor={sponsor} action={updateSponsor.bind(null, id)} />
      <RevisionHistory table="sponsors" id={id} />
    </div>
  );
}
