import { CalendarRange, Pencil, Plus, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapAlumniClassYearRow, mapAlumniRow } from "@/lib/mappers";
import { relayTerm } from "@/lib/alumni-relay";
import { AdminButton, Card, EmptyState, PageHeader, StatStrip, StatusChip } from "@/components/admin/ui/Backstage";
import { IfCan } from "@/components/admin/access/IfCan";
import { AlumniTierGroup } from "@/components/admin/alumni/AlumniTierGroup";
import { deleteAlumni, reorderAlumni } from "./actions";
import type { AlumniProfile } from "@/lib/types";

const TIERS: AlumniProfile["tier"][] = ["Executive", "Sub-Executive"];

// "The relay": past panels, newest first (the order the Alumni page uses), each with its
// executives and sub-executives. Drag within a committee to set the order on the page.
export default async function AdminAlumniPage() {
  const supabase = await createClient();
  const [{ data: yearRows }, { data: alumniRows }] = await Promise.all([
    supabase.from("alumni_class_years").select("id, label, sort_order").order("sort_order"),
    supabase.from("alumni").select("id, name, photo, class_year_id, tier, team, current_role_title, sort_order, alumni_class_years(label)").order("sort_order"),
  ]);
  const alumni = (alumniRows ?? []).map(mapAlumniRow);
  const groups = (yearRows ?? [])
    .map(mapAlumniClassYearRow)
    .map((year) => ({ year, term: relayTerm(year.label), alumni: alumni.filter((a) => a.classYearId === year.id) }))
    // Newest term first, as on the site; labels that don't read as a term go last.
    .sort((a, b) => (b.term?.start ?? -1) - (a.term?.start ?? -1));
  const onSite = groups.filter((g) => g.term && g.alumni.length > 0);

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          eyebrow="Backstage / People / Alumni"
          title="The"
          outline="Relay"
          subline="Every past panel, newest first, as on the Alumni page. Drag within a committee to set the order; executives are lined up by their role."
          actions={
            <>
              <AdminButton href="/admin/dashboard/alumni/class-years" variant="secondary" icon={CalendarRange}>
                Class years
              </AdminButton>
              {groups.length > 0 && (
                <IfCan>
                  <AdminButton href="/admin/dashboard/alumni/new" icon={Plus}>
                    New alumnus
                  </AdminButton>
                </IfCan>
              )}
            </>
          }
        />
        {groups.length > 0 && (
          <StatStrip
            stats={[
              { label: "Alumni", value: alumni.length },
              { label: "Panels on the page", value: onSite.length },
              { label: "No “Now” line", value: alumni.filter((a) => !a.currentRole?.trim()).length, tone: "warn" },
              { label: "No photo", value: alumni.filter((a) => !a.photo).length, tone: "warn" },
            ]}
          />
        )}
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={CalendarRange}
          sentence="No class years yet. Add a past panel's years, then the people on it."
          action={
            <IfCan>
              <AdminButton href="/admin/dashboard/alumni/class-years/new" icon={CalendarRange}>
                Add a class year
              </AdminButton>
            </IfCan>
          }
        />
      ) : (
        <>
          <nav className="flex flex-wrap gap-2" aria-label="Jump to a panel">
            {groups.map(({ year, alumni: people }) => (
              <a
                key={year.id}
                href={`#year-${year.id}`}
                className="rounded-[10px] border border-hi/15 px-3 py-1.5 font-mono text-[12px] text-ink/75 transition hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {year.label || "(no label)"} <span className="text-ink/45">· {people.length}</span>
              </a>
            ))}
          </nav>

          <div className="space-y-6">
            {groups.map(({ year, term, alumni: people }) => (
              <div key={year.id} id={`year-${year.id}`} className="scroll-mt-24">
                <Card
                  label={`${people.length} ${people.length === 1 ? "person" : "people"}`}
                  title={`Panel ${term?.label ?? (year.label || "(no label)")}`}
                  actions={
                    <>
                      {!term ? (
                        <StatusChip status="warning">Not shown</StatusChip>
                      ) : people.length === 0 ? (
                        <StatusChip status="draft">Empty</StatusChip>
                      ) : (
                        <StatusChip status="live">On the page</StatusChip>
                      )}
                      <AdminButton href={`/admin/dashboard/alumni/class-years/${year.id}/edit`} variant="ghost" size="sm" icon={Pencil}>
                        Rename
                      </AdminButton>
                      <AdminButton href={`/admin/dashboard/alumni/new?classYear=${year.id}`} variant="secondary" size="sm" icon={Plus}>
                        Add
                      </AdminButton>
                    </>
                  }
                >
                  {!term && (
                    <p className="mb-4 text-[13px] text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]">
                      The Alumni page skips this panel: rename it to a term like 2022-2025.
                    </p>
                  )}
                  {people.length === 0 ? (
                    <EmptyState icon={Users} sentence="No one on this panel yet." />
                  ) : (
                    <div className="grid gap-6 xl:grid-cols-2">
                      {TIERS.map((tier) => {
                        const inTier = people.filter((a) => a.tier === tier);
                        return inTier.length === 0 ? null : (
                          <AlumniTierGroup key={tier} tier={tier} alumni={inTier} onReorder={reorderAlumni.bind(null, year.id, tier)} onDelete={deleteAlumni} />
                        );
                      })}
                    </div>
                  )}
                </Card>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
