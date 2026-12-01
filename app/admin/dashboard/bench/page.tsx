import { ArchiveRestore } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { RestoreButton } from "@/components/admin/control/RestoreButton";
import { rowLabel, type Revision } from "@/lib/admin/history";

export const dynamic = "force-dynamic";

const TABLE_LABEL: Record<string, string> = {
  members: "Member",
  players: "Player",
  teams: "Squad",
  events: "Event",
  event_series: "Event series",
  achievements: "Achievement",
  blog_posts: "Gazette story",
  alumni: "Alumnus",
  alumni_class_years: "Alumni year",
  sponsors: "Partner",
  panels: "Panel",
  team_officials: "Official",
};

// The Bench: everything deleted in the last 30 days, one row per delete (with what went with it).
export default async function BenchPage() {
  const supabase = await createClient();
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data } = await supabase
    .from("revisions")
    .select("id, table_name, row_key, action, before, txid, created_at, admin_id")
    .eq("action", "DELETE")
    .gte("created_at", since)
    .order("id", { ascending: false })
    .limit(500);
  const rows = (data ?? []) as Revision[];

  // Group by transaction: the first (top-level) deleted record names the group.
  const groups = new Map<number, Revision[]>();
  for (const r of rows) groups.set(r.txid, [...(groups.get(r.txid) ?? []), r]);
  const items = Array.from(groups.values()).map((list) => {
    const main = list.find((r) => TABLE_LABEL[r.table_name]) ?? list[list.length - 1];
    const extra = list.filter((r) => r !== main && r.table_name !== "contact_details").length;
    return { main, extra, count: list.length };
  });

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center gap-2">
        <ArchiveRestore aria-hidden className="h-5 w-5 text-accent" />
        <h1 className="font-display text-3xl font-semibold uppercase tracking-wide text-hi">Bench</h1>
      </div>
      <p className="mt-1 text-sm text-ink/60">Deleted in the last 30 days. Restore puts the item back with everything that was deleted along with it.</p>

      {items.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-hi/10 bg-surface/70 p-6 text-sm text-ink/65">Nothing on the Bench. Deleted items appear here for 30 days.</p>
      ) : (
        <ul className="mt-6 divide-y divide-hi/10 rounded-2xl border border-hi/10 bg-surface/70">
          {items.map(({ main, extra }) => (
            <li key={main.txid} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-hi">{rowLabel(main.before, main.row_key)}</p>
                <p className="font-mono text-[11px] text-ink/55">
                  {TABLE_LABEL[main.table_name] ?? main.table_name} · {new Date(main.created_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" })}
                  {extra > 0 ? ` · with ${extra} linked item${extra === 1 ? "" : "s"}` : ""}
                </p>
              </div>
              <RestoreButton txid={main.txid} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
