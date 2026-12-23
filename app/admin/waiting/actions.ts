"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAdminSession } from "@/lib/admin/session";
import { notifyNewRequest } from "@/lib/admin/notify";

export type WaitingState = { error?: string };

/** Requests one account may make in 24 hours (each one emails the Super Admin). */
const PER_DAY = 3;

/** The applicant withdraws their own pending request (the database allows only that change). */
export async function withdrawRequest(id: string): Promise<WaitingState> {
  const { user } = await getAdminSession();
  if (!user) return { error: "Sign in again." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("admin_requests").update({ status: "withdrawn" }).eq("id", id).eq("user_id", user.id).eq("status", "pending").select("id");
  if (error || !data?.length) return { error: "Couldn't withdraw it. It may already be decided." };
  revalidatePath("/admin/waiting");
  return {};
}

/** After a withdrawal or a refusal: ask again, with the same account. */
export async function askAgain(_prev: WaitingState | undefined, formData: FormData): Promise<WaitingState> {
  const { user } = await getAdminSession();
  if (!user) return { error: "Sign in again." };
  const supabase = await createClient();
  const { data: last } = await supabase
    .from("admin_requests")
    .select("email, full_name, member_id, designation, status")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!last) return { error: "Use the request form instead." };
  if (last.status === "pending") return { error: "Your request is already waiting." };
  // Withdrawn requests count too, or withdrawing and asking again would never run out.
  const since = new Date(Date.now() - 24 * 3600_000).toISOString();
  const { count, error: countError } = await supabase.from("admin_requests").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", since);
  if (countError || count === null) {
    console.error("[waiting] requests not counted:", countError?.message ?? "no count");
    return { error: "Couldn't send it. Try again later." };
  }
  if (count >= PER_DAY) return { error: "You've asked a few times today already. Give the Super Admin a day to answer, then ask again." };
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 300);
  const { error } = await supabase.from("admin_requests").insert({
    user_id: user.id,
    email: last.email,
    full_name: last.full_name,
    member_id: last.member_id,
    designation: last.designation,
    reason,
  });
  if (error) return { error: "Couldn't send it. Try again later." };
  await notifyNewRequest({ fullName: last.full_name as string, email: last.email as string, designation: (last.designation as string | null) ?? null, reason });
  revalidatePath("/admin/waiting");
  return {};
}
