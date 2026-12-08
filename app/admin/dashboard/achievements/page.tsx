import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus, Trophy } from "lucide-react";
import { getAchievements } from "@/lib/data/achievements";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AdminButton, EmptyState, MetaLine, PageHeader, StatStrip, StatusChip, editFrame, shortId } from "@/components/admin/ui/Backstage";
import { IfCan } from "@/components/admin/access/IfCan";
import { ResultTag, SportLabel } from "@/components/achievements/trophy/shared";
import { ledgerOrder, trophyEntries } from "@/lib/trophy";
import { cn } from "@/lib/utils";
import { deleteAchievement } from "./actions";

// "The trophy shelf": every achievement as a row of the public ledger (result tag, sport,
// title, one-line summary, photo), heaviest results first within each year.
export default async function AdminAchievementsPage() {
  const achievements = await getAchievements();
  const entries = ledgerOrder(trophyEntries(achievements));
  const count = (t: string) => entries.filter((e) => e.type === t).length;

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          eyebrow="Backstage / Glory / Achievements"
          title="The"
          outline="Trophy shelf"
          subline="Every title, podium and personal award, in the order the public trophy room shows them."
          actions={
            <IfCan>
              <AdminButton href="/admin/dashboard/achievements/new" icon={Plus}>
                New achievement
              </AdminButton>
            </IfCan>
          }
        />
        <StatStrip
          stats={[
            { label: "Titles", value: count("title") },
            { label: "Podiums", value: count("podium") },
            { label: "Individual", value: count("individual") },
            { label: "Missing photos", value: entries.filter((e) => e.photos.length === 0).length, tone: "warn" },
          ]}
        />
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={Trophy}
          sentence="The shelf is empty. Add the club's first title, podium or award."
          action={
            <IfCan>
              <AdminButton href="/admin/dashboard/achievements/new" icon={Plus}>
                New achievement
              </AdminButton>
            </IfCan>
          }
        />
      ) : (
        <ol className="overflow-hidden rounded-[14px] border border-hi/[0.08] bg-surface">
          {entries.map((e) => (
            <li key={e.id} className={cn("group border-b border-hi/[0.06] last:border-b-0", editFrame)}>
              <div className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_120px_auto] sm:items-center sm:gap-5 sm:p-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <ResultTag type={e.type} />
                    <SportLabel sport={e.sport} />
                    <span className="font-mono text-[12px] text-ink/55">{e.year ?? "Undated"}</span>
                  </div>
                  <Link href={`/admin/dashboard/achievements/${e.id}/edit`} className="mt-2 block text-[17px] font-semibold leading-snug text-hi hover:text-accent">
                    {e.title}
                  </Link>
                  <p className="mt-1 text-[14px] leading-snug text-ink/65">{e.summary}</p>
                  <MetaLine className="mt-2" items={[`ID ${shortId(e.id)}`, `${e.photos.length} photo${e.photos.length === 1 ? "" : "s"}`]} />
                </div>
                <div className="relative hidden aspect-[16/11] w-[120px] overflow-hidden rounded-[8px] bg-surface-2 sm:block">
                  {e.photos[0] ? (
                    <Image src={e.photos[0]} alt="" fill sizes="120px" className="object-cover" />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <StatusChip status="warning">No photo</StatusChip>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/dashboard/achievements/${e.id}/edit`}
                    aria-label={`Edit ${e.title}`}
                    className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <ConfirmDeleteButton action={deleteAchievement.bind(null, e.id)} itemLabel={e.title} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
