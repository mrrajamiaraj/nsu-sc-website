import { CalendarRange } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapAlumniClassYearRow } from "@/lib/mappers";
import { AdminButton, EmptyState, PageHeader } from "@/components/admin/ui/Backstage";
import { AlumniForm } from "@/components/admin/alumni/AlumniForm";
import { createAlumni } from "../actions";

export default async function NewAlumniPage({ searchParams }: { searchParams: Promise<{ classYear?: string }> }) {
  const { classYear } = await searchParams;
  const supabase = await createClient();
  const { data: rows } = await supabase.from("alumni_class_years").select("id, label, sort_order").order("sort_order");
  const classYears = (rows ?? []).map(mapAlumniClassYearRow);
  const presetYear = classYears.find((year) => year.id === classYear);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Backstage / People / Alumni / New"
        title="New"
        outline="Alumnus"
        subline={presetYear ? `Joins the ${presetYear.label} panel.` : "Someone who served on a past panel."}
      />
      {classYears.length === 0 ? (
        <EmptyState
          icon={CalendarRange}
          sentence="No class years yet. Add the panel's years first, then the people on it."
          action={
            <AdminButton href="/admin/dashboard/alumni/class-years/new" icon={CalendarRange}>
              Add a class year
            </AdminButton>
          }
        />
      ) : (
        <AlumniForm classYears={classYears} defaultClassYearId={presetYear?.id} action={createAlumni} />
      )}
    </div>
  );
}
