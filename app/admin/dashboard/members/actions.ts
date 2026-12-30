"use server";

import { requireAdmin } from "@/lib/admin/guard";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/data/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/audit";
import { saveContacts } from "@/lib/contacts";
import { uploadImage } from "@/lib/storage";
import { memberSchema } from "@/lib/validation/members";
import { panelSchema } from "@/lib/validation/panels";
import type { MemberTier } from "@/lib/types";

function revalidateMemberPaths() {
  // Every cached page that shows this data, not only the paths below.
  revalidateTag(TAGS.members);
  revalidatePath("/admin/dashboard/members");
  revalidatePath("/admin/dashboard/members/panels");
  revalidatePath("/members");
  revalidatePath("/");
  // Team pages show managers/in-charges pulled from members.
  revalidatePath("/teams/[teamId]", "page");
}

// Only Executives (managers) and Sub-Executives (in-charges) can be team staff;
// any other tier clears the member's team assignments.
async function saveTeamStaff(
  supabase: Awaited<ReturnType<typeof createClient>>,
  memberId: string,
  tier: MemberTier,
  formData: FormData,
) {
  const teamIds =
    tier === "Executive" || tier === "Sub-Executive" ? formData.getAll("staffTeamIds").map(String) : [];

  const { error: deleteError } = await supabase.from("team_staff").delete().eq("member_id", memberId);
  if (deleteError) return deleteError.message;

  if (teamIds.length > 0) {
    const { error } = await supabase
      .from("team_staff")
      .insert(teamIds.map((teamId) => ({ team_id: teamId, member_id: memberId })));
    if (error) return error.message;
  }

  // The officials table (docs/proposals/team-officials.sql), once it exists: the same teams,
  // keeping any role and order already set on the team's page.
  const { data: current, error: missing } = await supabase.from("team_officials").select("team_id").eq("member_id", memberId);
  if (!missing) {
    const have = new Set((current ?? []).map((row) => row.team_id as string));
    const drop = Array.from(have).filter((teamId) => !teamIds.includes(teamId));
    if (drop.length) {
      const { error } = await supabase.from("team_officials").delete().eq("member_id", memberId).in("team_id", drop);
      if (error) return error.message;
    }
    const add = teamIds.filter((teamId) => !have.has(teamId));
    if (add.length) {
      const role = tier === "Executive" ? "Team Manager" : "Team In-Charge";
      const { error } = await supabase.from("team_officials").insert(add.map((teamId) => ({ team_id: teamId, member_id: memberId, role, sort_order: 1000 })));
      if (error) return error.message;
    }
  }
  return null;
}

function parseMemberForm(formData: FormData) {
  return memberSchema.safeParse({
    contactsHidden: formData.get("contactsHidden") === "1",
    name: formData.get("name"),
    designation: formData.get("designation") || null,
    tier: formData.get("tier"),
    email: formData.get("email") || null,
    phone: formData.get("phone") || null,
    facebook: formData.get("facebook") || null,
    linkedin: formData.get("linkedin") || null,
    additionalInfo: formData.get("additionalInfo") || null,
    department: formData.get("department") || null,
    batch: formData.get("batch") || null,
    sport: formData.get("sport") || null,
    instagram: formData.get("instagram") || null,
    whatsapp: formData.get("whatsapp") || null,
    showContactPublicly: formData.get("showContactPublicly") === "on",
    photoFocusX: formData.get("photoFocusX") || null,
    photoFocusY: formData.get("photoFocusY") || null,
    photoZoom: formData.get("photoZoom") || null,
  });
}

type ParsedMember = NonNullable<ReturnType<typeof parseMemberForm>["data"]>;

// The album's columns (docs/proposals/members-album.sql). Until that runs, saving them fails
// on the unknown column, so the save retries without them and says what's missing.
function albumFields(data: ParsedMember) {
  return {
    department: data.department || null,
    batch: data.batch || null,
    sport: data.sport || null,
    instagram: data.instagram,
    photo_focus_x: data.photoFocusX,
    photo_focus_y: data.photoFocusY,
    photo_zoom: data.photoZoom,
  };
}
const missingColumn = (message: string) => /column|schema cache/i.test(message);
const MISSING_NOTICE = "Saved, but department, batch, sport, Instagram and the photo crop need the database update in docs/proposals/members-album.sql.";

// Email, phone and WhatsApp go to contact_details, never onto the member row.
const contactsOf = (data: ParsedMember) => ({ email: data.email, phone: data.phone, whatsapp: data.whatsapp, showPublicly: data.showContactPublicly });

async function getActivePanelId(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data } = await supabase.from("panels").select("id").eq("is_active", true).maybeSingle();
  return data?.id as string | undefined;
}

