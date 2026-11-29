"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/audit";
import { ADMIN_HINT_COOKIE, INACTIVITY_COOKIE } from "@/lib/supabase/cookies";

export async function logoutAction() {
  const supabase = await createClient();
  await logAuditEvent(supabase, { action: "LOGOUT" });
  await supabase.auth.signOut();

  const cookieStore = await cookies();
  cookieStore.delete(INACTIVITY_COOKIE);
  cookieStore.delete(ADMIN_HINT_COOKIE);

  redirect("/admin/login");
}
