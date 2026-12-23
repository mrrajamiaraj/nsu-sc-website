"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin, isStepUp, type StepUp } from "@/lib/admin/guard";
import { readAccess } from "@/lib/admin/access-form";
import { serviceClient } from "@/lib/supabase/admin";
import { randomPassword } from "@/lib/admin/claim";
import { notifyApproved, notifyInfoRequested, notifyRejected } from "@/lib/admin/notify";
import { SITE_URL } from "@/lib/constants";

/**
 * The Admin team screen (Super Admin only). Approving, changing access, deactivating, making
 * someone Super Admin, removing and inviting also need the authenticator code entered in the
 * last 15 minutes: those return { stepUp: true } and the screen asks for it (confirmMfa) and
 * tries again. Every change lands in the audit log through the database's own triggers
 * (supabase/migrations/0038), so nothing here writes it by hand.
 */
export type TeamResult = { error?: string; message?: string; stepUp?: true; done?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function refresh() {
  revalidatePath("/admin/dashboard/team", "layout");
  revalidatePath("/admin/dashboard");
}

/** The database's own words for a refusal, made readable. */
function dbError(message: string): string {
  if (/last active Super Admin/i.test(message)) return "This is the last active Super Admin. Make someone else Super Admin first.";
  if (/already decided/i.test(message)) return "This request was already decided.";
  if (/row-level security|permission denied/i.test(message)) return "Only the Super Admin can do this.";
  return message;
}

const superAdmin = (fresh: boolean) => requireSuperAdmin({ freshMfa: fresh });

const stepUp = (r: StepUp): TeamResult => ({ error: r.error, stepUp: true });

// ---------------------------------------------------------------------------------------------
// Step-up: the authenticator code again
// ---------------------------------------------------------------------------------------------

export async function confirmMfa(code: string): Promise<TeamResult> {
  const r = await superAdmin(false);
  if (isStepUp(r)) return stepUp(r);
  const clean = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(clean)) return { error: "Enter the 6-digit code from your authenticator app." };
  const { data: factors } = await r.supabase.auth.mfa.listFactors();
  const factorId = factors?.totp?.[0]?.id;
  if (!factorId) return { error: "No authenticator app is set up on this account." };
  const { error } = await r.supabase.auth.mfa.challengeAndVerify({ factorId, code: clean });
  if (error) return { error: /rate|too many/i.test(error.message) ? "Too many tries. Wait a few minutes." : "That code didn't work. Try the newest one." };
  return { message: "Confirmed." };
}

// ---------------------------------------------------------------------------------------------
// Requests
// ---------------------------------------------------------------------------------------------

export async function approveRequest(requestId: string, _prev: TeamResult | undefined, formData: FormData): Promise<TeamResult> {
  const r = await superAdmin(true);
  if (isStepUp(r)) return stepUp(r);
  if (!UUID.test(requestId)) return { error: "Request not found." };
  const access = readAccess(formData);
  if ("error" in access) return { error: access.error };

  const { data: request } = await r.supabase.from("admin_requests").select("email, full_name").eq("id", requestId).maybeSingle();
  if (!request) return { error: "Request not found." };
  const { error } = await r.supabase.rpc("approve_admin_request", {
    p_request: requestId,
    p_role: access.role,
    p_permissions: access.permissions,
    p_squad_ids: access.squadIds,
    p_series_ids: access.seriesIds,
    p_expires_at: access.expiresAt,
    p_note: String(formData.get("note") ?? "").slice(0, 500),
  });
  if (error) return { error: dbError(error.message) };
  const mailed = await notifyApproved(request.email as string, request.full_name as string);
  refresh();
  return { done: `/admin/dashboard/team?tab=admins&notice=${mailed ? "approved" : "approved-nomail"}` };
}

export async function rejectRequest(requestId: string, note: string): Promise<TeamResult> {
  const r = await superAdmin(false);
  if (isStepUp(r)) return stepUp(r);
  const clean = note.trim().slice(0, 500) || null;
  const { data, error } = await r.supabase.from("admin_requests").update({ status: "rejected", decision_note: clean }).eq("id", requestId).eq("status", "pending").select("email, full_name");
  if (error) return { error: dbError(error.message) };
  if (!data?.length) return { error: "This request was already decided." };
  const mailed = await notifyRejected(data[0].email as string, data[0].full_name as string, clean);
  refresh();
  return { message: mailed ? "Rejected. They've been told by email." : "Rejected. (No email sent: the admin email isn't set up.)" };
}