export async function createMember(_prevState: { error?: string; notice?: string } | undefined, formData: FormData) {
  await requireAdmin("members");
  const parsed = parseMemberForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const supabase = await createClient();
  const panelId = await getActivePanelId(supabase);
  if (!panelId) return { error: "No active panel exists. Create and activate a panel first." };

  let photo: string | null = null;
  const file = formData.get("photo") as File | null;
  if (file && file.size > 0) {
    try {
      photo = await uploadImage("members", file);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Image upload failed." };
    }
  }

  const { data: lastMember } = await supabase
    .from("members")
    .select("sort_order")
    .eq("panel_id", panelId)
    .eq("tier", parsed.data.tier)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const base = {
    panel_id: panelId,
    name: parsed.data.name,
    designation: parsed.data.designation,
    tier: parsed.data.tier,
    facebook: parsed.data.facebook,
    linkedin: parsed.data.linkedin,
    additional_info: parsed.data.additionalInfo,
    photo,
    sort_order: (lastMember?.sort_order ?? -1) + 1,
  };
  let result = await supabase.from("members").insert({ ...base, ...albumFields(parsed.data) }).select("id").single();
  let notice: string | null = null;
  if (result.error && missingColumn(result.error.message)) {
    result = await supabase.from("members").insert(base).select("id").single();
    notice = MISSING_NOTICE;
  }
  const { data, error } = result;
  if (error) return { error: error.message };

  const contactError = await saveContacts(supabase, "member", data.id, contactsOf(parsed.data));
  if (contactError) return { error: contactError };

  const staffError = await saveTeamStaff(supabase, data.id, parsed.data.tier, formData);
  if (staffError) return { error: staffError };

  await logAuditEvent(supabase, { action: "CREATE_MEMBER", targetTable: "members", targetId: data.id });
  revalidateMemberPaths();
  if (notice) return { notice };
  redirect("/admin/dashboard/members");
}

export async function updateMember(id: string, _prevState: { error?: string; notice?: string } | undefined, formData: FormData) {
  await requireAdmin("members");
  const parsed = parseMemberForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const supabase = await createClient();
  const updates: Record<string, unknown> = {
    name: parsed.data.name,
    designation: parsed.data.designation,
    tier: parsed.data.tier,
    facebook: parsed.data.facebook,
    linkedin: parsed.data.linkedin,
    additional_info: parsed.data.additionalInfo,
  };

  const file = formData.get("photo") as File | null;
  if (file && file.size > 0) {
    try {
      updates.photo = await uploadImage("members", file);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Image upload failed." };
    }
  }

  let { error } = await supabase.from("members").update({ ...updates, ...albumFields(parsed.data) }).eq("id", id);
  let notice: string | null = null;
  if (error && missingColumn(error.message)) {
    ({ error } = await supabase.from("members").update(updates).eq("id", id));
    notice = MISSING_NOTICE;
  }
  if (error) return { error: error.message };

  const contactError = await saveContacts(supabase, "member", id, contactsOf(parsed.data));
  if (contactError) return { error: contactError };

  const staffError = await saveTeamStaff(supabase, id, parsed.data.tier, formData);
  if (staffError) return { error: staffError };

  await logAuditEvent(supabase, { action: "UPDATE_MEMBER", targetTable: "members", targetId: id });
  revalidateMemberPaths();
  if (notice) return { notice };
  redirect("/admin/dashboard/members");
}

export async function deleteMember(id: string) {
  await requireAdmin("members", "delete");
  const supabase = await createClient();
  const { error } = await supabase.from("members").delete().eq("id", id);
  if (error) throw new Error(error.message);

  await logAuditEvent(supabase, { action: "DELETE_MEMBER", targetTable: "members", targetId: id });
  revalidateMemberPaths();
}

// Off the public site, or back on it. The database keeps hidden members from visitors (0045).
export async function setMemberHidden(id: string, hidden: boolean) {
  await requireAdmin("members");
  const supabase = await createClient();
  const { data, error } = await supabase.from("members").update({ is_hidden: hidden }).eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("Member not found.");

  await logAuditEvent(supabase, { action: "UPDATE_MEMBER", targetTable: "members", targetId: id, metadata: { is_hidden: hidden } });
  revalidateMemberPaths();
}

export async function reorderMembers(panelId: string, tier: MemberTier, orderedIds: string[]) {
  await requireAdmin("members");
  const supabase = await createClient();
  const { error } = await supabase.rpc("reorder_members", {
    p_panel_id: panelId,
    p_tier: tier,
    p_ordered_ids: orderedIds,
  });
  if (error) throw new Error(error.message);

  await logAuditEvent(supabase, { action: "REORDER_MEMBERS", targetTable: "members", targetId: panelId });
  revalidateMemberPaths();
}

export async function createPanel(_prevState: { error?: string } | undefined, formData: FormData) {
  await requireAdmin("members");
  const parsed = panelSchema.safeParse({ name: formData.get("name"), termEndsOn: String(formData.get("termEndsOn") ?? "").trim() || null });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("panels")
    .insert({ name: parsed.data.name, is_active: false, ...(parsed.data.termEndsOn ? { term_ends_on: parsed.data.termEndsOn } : {}) })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await logAuditEvent(supabase, { action: "CREATE_PANEL", targetTable: "panels", targetId: data.id });
  revalidateMemberPaths();
  redirect("/admin/dashboard/members/panels");
}

export async function activatePanel(panelId: string) {
  await requireAdmin("members", "publish");
  const supabase = await createClient();
  const { error } = await supabase.rpc("activate_panel", { p_panel_id: panelId });
  if (error) throw new Error(error.message);

  await logAuditEvent(supabase, { action: "ACTIVATE_PANEL", targetTable: "panels", targetId: panelId });
  revalidateMemberPaths();
}
