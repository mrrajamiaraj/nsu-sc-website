import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapAlumniClassYearRow, mapAlumniRow } from "@/lib/mappers";
import { withContacts } from "@/lib/contacts";
import { getCutoutFrames, getHeadFrames } from "@/lib/data/cutouts";
import { alumniName } from "@/lib/alumni-relay";
import { AdminButton, MetaLine, PageHeader, shortId } from "@/components/admin/ui/Backstage";
import { AlumniForm } from "@/components/admin/alumni/AlumniForm";
import { updateAlumni } from "../../actions";
import { RevisionHistory } from "@/components/admin/control/RevisionHistory";

export default async function EditAlumniPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: row }, { data: classYearRows }] = await Promise.all([
    supabase.from("alumni").select("*, alumni_class_years(label)").eq("id", id).maybeSingle(),
    supabase.from("alumni_class_years").select("id, label, sort_order").order("sort_order"),
  ]);
  if (!row) notFound();
  const [withContact] = await withContacts(supabase, "alumni", [row]);
  const alumnus = mapAlumniRow(withContact);
  const classYears = (classYearRows ?? []).map(mapAlumniClassYearRow);
  // The same frames the Alumni page uses, so the live card crops the photo the same way.
  const photos = alumnus.photo ? [alumnus.photo] : [];
  const [frames, heads] = await Promise.all([getCutoutFrames(photos), getHeadFrames(photos)]);

  return (
    <div className="space-y-6">
      <div>
        <PageHeader
          eyebrow={`Backstage / People / Alumni / ${alumnus.classYear || "No panel"}`}
          title="Edit"
          outline={alumniName(alumnus.name)}
          actions={
            <AdminButton href="/alumni" variant="secondary" size="sm" icon={ExternalLink}>
              View alumni
            </AdminButton>
          }
        />
        <MetaLine className="mt-3" items={[`ID ${shortId(alumnus.id)}`, alumnus.tier, alumnus.classYear && `Panel ${alumnus.classYear}`]} />
      </div>
      <AlumniForm
        alumnus={alumnus}
        classYears={classYears}
        action={updateAlumni.bind(null, id)}
        frame={alumnus.photo ? (frames[alumnus.photo] ?? null) : null}
        head={alumnus.photo ? (heads[alumnus.photo] ?? null) : null}
      />
      <RevisionHistory table="alumni" id={id} />
    </div>
  );
}