export async function askForInfo(requestId: string, question: string): Promise<TeamResult> {
  const r = await superAdmin(false);
  if (isStepUp(r)) return stepUp(r);
  const q = question.trim().slice(0, 500);
  if (q.length < 3) return { error: "Write the question first." };
  const { data, error } = await r.supabase
    .from("admin_requests")
    .update({ info_request: q, info_requested_at: new Date().toISOString() })
    .eq("id", requestId)
    .eq("status", "pending")
    .select("email, full_name");
  if (error) return { error: dbError(error.message) };
  if (!data?.length) return { error: "This request was already decided." };
  const { data: me } = await r.supabase.auth.getClaims();
  const mailed = await notifyInfoRequested(data[0].email as string, data[0].full_name as string, q, typeof me?.claims?.email === "string" ? me.claims.email : undefined);
  refresh();
  return { message: mailed ? "Question sent. Their reply comes to your email." : "Saved on their waiting-room screen. (No email sent: the admin email isn't set up.)" };
}

// ---------------------------------------------------------------------------------------------
// Admins
// ---------------------------------------------------------------------------------------------

export async function saveAccess(userId: string, _prev: TeamResult | undefined, formData: FormData): Promise<TeamResult> {
  const r = await superAdmin(true);
  if (isStepUp(r)) return stepUp(r);
  if (userId === r.userId) return { error: "You can't change your own access. Ask another Super Admin." };
  const access = readAccess(formData);
  if ("error" in access) return { error: access.error };
  const { data, error } = await r.supabase
    .from("admins")
    .update({ role: access.role, permissions: access.permissions, squad_ids: access.squadIds, series_ids: access.seriesIds, expires_at: access.expiresAt })
    .eq("user_id", userId)
    .select("user_id");
  if (error) return { error: dbError(error.message) };
  if (!data?.length) return { error: "That admin wasn't found." };
  refresh();
  return { done: "/admin/dashboard/team?tab=admins&notice=saved" };
}

export async function setAdminActive(userId: string, active: boolean): Promise<TeamResult> {
  const r = await superAdmin(true);
  if (isStepUp(r)) return stepUp(r);
  if (userId === r.userId) return { error: "You can't deactivate yourself." };
  const { error } = await r.supabase.from("admins").update({ deactivated_at: active ? null : new Date().toISOString() }).eq("user_id", userId);
  if (error) return { error: dbError(error.message) };
  refresh();
  return { message: active ? "Reactivated." : "Deactivated. They can't open the admin until you reactivate them." };
}

export async function makeSuperAdmin(userId: string): Promise<TeamResult> {
  const r = await superAdmin(true);
  if (isStepUp(r)) return stepUp(r);
  const { error } = await r.supabase.from("admins").update({ role: "super_admin", permissions: {}, squad_ids: [], series_ids: [], expires_at: null, deactivated_at: null }).eq("user_id", userId);
  if (error) return { error: dbError(error.message) };
  refresh();
  return { message: "They're a Super Admin now." };
}

/** Takes someone off the admin list. Their account stays (they can request access again). */
export async function removeAdmin(userId: string): Promise<TeamResult> {
  const r = await superAdmin(true);
  if (isStepUp(r)) return stepUp(r);
  if (userId === r.userId) return { error: "You can't remove yourself. Ask another Super Admin." };
  const { error } = await r.supabase.from("admins").delete().eq("user_id", userId);
  if (error) return { error: dbError(error.message) };
  refresh();
  return { message: "Removed from the admin team." };
}

// ---------------------------------------------------------------------------------------------
// Invites
// ---------------------------------------------------------------------------------------------

/**
 * Invite by email with the access chosen upfront. Supabase sends the invitation (needs the
 * server key); when the invited person opens it, their email is confirmed and the database
 * turns the invite into their admin access (private.accept_admin_invite). Someone who already
 * has an account gets the access straight away.
 */
