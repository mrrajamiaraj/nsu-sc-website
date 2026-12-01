import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { gateFor, type AdminGate } from "@/lib/admin/gate";
import { isRole, type AdminRole } from "@/lib/admin/roles";

/**
 * Who is asking, worked out once per request (React cache): the layout, the page, adminGate(),
 * adminProfile() and requireAdmin() all read this instead of asking Supabase again.
 *
 * - The user and the MFA level come from the session's JWT, verified locally by getClaims()
 *   against the project's published ES256 keys (no Auth server round trip). If the claims
 *   can't be read, it falls back to getUser() and the assurance-level call.
 * - "Is an admin" is one query for the account's own admins row (role, squads, deactivated).
 *   It's the same rule as public.is_admin(), which still guards the data through RLS.
 */
export interface AdminSession {
  supabase: Awaited<ReturnType<typeof createClient>>;
  user: { id: string; email: string } | null;
  aal: string | null;
  role: AdminRole | null;
  squadIds: string[];
  gate: AdminGate;
}

export const getAdminSession = cache(async (): Promise<AdminSession> => {
  const supabase = await createClient();
  let user: AdminSession["user"] = null;
  let aal: string | null = null;

  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!error && claims?.sub) {
    user = { id: claims.sub, email: typeof claims.email === "string" ? claims.email : "" };
    aal = typeof claims.aal === "string" ? claims.aal : null;
  } else {
    const {
      data: { user: fetched },
    } = await supabase.auth.getUser();
    if (fetched) {
      user = { id: fetched.id, email: fetched.email ?? "" };
      const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      aal = level?.currentLevel ?? null;
    }
  }

  if (!user) return { supabase, user: null, aal: null, role: null, squadIds: [], gate: "signed-out" };

  const { data: row, error: rowError } = await supabase.from("admins").select("role, squad_ids, deactivated_at").eq("user_id", user.id).maybeSingle();
  const active = !rowError && Boolean(row) && !row?.deactivated_at;
  return {
    supabase,
    user,
    aal,
    role: active ? (isRole(row?.role) ? row.role : "editor") : null,
    squadIds: active ? ((row?.squad_ids as string[] | null) ?? []) : [],
    gate: gateFor(true, active, aal),
  };
});
