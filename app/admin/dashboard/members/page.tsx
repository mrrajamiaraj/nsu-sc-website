import { CalendarRange, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapMemberRow, mapPanelRow } from "@/lib/mappers";
import { AdminButton, EmptyState, PageHeader, StatStrip } from "@/components/admin/ui/Backstage";
import { IfCan } from "@/components/admin/access/IfCan";
import { MemberTierGroup } from "@/components/admin/members/MemberTierGroup";
import { deleteMember, reorderMembers, setMemberHidden } from "./actions";
import type { Member, MemberTier } from "@/lib/types";

const TIERS: MemberTier[] = ["Faculty Advisor", "Executive", "Sub-Executive", "General"];

// "The panel album": the active panel's members by tier, in album order (drag to reorder).
export default async function AdminMembersPage() {
  const supabase = await createClient();
  // Both at once: the active panel, and its members found through the same "is active" join.
  const [{ data: panelRow }, { data: memberRows }] = await Promise.all([
    supabase.from("panels").select("id, name, is_active").eq("is_active", true).maybeSingle(),
    supabase
      .from("members")
      .select("id, panel_id, name, photo, designation, tier, sport, department, additional_info, sort_order, is_hidden, panels!inner(is_active)")
      .eq("panels.is_active", true)
      .order("sort_order"),
  ]);
  const activePanel = panelRow ? mapPanelRow(panelRow) : null;
  const members: Member[] = activePanel ? (memberRows ?? []).map(mapMemberRow) : [];
  const of = (tier: MemberTier) => members.filter((m) => m.tier === tier);

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          eyebrow="Backstage / People / Members"
          title="The"
          outline="Panel album"
          subline={activePanel ? `${activePanel.name}. Drag within a tier to set the order on the Members page.` : "No panel is active yet."}
          actions={
            <>
              <AdminButton href="/admin/dashboard/members/panels" variant="secondary" icon={CalendarRange}>
                Panels
              </AdminButton>
              {activePanel && (
                <IfCan>
                  <AdminButton href="/admin/dashboard/members/new" icon={Plus}>
                    New member
                  </AdminButton>
                </IfCan>
              )}
            </>
          }
        />
        {activePanel && (
          <StatStrip
            stats={[
              { label: "Members", value: members.length },
              { label: "Executive", value: of("Executive").length },
              { label: "Sub-Executive", value: of("Sub-Executive").length },
              { label: "No bio on the card", value: members.filter((m) => !m.additionalInfo?.trim()).length, tone: "warn" },
            ]}
          />
        )}
      </div>

      {!activePanel ? (
        <EmptyState
          icon={CalendarRange}
          sentence="No panel is active. Create one and make it active before adding members."
          action={
            <AdminButton href="/admin/dashboard/members/panels" icon={CalendarRange}>
              Go to panels
            </AdminButton>
          }
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {TIERS.map((tier) => (
            <MemberTierGroup key={tier} tier={tier} members={of(tier)} onReorder={reorderMembers.bind(null, activePanel.id, tier)} onDelete={deleteMember} onHide={setMemberHidden} />
          ))}
        </div>
      )}
    </div>
  );
}
