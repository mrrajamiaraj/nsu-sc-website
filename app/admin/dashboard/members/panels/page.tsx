import Link from "next/link";
import { CalendarRange, Plus } from "lucide-react";
import { getAdminSession } from "@/lib/admin/session";
import { can, presetLabel, termEnd } from "@/lib/admin/permissions";
import { adminRows } from "@/lib/admin/team-data";
import { mapPanelRow } from "@/lib/mappers";
import { AdminButton, EmptyState, MetaLine, PageHeader, StatusChip, ago, editFrame, shortId } from "@/components/admin/ui/Backstage";
import { IfCan } from "@/components/admin/access/IfCan";
import { ActivatePanelButton } from "@/components/admin/members/ActivatePanelButton";
import { cn } from "@/lib/utils";
import { activatePanel } from "../actions";

// "Panels": each term's committee. One is active: that's the panel the Members page shows and
// new members join.
export default async function PanelsPage() {
  const { supabase, access, user } = await getAdminSession();
  const [{ data: rows }, { data: memberRows }, admins] = await Promise.all([
    supabase.from("panels").select("id, name, is_active, created_at, term_ends_on").order("created_at", { ascending: false }),
    supabase.from("members").select("panel_id"),
    access?.superAdmin ? adminRows(supabase) : Promise.resolve([]),
  ]);
  const canActivate = can(access, "members", "publish");
  const ends = new Map((rows ?? []).map((r) => [r.id as string, termEnd(r as { name: string; term_ends_on: string | null })]));
  const live = (rows ?? []).find((r) => r.is_active);
  const liveEnd = live ? ends.get(live.id as string) : null;
  // At rollover: admins (not Super Admins) still active whose access has no end date, or runs past
  // the live term. The Super Admin decides on each from the Admin team page.
  const review = admins.filter((a) => !a.access.superAdmin && !a.deactivated && !a.expired && a.userId !== user?.id && (!a.expiresAt || (liveEnd && a.expiresAt.slice(0, 10) > liveEnd)));
  const dhaka = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric" });
  const panels = (rows ?? []).map(mapPanelRow);
  const created = new Map((rows ?? []).map((r) => [r.id as string, r.created_at as string | null]));
  const size = (id: string) => (memberRows ?? []).filter((m) => m.panel_id === id).length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Backstage / People / Panels"
        title="The"
        outline="Panels"
        subline="One panel is active at a time. It's the one the Members page shows and the one new members join."
        actions={
          <>
            <AdminButton href="/admin/dashboard/members" variant="secondary">
              Members
            </AdminButton>
            <IfCan>
              <AdminButton href="/admin/dashboard/members/panels/new" icon={Plus}>
                New panel
              </AdminButton>
            </IfCan>
          </>
        }
      />

      {panels.length === 0 ? (
        <EmptyState icon={CalendarRange} sentence="No panels yet. Add the current term's panel to start." />
      ) : (
        <ul className="space-y-3">
          {panels.map((panel) => (
            <li
              key={panel.id}
              className={cn(
                "group flex flex-wrap items-center justify-between gap-4 rounded-[14px] border bg-surface p-5 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)]",
                panel.isActive ? "border-accent/50" : "border-hi/[0.08]",
                editFrame,
              )}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-display text-[22px] font-extrabold uppercase leading-none text-hi">{panel.name}</p>
                  {panel.isActive ? <StatusChip status="live">Active</StatusChip> : <StatusChip status="archived">Past</StatusChip>}
                </div>
                <MetaLine className="mt-2" items={[`${size(panel.id)} member${size(panel.id) === 1 ? "" : "s"}`, ends.get(panel.id) && `Term ends ${ends.get(panel.id)}`, ago(created.get(panel.id)) && `Created ${ago(created.get(panel.id))}`, `ID ${shortId(panel.id)}`]} />
              </div>
              {!panel.isActive && canActivate && <ActivatePanelButton panelId={panel.id} panelName={panel.name} action={activatePanel} />}
            </li>
          ))}
        </ul>
      )}

      {access?.superAdmin && (
        <section aria-labelledby="rollover" className="rounded-[14px] border border-hi/[0.08] bg-surface p-5">
          <h2 id="rollover" className="font-display text-lg font-bold uppercase tracking-wide text-hi">
            Admin access at rollover
          </h2>
          <p className="mt-1 text-[14px] text-ink/65">
            {review.length
              ? `When the panel changes, these admins keep their access${liveEnd ? ` past this term (${liveEnd})` : ""}. End it, or keep it on purpose.`
              : "Every admin's access ends with this term (or they're Super Admins). Nothing to review."}
          </p>
          {review.length > 0 && (
            <ul className="mt-4 divide-y divide-hi/[0.07]">
              {review.map((a) => (
                <li key={a.userId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-hi">{a.name ?? "Admin"}</p>
                    <MetaLine items={[presetLabel(a.access), a.expiresAt ? `Until ${dhaka(a.expiresAt)}` : "No end date"]} />
                  </div>
                  <Link href={`/admin/dashboard/team/access?admin=${a.userId}`} className="text-[14px] font-semibold text-accent hover:underline">
                    Review access
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
