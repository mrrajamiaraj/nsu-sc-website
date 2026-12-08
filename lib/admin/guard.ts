import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdminSession } from "@/lib/admin/session";
import type { AdminGate } from "@/lib/admin/gate";
import { can, seriesInScope, teamInScope, type Access, type Action, type Section } from "@/lib/admin/permissions";

export type { AdminGate };

export const NO_ACCESS = "Your access doesn't include this. Ask the Super Admin.";
/** How recent the authenticator code must be for Super Admin changes to other admins. */
export const FRESH_MFA_MS = 15 * 60_000;

/**
 * An admin action refused. The `digest` survives Next's production error redaction, so the
 * admin's error page can show the real reason (app/admin/dashboard/error.tsx).
 */
export class AdminAccessError extends Error {
  digest: string;
  constructor(message: string, digest = "ADMIN_NO_ACCESS") {
    super(message);
    this.name = "AdminAccessError";
    this.digest = digest;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function adminGate(_supabase?: SupabaseClient): Promise<AdminGate> {
  return (await getAdminSession()).gate;
}

/** The signed-in admin's access (their own row of public.admins), or null. */
export async function adminAccess(): Promise<Access | null> {
  return (await getAdminSession()).access;
}

/** Whether the signed-in admin may do this right now (no throw). */
export async function allowed(section: Section, action: Action = "view"): Promise<boolean> {
  const session = await getAdminSession();
  return session.gate === "ok" && can(session.access, section, action);
}

/**
 * First line of every admin Server Action. The middleware only checks that someone is signed
 * in, and an action can be called directly (it's a POST), so each action checks for itself: an
 * active, unexpired account on the admin list, past the authenticator-app step and, when
 * `section` is given, with that action on that section. The database applies the same rules
 * to the data; this check also covers photo uploads to R2, which it can't see.
 */
export async function requireAdmin(section?: Section, action: Action = "edit") {
  const session = await getAdminSession();
  if (session.gate === "needs-mfa") throw new AdminAccessError("Enter the code from your authenticator app first (Admin > sign in).", "ADMIN_NEEDS_MFA");
  if (session.gate !== "ok") throw new AdminAccessError("You don't have admin access.");
  if (section && !can(session.access, section, action)) throw new AdminAccessError(NO_ACCESS);
  return session.supabase;
}

/** Squad work: the Teams action, and the squad must be one of this admin's (null = a new squad). */
export async function requireTeam(teamId: string | null, action: Action = "edit") {
  const supabase = await requireAdmin("teams", action);
  const { access } = await getAdminSession();
  if (!teamInScope(access, teamId)) throw new AdminAccessError(NO_ACCESS);
  return supabase;
}

/** Event work limited to the admin's series (null = no series / a new series). */
export async function requireSeries(seriesId: string | null, action: Action = "edit") {
  const supabase = await requireAdmin("events", action);
  const { access } = await getAdminSession();
  if (!seriesInScope(access, seriesId)) throw new AdminAccessError(NO_ACCESS);
  return supabase;
}

/** An event's series, looked up, then requireSeries. */
export async function requireEvent(eventId: string, action: Action = "edit") {
  const supabase = await requireAdmin("events", action);
  const { access } = await getAdminSession();
  if (access?.superAdmin || !access?.seriesIds.length) return supabase;
  const { data } = await supabase.from("events").select("series_id").eq("id", eventId).maybeSingle();
  if (!seriesInScope(access, (data?.series_id as string | null) ?? null)) throw new AdminAccessError(NO_ACCESS);
  return supabase;
}

export type StepUp = { error: string; stepUp: true };

/**
 * Super Admin only. With `freshMfa`, the authenticator code must have been entered in the last
 * 15 minutes: returns a StepUp result (not a throw) so the screen can ask for a code and retry.
 */
export async function requireSuperAdmin(opts: { freshMfa?: boolean } = {}): Promise<{ supabase: SupabaseClient; userId: string } | StepUp> {
  const session = await getAdminSession();
  await requireAdmin();
  if (!session.access?.superAdmin) throw new AdminAccessError("Only the Super Admin can do this.");
  if (opts.freshMfa && (!session.mfaAt || Date.now() - session.mfaAt > FRESH_MFA_MS)) {
    return { error: "Enter your authenticator code again to confirm this change.", stepUp: true };
  }
  return { supabase: session.supabase, userId: session.user!.id };
}

export const isStepUp = (v: unknown): v is StepUp => Boolean(v && typeof v === "object" && (v as StepUp).stepUp === true);
