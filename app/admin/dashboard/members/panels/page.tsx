import { CalendarRange, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapPanelRow } from "@/lib/mappers";
import { AdminButton, EmptyState, MetaLine, PageHeader, StatusChip, ago, editFrame, shortId } from "@/components/admin/ui/Backstage";
import { ActivatePanelButton } from "@/components/admin/members/ActivatePanelButton";
import { cn } from "@/lib/utils";
import { activatePanel } from "../actions";

// "Panels": each term's committee. One is active: that's the panel the Members page shows and
// new members join.
export default async function PanelsPage() {
  const supabase = await createClient();
  const [{ data: rows }, { data: memberRows }] = await Promise.all([
    supabase.from("panels").select("id, name, is_active, created_at").order("created_at", { ascending: false }),
    supabase.from("members").select("panel_id"),
  ]);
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
            <AdminButton href="/admin/dashboard/members/panels/new" icon={Plus}>
              New panel
            </AdminButton>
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
                <MetaLine className="mt-2" items={[`${size(panel.id)} member${size(panel.id) === 1 ? "" : "s"}`, ago(created.get(panel.id)) && `Created ${ago(created.get(panel.id))}`, `ID ${shortId(panel.id)}`]} />
              </div>
              {!panel.isActive && <ActivatePanelButton panelId={panel.id} panelName={panel.name} action={activatePanel} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
