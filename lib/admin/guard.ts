import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/admin/access";
import { gateFor, type AdminGate } from "@/lib/admin/gate";

export type { AdminGate };

export async function adminGate(supabase: SupabaseClient): Promise<AdminGate> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "signed-out";
  const admin = await isAdmin(supabase);
  if (!admin) return "not-admin";
  const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  return gateFor(true, admin, data?.currentLevel);
}

/**
 * First line of every admin Server Action. The middleware only checks that someone is signed
 * in, and an action can be called directly (it's a POST), so each action checks for itself:
 * an account on the admin list that has passed the authenticator-app step (security/REPORT.md,
 * S-03, S-12). Photo uploads and deletes go to R2, where no database rule can stop them, so
 * this check is the only gate there. Throws for anyone else; a real admin never sees it.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const gate = await adminGate(supabase);
  if (gate === "needs-mfa") throw new Error("Enter the code from your authenticator app first (Admin > sign in).");
  if (gate !== "ok") throw new Error("You don't have admin access.");
  return supabase;
}