export async function inviteAdmin(_prev: TeamResult | undefined, formData: FormData): Promise<TeamResult> {
  const r = await superAdmin(true);
  if (isStepUp(r)) return stepUp(r);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const fullName = String(formData.get("fullName") ?? "").trim().slice(0, 80) || null;
  if (!EMAIL.test(email) || email.length > 254) return { error: "Enter a valid email address." };
  const access = readAccess(formData);
  if ("error" in access) return { error: access.error };
  const service = serviceClient();
  if (!service) return { error: "Inviting needs SUPABASE_SERVICE_ROLE_KEY on the server (Vercel settings)." };

  const prepared = await dropOldPassword(service, email);
  if (prepared) return { error: prepared };

  // One open invite per address: a new one replaces the old.
  await r.supabase.from("admin_invites").update({ revoked_at: new Date().toISOString() }).eq("email", email).is("accepted_at", null).is("revoked_at", null);
  const { data: invite, error } = await r.supabase
    .from("admin_invites")
    .insert({ email, full_name: fullName, role: access.role, permissions: access.permissions, squad_ids: access.squadIds, series_ids: access.seriesIds, access_expires_at: access.expiresAt })
    .select("id")
    .single();
  if (error || !invite) return { error: dbError(error?.message ?? "Couldn't save the invitation.") };

  const sent = await service.auth.admin.inviteUserByEmail(email, { redirectTo: `${SITE_URL}/admin/welcome`, data: fullName ? { full_name: fullName } : undefined });
  if (sent.error) {
    if (!/already|registered|exists/i.test(sent.error.message)) {
      await r.supabase.from("admin_invites").delete().eq("id", invite.id);
      return { error: sent.error.message };
    }
    // An existing account: give the access now.
    const userId = (await findUser(service, email))?.id;
    if (!userId) return { error: "That email has an account, but it couldn't be found. Try again." };
    const { error: upsertError } = await r.supabase.from("admins").upsert(
      { user_id: userId, role: access.role, permissions: access.permissions, squad_ids: access.squadIds, series_ids: access.seriesIds, expires_at: access.expiresAt, invited_by: r.userId, full_name: fullName, deactivated_at: null },
      { onConflict: "user_id" },
    );
    if (upsertError) return { error: dbError(upsertError.message) };
    await r.supabase.from("admin_invites").update({ accepted_at: new Date().toISOString(), accepted_user_id: userId }).eq("id", invite.id);
    refresh();
    return { done: "/admin/dashboard/team?tab=admins&notice=existing" };
  }
  refresh();
  return { done: "/admin/dashboard/team?tab=invites&notice=invited" };
}

type Service = NonNullable<ReturnType<typeof serviceClient>>;

/**
 * An invited admin always chooses their own password: if the address already has an unconfirmed
 * account, its password is replaced with a random one before the invitation goes out.
 */
async function dropOldPassword(service: Service, email: string): Promise<string | null> {
  const user = await findUser(service, email);
  if (!user || user.email_confirmed_at) return null;
  const { error } = await service.auth.admin.updateUserById(user.id, { password: randomPassword() });
  return error ? "That email has an unconfirmed account that couldn't be reset. Try again." : null;
}

async function findUser(service: Service, email: string) {
  for (let page = 1; page <= 10; page++) {
    const { data } = await service.auth.admin.listUsers({ page, perPage: 200 });
    const hit = data?.users.find((u) => u.email?.toLowerCase() === email);
    if (hit) return hit;
    if (!data || data.users.length < 200) return null;
  }
  return null;
}

export async function resendInvite(inviteId: string): Promise<TeamResult> {
  const r = await superAdmin(false);
  if (isStepUp(r)) return stepUp(r);
  const service = serviceClient();
  if (!service) return { error: "Needs SUPABASE_SERVICE_ROLE_KEY on the server." };
  const { data: invite } = await r.supabase.from("admin_invites").select("email, full_name").eq("id", inviteId).is("accepted_at", null).is("revoked_at", null).maybeSingle();
  if (!invite) return { error: "That invitation is no longer open." };
  const prepared = await dropOldPassword(service, (invite.email as string).toLowerCase());
  if (prepared) return { error: prepared };
  const sent = await service.auth.admin.inviteUserByEmail(invite.email as string, { redirectTo: `${SITE_URL}/admin/welcome` });
  if (sent.error) return { error: sent.error.message };
  await r.supabase.from("admin_invites").update({ expires_at: new Date(Date.now() + 7 * 86400_000).toISOString() }).eq("id", inviteId);
  refresh();
  return { message: `Sent again to ${invite.email}. It's good for another 7 days.` };
}

export async function revokeInvite(inviteId: string): Promise<TeamResult> {
  const r = await superAdmin(false);
  if (isStepUp(r)) return stepUp(r);
  const { data, error } = await r.supabase.from("admin_invites").update({ revoked_at: new Date().toISOString() }).eq("id", inviteId).is("accepted_at", null).is("revoked_at", null).select("email");
  if (error) return { error: dbError(error.message) };
  if (!data?.length) return { error: "That invitation is no longer open." };
  // The invited account was never used: remove it, so the old link leads nowhere.
  const service = serviceClient();
  if (service) {
    const userId = (await findUser(service, (data[0].email as string).toLowerCase()))?.id;
    if (userId) {
      const { data: u } = await service.auth.admin.getUserById(userId);
      const { data: isAdmin } = await r.supabase.from("admins").select("user_id").eq("user_id", userId).maybeSingle();
      if (u.user && !u.user.email_confirmed_at && !u.user.last_sign_in_at && !isAdmin) await service.auth.admin.deleteUser(userId);
    }
  }
  refresh();
  return { message: "Invitation revoked." };
}
