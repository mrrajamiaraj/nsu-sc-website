import type { SupabaseClient } from "@supabase/supabase-js";

// Records every admin create/update/delete and login/logout with its timestamp, action and affected record.
export async function logAuditEvent(
  supabase: SupabaseClient,
  event: { action: string; targetTable?: string; targetId?: string; metadata?: Record<string, unknown> },
) {
  // The only way in since migration 0042: the database stamps who it is and refuses action names
  // that aren't on its list (add new ones there; security/audit-actions.test.mjs checks).
  const { error } = await supabase.rpc("log_admin_action", {
    p_action: event.action,
    p_table: event.targetTable ?? null,
    p_target: event.targetId ?? null,
    p_meta: event.metadata ?? null,
  });
  if (!error) return;
  if (error.code !== "PGRST202") {
    console.error(`[audit] ${event.action} not logged:`, error.message);
    return;
  }

  // Before 0042 (no such function yet): write the row directly.
  // The session's verified JWT claims (no Auth server round trip); getUser() only as a fallback.
  const { data } = await supabase.auth.getClaims();
  let id = data?.claims?.sub ?? null;
  let email = typeof data?.claims?.email === "string" ? data.claims.email : null;
  if (!id) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    id = user?.id ?? null;
    email = user?.email ?? null;
  }

  await supabase.from("audit_log").insert({
    admin_id: id,
    actor_label: email,
    action: event.action,
    target_table: event.targetTable ?? null,
    target_id: event.targetId ?? null,
    metadata: event.metadata ?? null,
  });
}
