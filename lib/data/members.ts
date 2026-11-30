import { cache } from "react";
import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { MEMBER_COLUMNS, readPublic } from "@/lib/data/public-columns";
import { mapMemberRow, mapPanelRow } from "@/lib/mappers";
import type { Member, Panel } from "@/lib/types";

const activePanelRow = cached(async () => (await publicClient().from("panels").select("*").eq("is_active", true).maybeSingle()).data ?? null, "active-panel-v1", [TAGS.members]);
const memberRows = cached(
  // No personal contact fields: those come from contact_details when a card opens (only if the member opted in).
  async (panelId: string) => readPublic((cols) => publicClient().from("members").select(cols).eq("panel_id", panelId).order("sort_order"), MEMBER_COLUMNS),
  "panel-members-v1",
  [TAGS.members],
);

export const getActivePanel = cache(async (): Promise<Panel | null> => {
  const row = await activePanelRow();
  return row ? mapPanelRow(row) : null;
});

// Every member of a panel, in admin-defined order; callers group by tier.
export const getPanelMembers = cache(async (panelId: string): Promise<Member[]> => (await memberRows(panelId)).map(mapMemberRow));
