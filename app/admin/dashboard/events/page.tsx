import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Layers, Pencil, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapEventRow } from "@/lib/mappers";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AdminButton, Card, EmptyState, MetaLine, PageHeader, StatStrip, StatusChip, editFrame, shortId, type Status } from "@/components/admin/ui/Backstage";
import { IfCan } from "@/components/admin/access/IfCan";
import { SportIcon } from "@/components/home/SportIcon";
import { dateRange, hubEvents, sportIcon, sportLabel, type HubEvent, type HubStatus } from "@/lib/events-hub";
import { cn } from "@/lib/utils";
import { deleteEvent } from "./actions";

// Finished events carry no mark; only what's still to come is called out.
const MARK: Partial<Record<HubStatus, { status: Status; label: string }>> = {
  live: { status: "live", label: "Live now" },
  "registration-open": { status: "scheduled", label: "Registration open" },
  upcoming: { status: "scheduled", label: "Upcoming" },
};

const needsLook = (e: HubEvent) => e.dataNotes.length > 0 || !e.poster;

function EventRow({ e, seasonLabel }: { e: HubEvent; seasonLabel: string | null }) {
  const mark = MARK[e.status];
  const editHref = `/admin/dashboard/events/${e.id}/edit`;
  return (
    <li className={cn("group border-b border-hi/[0.06] last:border-b-0", editFrame)}>
      <div className="flex items-center gap-4 py-3.5">
        <span className="relative block h-[72px] w-[58px] shrink-0 overflow-hidden rounded-[6px] bg-surface-2">
          {e.poster ? (
            <Image src={e.poster} alt="" fill sizes="58px" className="object-cover" />
          ) : (
            <SportIcon aria-hidden sport={sportIcon(e.sport)} strokeWidth={1.3} className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-ink/30" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display text-[14px] font-extrabold uppercase tracking-[0.04em] text-accent">{e.code}</span>
            {mark && <StatusChip status={mark.status}>{mark.label}</StatusChip>}
            {e.dataNotes.length > 0 && (
              <StatusChip status="warning" className="cursor-help">
                <span title={e.dataNotes.join("\n")}>{e.dataNotes.length === 1 ? "1 thing to check" : `${e.dataNotes.length} things to check`}</span>
              </StatusChip>
            )}
            {!e.poster && <StatusChip status="warning">No banner</StatusChip>}
          </div>
          <Link href={editHref} className="mt-1 line-clamp-2 text-[16px] font-semibold leading-snug text-hi hover:text-accent">
            {e.name}
          </Link>
          <MetaLine
            className="mt-1 line-clamp-2"
            items={[dateRange(e) ?? "No date", sportLabel(e.sport), seasonLabel, e.champions[0] && `Won by ${e.champions[0].names}`, `ID ${shortId(e.id)}`]}
          />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={editHref}
            aria-label={`Edit ${e.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Pencil className="h-4 w-4" />
          </Link>
          <ConfirmDeleteButton action={deleteEvent.bind(null, e.id)} itemLabel={e.name} />
        </div>
      </div>
    </li>
  );
}

// "The fixture list": every event the club has run, by year, with the status and data checks the
// public events hub works out from the dates.
export default async function AdminEventsPage() {
  const supabase = await createClient();
  const [{ data: rows }, { count: seriesCount }] = await Promise.all([
    supabase.from("events").select("*").order("date", { ascending: false, nullsFirst: false }),
    supabase.from("event_series").select("id", { count: "exact", head: true }),
  ]);
  const events = (rows ?? []).map(mapEventRow);
  const byId = new Map(events.map((e) => [e.id, e]));
  // Only stored events (the hub also adds archive-only seasons that have no row to edit).
  const hub = hubEvents(events).filter((e) => byId.has(e.id));

  const years = new Map<string, HubEvent[]>();
  for (const e of hub) {
    const key = e.year ? String(e.year) : "Undated";
    years.set(key, [...(years.get(key) ?? []), e]);
  }
  const groups = Array.from(years.entries()).sort(([a], [b]) => (a === "Undated" ? 1 : b === "Undated" ? -1 : Number(b) - Number(a)));

  const seasonLabel = (e: HubEvent) => {
    const season = byId.get(e.id)?.seasonNumber;
    return e.series.code ? `${e.series.code}${season ? ` season ${season}` : ""}` : null;
  };

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          eyebrow="Backstage / Matchday / Events"
          title="The"
          outline="Fixture list"
          subline="Every event the club has run, newest first. Status comes from the dates, the same way the public events page works it out."
          actions={
            <>
              <AdminButton href="/admin/dashboard/events/series" variant="secondary" icon={Layers}>
                Series{seriesCount ? ` (${seriesCount})` : ""}
              </AdminButton>
              <IfCan section="events">
                <AdminButton href="/admin/dashboard/events/new" icon={Plus}>
                  New event
                </AdminButton>
              </IfCan>
            </>
          }
        />
        <StatStrip
          stats={[
            { label: "Events", value: hub.length },
            { label: "Coming up", value: hub.filter((e) => e.status !== "finished").length },
            { label: "With results", value: hub.filter((e) => e.champions.length > 0).length },
            { label: "To check", value: hub.filter(needsLook).length, tone: "warn" },
          ]}
        />
      </div>

      {hub.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          sentence="No events yet. Add the club's first tournament."
          action={
            <IfCan section="events">
              <AdminButton href="/admin/dashboard/events/new" icon={Plus}>
                New event
              </AdminButton>
            </IfCan>
          }
        />
      ) : (
        <div className="space-y-6">
          {groups.map(([year, list]) => (
            <Card key={year} label={`${year} · ${list.length} event${list.length === 1 ? "" : "s"}`} className="!pb-2">
              <ol className="-mt-2">
                {list.map((e) => (
                  <EventRow key={e.id} e={e} seasonLabel={seasonLabel(e)} />
                ))}
              </ol>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
