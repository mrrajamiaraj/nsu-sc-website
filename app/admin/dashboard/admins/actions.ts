"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/guard";
import { SUPER, isRole } from "@/lib/admin/roles";
import { createClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/supabase/admin";
import { logAuditEvent } from "@/lib/audit";
import { SITE_URL } from "@/lib/constants";

export type AdminFormState = { error?: string; message?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function squadsFrom(formData: FormData) {
  return formData
    .getAll("squadIds")
    .map(String)
    .filter((v) => UUID.test(v));
}

/**
 * Invite an admin by email (super admins only). Supabase sends the invitation; the link lands
 * on /admin/welcome, where they choose a password, then set up the authenticator app.
 */
export async function inviteAdmin(_prev: AdminFormState | undefined, formData: FormData): Promise<AdminFormState> {
  await requireAdmin(SUPER);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = formData.get("role");
  if (!EMAIL.test(email)) return { error: "Enter a valid email address." };
  if (!isRole(role)) return { error: "Choose a role." };
  const service = serviceClient();
  if (!service) return { error: "Inviting needs SUPABASE_SERVICE_ROLE_KEY on the server (Vercel settings)." };

  const supabase = await createClient();
  const {
    data: { user: me },
  } = await supabase.auth.getUser();

  let userId: string | undefined;
  const invited = await service.auth.admin.inviteUserByEmail(email, { redirectTo: `${SITE_URL}/admin/welcome` });
  if (invited.data.user) userId = invited.data.user.id;
  else if (/already|registered|exists/i.test(invited.error?.message ?? "")) {
    // An existing account: find it and add it to the list.
    const { data } = await service.auth.admin.listUsers({ page: 1, perPage: 200 });
    userId = data?.users.find((u) => u.email?.toLowerCase() === email)?.id;
  }
  if (!userId) return { error: invited.error?.message ?? "Couldn't send the invitation." };

  const { error } = await supabase
    .from("admins")
    .upsert({ user_id: userId, role, squad_ids: role === "squad_manager" ? squadsFrom(formData) : [], invited_by: me?.id ?? null, deactivated_at: null }, { onConflict: "user_id" });
  if (error) return { error: error.message };

  await logAuditEvent(supabase, { action: "INVITE_ADMIN", targetTable: "admins", targetId: userId, metadata: { role } });
  revalidatePath("/admin/dashboard/admins");
  return { message: invited.data.user ? `Invitation sent to ${email}.` : `${email} already had an account and is now on the admin list.` };
}

/** Change an admin's role (and squads). You can't change your own role. */
export async function updateAdminRole(userId: string, _prev: AdminFormState | undefined, formData: FormData): Promise<AdminFormState> {
  await requireAdmin(SUPER);
  const supabase = await createClient();
  const {
    data: { user: me },
  } = await supabase.auth.getUser();
  if (me?.id === userId) return { error: "You can't change your own role. Ask another super admin." };
  const role = formData.get("role");
  if (!isRole(role)) return { error: "Choose a role." };
  const { error } = await supabase
    .from("admins")
    .update({ role, squad_ids: role === "squad_manager" ? squadsFrom(formData) : [] })
    .eq("user_id", userId);
  if (error) return { error: error.message };
  await logAuditEvent(supabase, { action: "UPDATE_ADMIN", targetTable: "admins", targetId: userId, metadata: { role } });
  revalidatePath("/admin/dashboard/admins");
  return { message: "Saved." };
}

/** Deactivate (keeps the account, blocks admin access) or reactivate. Not yourself. */
export async function setAdminActive(userId: string, active: boolean) {
  await requireAdmin(SUPER);
  const supabase = await createClient();
  const {
    data: { user: me },
  } = await supabase.auth.getUser();
  if (me?.id === userId) throw new Error("You can't deactivate yourself.");
  const { error } = await supabase
    .from("admins")
    .update({ deactivated_at: active ? null : new Date().toISOString() })
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  await logAuditEvent(supabase, { action: active ? "REACTIVATE_ADMIN" : "DEACTIVATE_ADMIN", targetTable: "admins", targetId: userId });
  revalidatePath("/admin/dashboard/admins");
}
