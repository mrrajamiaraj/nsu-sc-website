import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdminSession } from "@/lib/admin/session";
import type { AdminGate } from "@/lib/admin/gate";
import { allows, type AdminRole } from "@/lib/admin/roles";

export type { AdminGate };

// All three read the request's one admin session (lib/admin/session.ts). The `supabase`
// parameters are kept so existing callers don't change; the session has its own client.

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function adminGate(_supabase?: SupabaseClient): Promise<AdminGate> {
  return (await getAdminSession()).gate;
}

export interface AdminProfile {
  role: AdminRole;
  squadIds: string[];
}

/** The signed-in admin's role and squads (their own row of public.admins). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function adminProfile(_supabase?: SupabaseClient): Promise<AdminProfile | null> {
  const session = await getAdminSession();
  return session.role ? { role: session.role, squadIds: session.squadIds } : null;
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
  const session = await getAdminSession();
  if (session.gate === "needs-mfa") throw new Error("Enter the code from your authenticator app first (Admin > sign in).");
  if (session.gate !== "ok") throw new Error("You don't have admin access.");
  if (roles && !allows(session.role, roles)) throw new Error("Your admin role can't make this change. Ask a super admin.");
  return session.supabase;
}
