import type { SupabaseClient } from "@supabase/supabase-js";

// Records every admin create/update/delete and login/logout with its timestamp, action and affected record.
export async function logAuditEvent(
  supabase: SupabaseClient,
  event: { action: string; targetTable?: string; targetId?: string; metadata?: Record<string, unknown> },
) {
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
