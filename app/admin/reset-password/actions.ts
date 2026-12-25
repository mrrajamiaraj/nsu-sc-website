"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAdminSession } from "@/lib/admin/session";
import { resetPasswordSchema } from "@/lib/validation/auth";
import { logAuditEvent } from "@/lib/audit";
import { LEAKED_PASSWORD, isLeakedPassword } from "@/lib/leaked-password";

export async function updatePasswordAction(_prevState: { error?: string } | undefined, formData: FormData) {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  // A session left open too long can't be used to change the password.
  if (!(await getAdminSession()).user) return { error: "This link has expired. Ask for a new one with Forgot password." };
  if (await isLeakedPassword(parsed.data.password)) return { error: LEAKED_PASSWORD };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error?.code === "insufficient_aal") return { error: "Enter the code from your authenticator app first, then choose a password." };
  if (error) {
    return { error: error.message };
  }

  await logAuditEvent(supabase, { action: "PASSWORD_RESET" });
  redirect("/admin/login");
}
