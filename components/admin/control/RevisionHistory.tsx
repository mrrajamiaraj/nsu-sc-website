import { History } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { RestoreButton } from "@/components/admin/control/RestoreButton";
import { diffRows, fieldLabel, shortValue, type Revision } from "@/lib/admin/history";

/**
 * The History tab of an edit page: the latest changes to this record, field by field, each with
 * "Restore this version" (the record as it was before that change).
 */
export async function RevisionHistory({ table, id }: { table: string; id: string }) {
  const supabase = await createClient();
  const { data } = await supabase.from("revisions").select("*").eq("table_name", table).eq("row_key", id).order("id", { ascending: false }).limit(15);
  const rows = (data ?? []) as Revision[];

  return (
    <section aria-labelledby="history-title" className="mt-8 rounded-2xl border border-hi/10 bg-surface/70 p-5">
      <div className="flex items-center gap-2">
        <History aria-hidden className="h-4 w-4 text-accent" />
        <h2 id="history-title" className="font-display text-lg font-semibold uppercase tracking-wide text-hi">
          History
        </h2>
      </div>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-ink/60">No changes recorded yet. From now on every save is kept here, and you can go back to any earlier version.</p>
      ) : (
        <ol className="mt-4 space-y-4">
          {rows.map((r) => {
            const changes = diffRows(r.before, r.after);
            return (
              <li key={r.id} className="rounded-xl border border-hi/10 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-ink/55">
                    {new Date(r.created_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" })}
                  </span>
                  <span className="rounded-full bg-hi/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink/70">
                    {r.action === "INSERT" ? "Created" : r.action === "DELETE" ? "Deleted" : "Edited"}
                  </span>
                  {r.action !== "INSERT" && (
                    <span className="ml-auto">
                      <RestoreButton revisionId={r.id} label={r.action === "DELETE" ? "Restore" : "Restore this version"} />
                    </span>
                  )}
                </div>
                {r.action === "UPDATE" && changes.length > 0 && (
                  <ul className="mt-2 space-y-1 text-sm">
                    {changes.slice(0, 8).map((c) => (
                      <li key={c.field} className="grid grid-cols-[minmax(0,9rem)_1fr] gap-2">
                        <span className="truncate text-ink/55">{fieldLabel(c.field)}</span>
                        <span className="min-w-0 [overflow-wrap:anywhere]">
                          <span className="text-[#ff9b8f] line-through decoration-1">{shortValue(c.from)}</span>
                          <span className="px-1 text-ink/40">→</span>
                          <span className="text-hi">{shortValue(c.to)}</span>
                        </span>
                      </li>
                    ))}
                    {changes.length > 8 && <li className="text-xs text-ink/50">…and {changes.length - 8} more fields.</li>}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
