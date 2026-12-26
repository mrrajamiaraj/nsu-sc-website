"use server";

import { requireTeam } from "@/lib/admin/guard";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/data/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/audit";
import { uploadImage } from "@/lib/storage";
import { teamSchema } from "@/lib/validation/teams";
import { playerSchema, playerSchemaNoContacts } from "@/lib/validation/players";
import { saveContacts } from "@/lib/contacts";

function parseTeamForm(formData: FormData) {
  return teamSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    nickname: formData.get("nickname") || null,
    achievement: formData.get("achievement") || null,
  });
}

function revalidateTeamPaths(id?: string) {
  // Every cached page that shows this data, not only the paths below.
  revalidateTag(TAGS.teams);
  revalidatePath("/admin/dashboard/teams");
  revalidatePath("/teams");
  revalidatePath("/");
  if (id) revalidatePath(`/teams/${id}`);
}

export async function updateTeamsStats(
  _prevState: { error?: string; success?: boolean } | undefined,
  formData: FormData,
) {
  await requireTeam(null);
  const championships = (formData.get("championships") as string)?.trim();
  const medals = (formData.get("medals") as string)?.trim();
  const winRate = (formData.get("winRate") as string)?.trim();

  if (!championships || !medals || !winRate) return { error: "All three stats are required." };

  const supabase = await createClient();

  const updates: [string, string][] = [
    ["teams_stat_championships", championships],
    ["teams_stat_medals", medals],
    ["teams_stat_win_rate", winRate],
  ];

  for (const [pageKey, content] of updates) {
    const { data, error } = await supabase
      .from("site_content")
      .update({ content, updated_at: new Date().toISOString() })
      .eq("page_key", pageKey)
      .select("page_key");

    if (error) return { error: error.message };
    // The database skips rows the admin may not change without calling it an error.
    if (!data?.length) return { error: "Not saved. These numbers are site content, so changing them needs Site access as well as Teams." };
  }

  await logAuditEvent(supabase, { action: "UPDATE_SITE_CONTENT", targetTable: "site_content", targetId: "teams_stats" });
  revalidateTag(TAGS.site);
  revalidateTeamPaths();
  return { success: true };
}

export async function createTeam(_prevState: { error?: string } | undefined, formData: FormData) {
  await requireTeam(null);
  const parsed = parseTeamForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const supabase = await createClient();

  let bannerImage: string | null = null;
  const file = formData.get("bannerImage") as File | null;
  if (file && file.size > 0) {
    try {
      bannerImage = await uploadImage("teams", file);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Image upload failed." };
    }
  }

  const { data, error } = await supabase
    .from("teams")
    .insert({
      name: parsed.data.name,
      description: parsed.data.description,
      nickname: parsed.data.nickname,
      achievement: parsed.data.achievement,
      banner_image: bannerImage,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await logAuditEvent(supabase, { action: "CREATE_TEAM", targetTable: "teams", targetId: data.id });
  revalidateTeamPaths(data.id);
  redirect(`/admin/dashboard/teams/${data.id}/edit`);
}

export async function updateTeam(id: string, _prevState: { error?: string } | undefined, formData: FormData) {
  await requireTeam(id);
  const parsed = parseTeamForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const supabase = await createClient();
  const updates: Record<string, unknown> = {
    name: parsed.data.name,
    description: parsed.data.description,
    nickname: parsed.data.nickname,
    achievement: parsed.data.achievement,
  };

  const file = formData.get("bannerImage") as File | null;
  if (file && file.size > 0) {
    try {
      updates.banner_image = await uploadImage("teams", file);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Image upload failed." };
    }
  }

  const { error } = await supabase.from("teams").update(updates).eq("id", id);
  if (error) return { error: error.message };

  await logAuditEvent(supabase, { action: "UPDATE_TEAM", targetTable: "teams", targetId: id });
  revalidateTeamPaths(id);
  redirect("/admin/dashboard/teams");
}

export async function deleteTeam(id: string) {
  await requireTeam(id, "delete");
  const supabase = await createClient();
  const { error } = await supabase.from("teams").delete().eq("id", id);
  if (error) throw new Error(error.message);

  await logAuditEvent(supabase, { action: "DELETE_TEAM", targetTable: "teams", targetId: id });
  revalidateTeamPaths(id);
}

const NOT_IN_SQUAD = "This player isn't in this squad any more. Go back to the squad and try again.";

function parsePlayerForm(formData: FormData) {
  // Without Contact details access the form leaves the email out (lib/contacts.ts skips saving it).
  const schema = formData.get("contactsHidden") === "1" ? playerSchemaNoContacts : playerSchema;
  return schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    showContactPublicly: formData.get("showContactPublicly") === "on",
    facebook: formData.get("facebook"),
    position: formData.get("position"),
    bio: formData.get("bio"),
    gender: formData.get("gender") || null,
  });
}

