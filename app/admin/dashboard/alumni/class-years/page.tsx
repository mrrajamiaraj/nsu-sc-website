import { CalendarRange, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapAlumniClassYearRow } from "@/lib/mappers";
import { relayTerm } from "@/lib/alumni-relay";
import { AdminButton, EmptyState, PageHeader, StatStrip } from "@/components/admin/ui/Backstage";
import { IfCan } from "@/components/admin/access/IfCan";
import { ClassYearList } from "@/components/admin/alumni/ClassYearList";
import { deleteClassYear, reorderClassYears } from "../actions";

// Class years: one per past panel. The Alumni page orders panels by their years on its own, so
// the drag order here only sets the order of the class year menu in the alumni editor.
export default async function ClassYearsPage() {
  const supabase = await createClient();
  const [{ data: rows }, { data: alumniRows }] = await Promise.all([
    supabase.from("alumni_class_years").select("id, label, sort_order").order("sort_order"),
    supabase.from("alumni").select("class_year_id"),
  ]);
  const classYears = (rows ?? []).map(mapAlumniClassYearRow);
  const counts: Record<string, number> = {};
  for (const a of alumniRows ?? []) {
    const id = a.class_year_id as string;
    counts[id] = (counts[id] ?? 0) + 1;
  }

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          eyebrow="Backstage / People / Alumni / Class years"
          title="Class"
          outline="Years"
          subline="One per past panel. The Alumni page puts them in order by year, newest first; dragging here only orders the menu in the alumni editor."
          actions={
            <>
              <AdminButton href="/admin/dashboard/alumni" variant="secondary">
                Alumni
              </AdminButton>
              <IfCan>
                <AdminButton href="/admin/dashboard/alumni/class-years/new" icon={Plus}>
                  New class year
                </AdminButton>
              </IfCan>
            </>
          }
        />
        {classYears.length > 0 && (
          <StatStrip
            stats={[
              { label: "Class years", value: classYears.length },
              { label: "Not a term", value: classYears.filter((y) => !relayTerm(y.label)).length, tone: "warn" },
              { label: "Empty", value: classYears.filter((y) => !counts[y.id]).length, tone: "warn" },
            ]}
          />
        )}
      </div>

      {classYears.length === 0 ? (
        <EmptyState icon={CalendarRange} sentence="No class years yet. Add a past panel's years to start." />
      ) : (
        <div className="max-w-3xl">
          <ClassYearList classYears={classYears} counts={counts} onReorder={reorderClassYears} onDelete={deleteClassYear} />
        </div>
      )}
    </div>
  );
}
