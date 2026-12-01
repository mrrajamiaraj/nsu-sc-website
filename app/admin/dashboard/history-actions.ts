"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/admin/guard";
import { getAdminSession } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/audit";
import { TAGS } from "@/lib/data/cache";
import { RESTORABLE, restorePlan, type Revision } from "@/lib/admin/history";

export type RestoreResult = { restored: number; failed: number; error?: string };

function refreshEverything() {
  for (const tag of Object.values(TAGS)) revalidateTag(tag);
  revalidatePath("/", "layout");
}

/**
 * Puts back every row deleted in one transaction (a delete and what it cascaded to), then undoes
 * the "set to empty" updates the same delete caused. Runs as the signed-in admin, so the
 * database's role rules still apply. Rows whose parent isn't back yet are retried.
 */
async function restoreTx(supabase: SupabaseClient, txid: number): Promise<RestoreResult> {
  const { data, error } = await supabase.from("revisions").select("*").eq("txid", txid).order("id");
  if (error) return { restored: 0, failed: 0, error: error.message };
  const rows = (data ?? []) as Revision[];
  let pending = restorePlan(rows);
  let restored = 0;
  let lastError = "";
  for (let pass = 0; pass < 4 && pending.length; pass++) {
    const next: Revision[] = [];
    for (const r of pending) {
      const { error: insertError } = await supabase.from(r.table_name).insert(r.before!);
      if (insertError && insertError.code !== "23505") {
        next.push(r);
        lastError = insertError.message;
      } else restored++;
    }
    pending = next;
  }
  // Foreign keys the delete emptied (on delete set null): put the old value back.
  for (const r of rows.filter((x) => x.action === "UPDATE" && x.before && RESTORABLE[x.table_name])) {
    const keys = RESTORABLE[r.table_name];
    let q = supabase.from(r.table_name).update(r.before!);
    for (const k of keys) q = q.eq(k, r.before![k] as string);
    await q;
  }
  return { restored, failed: pending.length, error: pending.length ? lastError : undefined };
}

/** Bench: restore one deleted item (and whatever was deleted with it). */
export async function restoreDeleted(txid: number): Promise<RestoreResult> {
  await requireAdmin();
  const supabase = await createClient();
  const result = await restoreTx(supabase, txid);
  if (result.restored) {
    await logAuditEvent(supabase, { action: "RESTORE", metadata: { txid, restored: result.restored } });
    refreshEverything();
  }
  return result;
}

/** The Undo toast: restore this admin's latest delete from the last two minutes. */
export async function undoLastDelete(): Promise<RestoreResult> {
  await requireAdmin();
  const supabase = await createClient();
  const { user } = await getAdminSession();
  const since = new Date(Date.now() - 2 * 60_000).toISOString();
  const { data } = await supabase
    .from("revisions")
    .select("txid")
    .eq("action", "DELETE")
    .eq("admin_id", user!.id)
    .gte("created_at", since)
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return { restored: 0, failed: 0, error: "Nothing to undo." };
  const result = await restoreTx(supabase, data.txid as number);
  if (result.restored) {
    await logAuditEvent(supabase, { action: "UNDO_DELETE", metadata: { txid: data.txid, restored: result.restored } });
    refreshEverything();
  }
  return result;
}

/** History tab: put a record back the way it was before one change. */
export async function restoreVersion(revisionId: number): Promise<RestoreResult> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("revisions").select("*").eq("id", revisionId).maybeSingle();
  if (error || !data) return { restored: 0, failed: 1, error: error?.message ?? "That version wasn't found." };
  const rev = data as Revision;
  if (rev.action === "DELETE") return restoreTx(supabase, rev.txid);
  const keys = RESTORABLE[rev.table_name];
  if (!keys || !rev.before) return { restored: 0, failed: 1, error: "This change can't be restored." };
  let q = supabase.from(rev.table_name).update(rev.before);
  for (const k of keys) q = q.eq(k, rev.before[k] as string);
  const { error: updateError } = await q;
  if (updateError) return { restored: 0, failed: 1, error: updateError.message };
  await logAuditEvent(supabase, { action: "RESTORE_VERSION", targetTable: rev.table_name, targetId: rev.row_key, metadata: { revision: rev.id } });
  refreshEverything();
  return { restored: 1, failed: 0 };
}
