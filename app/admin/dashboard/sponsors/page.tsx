import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapSponsorRow } from "@/lib/mappers";
import { AdminButton, PageHeader, StatStrip } from "@/components/admin/ui/Backstage";
import { IfCan } from "@/components/admin/access/IfCan";
import { SponsorCategoryGroup } from "@/components/admin/sponsors/SponsorCategoryGroup";
import { deleteSponsor, reorderSponsors } from "./actions";
import type { SponsorCategory } from "@/lib/types";

const GROUPS: { category: SponsorCategory; title: string }[] = [
  { category: "Corporate", title: "Corporate Partners" },
  { category: "Media", title: "Media Partners" },
];

// "The kit wall": every partner as a plate, grouped by tier; drag to set the order of the
// public partner wall.
export default async function AdminSponsorsPage() {
  const supabase = await createClient();
  const { data: rows } = await supabase.from("sponsors").select("id, name, logo, category, sort_order").order("sort_order").order("name");
  const sponsors = (rows ?? []).map(mapSponsorRow);
  const count = (c: SponsorCategory) => sponsors.filter((s) => s.category === c).length;

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          eyebrow="Backstage / Partners / Sponsors"
          title="The"
          outline="Kit wall"
          subline="Drag to reorder. This sets the order of the partner wall on the public About page."
          actions={
            <IfCan>
              <AdminButton href="/admin/dashboard/sponsors/new" icon={Plus}>
                New sponsor
              </AdminButton>
            </IfCan>
          }
        />
        <StatStrip
          stats={[
            { label: "Partners", value: sponsors.length },
            { label: "Corporate", value: count("Corporate") },
            { label: "Media", value: count("Media") },
            { label: "Missing logos", value: sponsors.filter((s) => !s.logo).length, tone: "warn" },
          ]}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {GROUPS.map(({ category, title }) => (
          <SponsorCategoryGroup
            key={category}
            title={title}
            sponsors={sponsors.filter((s) => s.category === category)}
            onReorder={reorderSponsors.bind(null, category)}
            onDelete={deleteSponsor}
          />
        ))}
      </div>
    </div>
  );
}