// Email and phone go to contact_details, never onto the player row.
const playerContacts = (data: { email: string; phone?: string | null; showContactPublicly: boolean }) => ({
  email: data.email,
  phone: data.phone || null,
  whatsapp: null,
  showPublicly: data.showContactPublicly,
});

export async function createPlayer(teamId: string, _prevState: { error?: string } | undefined, formData: FormData) {
  await requireTeam(teamId);
  const parsed = parsePlayerForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const supabase = await createClient();

  let photo: string | null = null;
  const file = formData.get("photo") as File | null;
  if (file && file.size > 0) {
    try {
      photo = await uploadImage("players", file);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Image upload failed." };
    }
  }

  const { data: lastPlayer } = await supabase
    .from("players")
    .select("sort_order")
    .eq("team_id", teamId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data, error } = await supabase
    .from("players")
    .insert({
      team_id: teamId,
      name: parsed.data.name,
      facebook: parsed.data.facebook || null,
      position: parsed.data.position,
      bio: parsed.data.bio,
      gender: parsed.data.gender,
      photo,
      sort_order: (lastPlayer?.sort_order ?? -1) + 1,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  const contactError = await saveContacts(supabase, "player", data.id, playerContacts(parsed.data));
  if (contactError) return { error: contactError };

  await logAuditEvent(supabase, { action: "CREATE_PLAYER", targetTable: "players", targetId: data.id });
  revalidateTeamPaths(teamId);
  redirect(`/admin/dashboard/teams/${teamId}/edit`);
}

export async function updatePlayer(
  teamId: string,
  playerId: string,
  _prevState: { error?: string } | undefined,
  formData: FormData,
) {
  await requireTeam(teamId);
  const parsed = parsePlayerForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const supabase = await createClient();
  // requireTeam() checked the squad, so the player has to be in it.
  const { data: player } = await supabase.from("players").select("id").eq("id", playerId).eq("team_id", teamId).maybeSingle();
  if (!player) return { error: NOT_IN_SQUAD };

  const updates: Record<string, unknown> = {
    name: parsed.data.name,
    facebook: parsed.data.facebook || null,
    position: parsed.data.position,
    bio: parsed.data.bio,
    gender: parsed.data.gender,
  };

  const file = formData.get("photo") as File | null;
  if (file && file.size > 0) {
    try {
      updates.photo = await uploadImage("players", file);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Image upload failed." };
    }
  }

  const { data: saved, error } = await supabase.from("players").update(updates).eq("id", playerId).eq("team_id", teamId).select("id");
  if (error) return { error: error.message };
  if (!saved?.length) return { error: NOT_IN_SQUAD };

  const contactError = await saveContacts(supabase, "player", playerId, playerContacts(parsed.data));
  if (contactError) return { error: contactError };

  await logAuditEvent(supabase, { action: "UPDATE_PLAYER", targetTable: "players", targetId: playerId });
  revalidateTeamPaths(teamId);
  redirect(`/admin/dashboard/teams/${teamId}/edit`);
}

export async function deletePlayer(teamId: string, playerId: string) {
  await requireTeam(teamId, "delete");
  const supabase = await createClient();
  const { data: gone, error } = await supabase.from("players").delete().eq("id", playerId).eq("team_id", teamId).select("id");
  if (error) throw new Error(error.message);
  if (!gone?.length) return;

  await logAuditEvent(supabase, { action: "DELETE_PLAYER", targetTable: "players", targetId: playerId });
  revalidateTeamPaths(teamId);
}

export async function reorderPlayers(teamId: string, orderedIds: string[]) {
  await requireTeam(teamId);
  const supabase = await createClient();
  const { error } = await supabase.rpc("reorder_players", { p_team_id: teamId, p_ordered_ids: orderedIds });
  if (error) throw new Error(error.message);

  await logAuditEvent(supabase, { action: "REORDER_PLAYERS", targetTable: "players", targetId: teamId });
  revalidateTeamPaths(teamId);
}
