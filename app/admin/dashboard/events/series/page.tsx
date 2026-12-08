import Link from "next/link";
import { Layers, Pencil, Plus } from "lucide-react";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AdminButton, EmptyState, MetaLine, PageHeader, StatStrip, StatusChip, editFrame, shortId } from "@/components/admin/ui/Backstage";
import { IfCan } from "@/components/admin/access/IfCan";
import { getAllEvents, getAllSeries } from "@/lib/data/events";
import { cn } from "@/lib/utils";
import { deleteSeries } from "./actions";

// "The series board": each recurring event as its stencil code, with how many seasons it has.
export default async function AdminSeriesPage() {
  const [series, events] = await Promise.all([getAllSeries(), getAllEvents()]);
  const seasonsOf = (id: string) => events.filter((event) => event.seriesId === id);
  const loose = events.filter((e) => !e.seriesId).length;

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          eyebrow="Backstage / Matchday / Series"
          title="The"
          outline="Series board"
          subline="A series groups the seasons of an event that comes back every year. Assign seasons from each event's edit page."
          actions={
            <>
              <AdminButton href="/admin/dashboard/events" variant="secondary">
                All events
              </AdminButton>
              <IfCan creates="series">
                <AdminButton href="/admin/dashboard/events/series/new" icon={Plus}>
                  New series
                </AdminButton>
              </IfCan>
            </>
          }
        />
        <StatStrip
          stats={[
            { label: "Series", value: series.length },
            { label: "Seasons in a series", value: events.length - loose },
            { label: "One-off events", value: loose },
            { label: "Empty series", value: series.filter((s) => seasonsOf(s.id).length === 0).length, tone: "warn" },
          ]}
        />
      </div>

      {series.length === 0 ? (
        <EmptyState
          icon={Layers}
          sentence="No series yet. Add one to group the seasons of a yearly event."
          action={
            <IfCan creates="series">
              <AdminButton href="/admin/dashboard/events/series/new" icon={Plus}>
                New series
              </AdminButton>
            </IfCan>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {series.map((s) => {
            const seasons = seasonsOf(s.id);
            const years = seasons.map((e) => e.date?.slice(0, 4)).filter(Boolean).sort() as string[];
            return (
              <li key={s.id} className={cn("group flex flex-col rounded-[14px] border border-hi/[0.08] bg-surface p-5 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)]", editFrame)}>
                <div className="flex items-start justify-between gap-3">
                  <p aria-hidden className="events-stencil font-display text-[44px] font-extrabold uppercase leading-[0.86] text-ink/90">
                    {s.abbreviation}
                  </p>
                  {seasons.length === 0 && <StatusChip status="warning">No seasons</StatusChip>}
                </div>
                <Link href={`/admin/dashboard/events/series/${s.id}/edit`} className="mt-3 font-display text-[19px] font-extrabold uppercase leading-tight text-accent hover:underline hover:underline-offset-4">
                  {s.name}
                </Link>
                <MetaLine
                  className="mt-2"
                  items={[
                    `ID ${shortId(s.id)}`,
                    s.sport,
                    `${seasons.length} season${seasons.length === 1 ? "" : "s"}`,
                    years.length > 0 && (years[0] === years[years.length - 1] ? years[0] : `${years[0]}–${years[years.length - 1]}`),
                  ]}
                />
                <div className="mt-auto flex items-center gap-2 pt-5">
                  <Link
                    href={`/admin/dashboard/events/series/${s.id}/edit`}
                    aria-label={`Edit ${s.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <ConfirmDeleteButton action={deleteSeries.bind(null, s.id)} itemLabel={`${s.name} (its seasons are kept)`} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
