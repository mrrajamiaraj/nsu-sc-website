"use server";

import { requireTeam } from "@/lib/admin/guard";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/data/cache";
import { createClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/audit";
import { deleteImage, uploadImage } from "@/lib/storage";
import { OFFICIAL_ROLES, type OfficialRole } from "@/lib/types";

// A squad's officials (team_officials, docs/proposals/team-officials.sql). A club member is
// linked by id, so their name and photo always come from Admin > Members; only someone outside
// the club gets a name and photo here.

type Result = { error?: string; success?: boolean };

function revalidateOfficials(teamId: string) {
  revalidateTag(TAGS.teams);
  revalidatePath(`/admin/dashboard/teams/${teamId}/edit`);
  revalidatePath("/teams/[teamId]", "page");
  revalidatePath("/teams");
}

const roleOf = (value: FormDataEntryValue | null): OfficialRole | null =>
  OFFICIAL_ROLES.includes(value as OfficialRole) ? (value as OfficialRole) : null;

export async function addOfficial(teamId: string, _prev: Result | undefined, formData: FormData): Promise<Result> {
  await requireTeam(teamId);
  const role = roleOf(formData.get("role"));
  if (!role) return { error: "Choose a role." };
  const memberId = String(formData.get("memberId") ?? "").trim() || null;
  const outsider = formData.get("outsider") === "on";
  const name = String(formData.get("name") ?? "").trim();

  const supabase = await createClient();
  const { data: last } = await supabase.from("team_officials").select("sort_order").eq("team_id", teamId).order("sort_order", { ascending: false }).limit(1).maybeSingle();
  const row: Record<string, unknown> = { team_id: teamId, role, sort_order: ((last?.sort_order as number | undefined) ?? 0) + 1 };

  if (!outsider) {
    if (!memberId) return { error: "Pick a member from the list." };
    row.member_id = memberId;
  } else {
    if (name.length < 2) return { error: "Enter the official's name." };
    row.name = name;
    const file = formData.get("photo") as File | null;
    if (file && file.size > 0) {
      try {
        row.photo = await uploadImage("officials", file);
      } catch (err) {
        return { error: err instanceof Error ? err.message : "Image upload failed." };
      }
    }
  }

  const { data, error } = await supabase.from("team_officials").insert(row).select("id").single();
  if (error) {
    if (row.photo) await deleteImage(row.photo as string, "officials");
    return { error: error.code === "23505" ? "That member is already an official of this squad." : error.message };
  }
  await logAuditEvent(supabase, { action: "CREATE", targetTable: "team_officials", targetId: data.id as string });
  revalidateOfficials(teamId);
  return { success: true };
}

export async function setOfficialRole(teamId: string, id: string, formData: FormData) {
  await requireTeam(teamId);
  const role = roleOf(formData.get("role"));
  if (!role) return;
  const supabase = await createClient();
  const { error } = await supabase.from("team_officials").update({ role }).eq("id", id).eq("team_id", teamId);
  if (error) throw new Error(error.message);
  await logAuditEvent(supabase, { action: "UPDATE", targetTable: "team_officials", targetId: id });
  revalidateOfficials(teamId);
}

/** Saves the order shown in the editor (ids top to bottom). */
export async function reorderOfficials(teamId: string, ids: string[]) {
  await requireTeam(teamId);
  const supabase = await createClient();
  for (let index = 0; index < ids.length; index++) {
    const { error } = await supabase.from("team_officials").update({ sort_order: index + 1 }).eq("id", ids[index]).eq("team_id", teamId);
    if (error) throw new Error(error.message);
  }
  await logAuditEvent(supabase, { action: "REORDER", targetTable: "team_officials", targetId: teamId });
  revalidateOfficials(teamId);
}

export async function removeOfficial(teamId: string, id: string) {
  await requireTeam(teamId, "delete");
  const supabase = await createClient();
  // The deleted row itself, so only an official of this squad can take a photo with them.
  const { data: gone, error } = await supabase.from("team_officials").delete().eq("id", id).eq("team_id", teamId).select("photo, member_id");
  if (error) throw new Error(error.message);
  const data = gone?.[0];
  if (!data) return;
  // An outsider's own photo goes with them; a member's photo belongs to the member.
  if (!data.member_id && data.photo) await deleteImage(data.photo as string, "officials");
  await logAuditEvent(supabase, { action: "DELETE", targetTable: "team_officials", targetId: id });
  revalidateOfficials(teamId);
}
