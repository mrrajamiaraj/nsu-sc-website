"use server";

import { createClient } from "@/lib/supabase/server";
import { isAdmin, safeNext } from "@/lib/admin/access";
import { logAuditEvent } from "@/lib/audit";

export type MfaState = {
  error?: string;
  /** A new authenticator to scan (first time only). */
  enrol?: { factorId: string; qr: string; secret: string };
  /** Passed: the page goes here. */
  done?: string;
};

const CODE = /^\d{6}$/;

async function adminSession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !(await isAdmin(supabase))) return null;
  return supabase;
}

/**
 * First time: creates an authenticator-app (TOTP) factor and returns its QR code. Only for an
 * admin with no verified factor yet; adding a second one needs the first (Supabase requires
 * aal2 for that). Unfinished earlier attempts are cleared first.
 */
export async function startEnrolment(): Promise<MfaState> {
  const supabase = await adminSession();
  if (!supabase) return { error: "Sign in again." };
  const { data: factors } = await supabase.auth.mfa.listFactors();
  if (factors?.totp?.length) return { error: "An authenticator app is already set up. Enter its code." };
  for (const f of factors?.all ?? []) {
    if (f.factor_type === "totp" && f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
  }
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `NSUSC admin ${new Date().toISOString().slice(0, 10)}` });
  if (error || !data) return { error: error?.message ?? "Couldn't start the set-up. Try again." };
  return { enrol: { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret } };
}

/** Checks a 6-digit code (setting up, or signing in) and raises the session to aal2. */
export async function verifyCode(_prev: MfaState | undefined, formData: FormData): Promise<MfaState> {
  const supabase = await adminSession();
  if (!supabase) return { error: "Sign in again." };
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");
  if (!CODE.test(code)) return { error: "Enter the 6-digit code from your authenticator app." };

  const enrolling = String(formData.get("factorId") ?? "");
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const factorId = enrolling && (factors?.all ?? []).some((f) => f.id === enrolling) ? enrolling : factors?.totp?.[0]?.id;
  if (!factorId) return { error: "Set up your authenticator app first." };

  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) return { error: /rate|too many/i.test(error.message) ? "Too many tries. Wait a few minutes." : "That code didn't work. Check the time on your phone and try the newest code." };

  await logAuditEvent(supabase, { action: enrolling ? "MFA_ENROLLED" : "MFA_VERIFIED" });
  return { done: safeNext(formData.get("next")) ?? "/admin/dashboard" };
}
