import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { mapAlumniClassYearRow } from "@/lib/mappers";
import { MetaLine, PageHeader, shortId } from "@/components/admin/ui/Backstage";
import { ClassYearForm } from "@/components/admin/alumni/ClassYearForm";
import { updateClassYear } from "../../../actions";

export default async function EditClassYearPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: row } = await supabase.from("alumni_class_years").select("*").eq("id", id).maybeSingle();
  if (!row) notFound();
  const classYear = mapAlumniClassYearRow(row);

  return (
    <div className="space-y-6">
      <div>
        <PageHeader eyebrow="Backstage / People / Alumni / Class years" title="Rename" outline={classYear.label || "Class year"} />
        <MetaLine className="mt-3" items={[`ID ${shortId(classYear.id)}`]} />
      </div>
      <ClassYearForm classYear={classYear} action={updateClassYear.bind(null, id)} />
    </div>
  );
}
