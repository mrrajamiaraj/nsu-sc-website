import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/admin/access";
import { gateFor, type AdminGate } from "@/lib/admin/gate";
import { allows, isRole, type AdminRole } from "@/lib/admin/roles";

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

export interface AdminProfile {
  role: AdminRole;
  squadIds: string[];
}

/** The signed-in admin's role and squads (their own row of public.admins). */
export async function adminProfile(supabase: SupabaseClient): Promise<AdminProfile | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase.from("admins").select("role, squad_ids, deactivated_at").eq("user_id", user.id).maybeSingle();
  if (error || !data || data.deactivated_at) return null;
  return { role: isRole(data.role) ? data.role : "editor", squadIds: (data.squad_ids as string[] | null) ?? [] };
}

/**
 * First line of every admin Server Action. The middleware only checks that someone is signed
 * in, and an action can be called directly (it's a POST), so each action checks for itself:
 * an active account on the admin list, past the authenticator-app step (security/REPORT.md,
 * S-03, S-12) and, when `roles` is given, with one of those roles. The database applies the
 * same roles to the data; this check also covers photo uploads to R2, which it can't see.
 * Throws for anyone else; a real admin never sees it.
 */
export async function requireAdmin(roles?: readonly AdminRole[]) {
  const supabase = await createClient();
  const gate = await adminGate(supabase);
  if (gate === "needs-mfa") throw new Error("Enter the code from your authenticator app first (Admin > sign in).");
  if (gate !== "ok") throw new Error("You don't have admin access.");
  if (roles) {
    const profile = await adminProfile(supabase);
    if (!allows(profile?.role ?? null, roles)) throw new Error("Your admin role can't make this change. Ask a super admin.");
  }
  return supabase;
}
