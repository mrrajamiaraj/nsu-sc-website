"use server";

import { cookies, headers } from "next/headers";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/supabase/admin";
import { loginSchema } from "@/lib/validation/auth";
import { isAdmin, safeNext } from "@/lib/admin/access";
import { clientIp, lockoutKey } from "@/lib/admin/lockout";
import { ADMIN_HINT_COOKIE, ADMIN_HINT_OPTIONS, INACTIVITY_COOKIE, inactivityCookie } from "@/lib/supabase/cookies";

export type LoginState = {
  error?: string;
  /** "wrong": bad email or password (the card shakes); "wait": rate limited; "denied": not on the admin list. */
  kind?: "wrong" | "wait" | "denied";
  fieldErrors?: { email?: string; password?: string };
  /** Seconds until the next try is allowed. */
  retryAfter?: number;
  /** Signed in: the page shows "Welcome, <name>" for a moment, then goes to `next`. */
  ok?: { firstName: string | null; next: string };
};

const minutes = (s: number) => {
  const m = Math.max(1, Math.ceil(s / 60));
  return `${m} minute${m === 1 ? "" : "s"}`;
};

// Honorifics and common first parts that aren't what anyone is called ("Md. Rahim" → "Rahim").
const PREFIXES = new Set(["md", "mohammad", "mohammed", "muhammad", "mohd", "mr", "mrs", "ms", "dr", "sk", "syed", "s"]);

/** The first name from their member record (matched by email) or their account, else null. */
async function firstName(supabase: SupabaseClient, user: User | null, email: string): Promise<string | null> {
  // ilike without wildcards: escape \, % and _ so the email matches only itself (any letter case).
  // Emails are in contact_details, which an admin's own session can't read before the
  // authenticator step (0043): for an admin this gets the server's client.
  const pattern = email.replace(/[\\%_]/g, (c) => `\\${c}`);
  const { data: contact } = await supabase.from("contact_details").select("person_id").eq("person_type", "member").ilike("email", pattern).limit(1);
  const memberId = contact?.[0]?.person_id as string | undefined;
  const { data } = memberId ? await supabase.from("members").select("name").eq("id", memberId).limit(1) : { data: null };
  const meta = user?.user_metadata ?? {};
  const full = (data?.[0]?.name as string | undefined) ?? (meta.first_name as string | undefined) ?? (meta.full_name as string | undefined) ?? (meta.name as string | undefined);
  const word = full
    ?.split(/\s+/)
    .map((w) => w.trim())
    .find((w) => w && !PREFIXES.has(w.replace(/\.$/, "").toLowerCase()));
  if (!word) return null;
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export async function loginAction(_prev: LoginState | undefined, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) {
    const fieldErrors: LoginState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as "email" | "password";
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors };
  }

  const { email, password } = parsed.data;
  const captcha = formData.get("captchaToken");
  const captchaToken = typeof captcha === "string" && captcha ? captcha : undefined;

  // The lockout lives in admin_security, which only the service role can read or change
  // (supabase/migrations/0034). Without the key the server can't enforce it, so it refuses to
  // sign anyone in (except in local development).
  const service = serviceClient();
  if (!service && process.env.NODE_ENV === "production") {
    console.error("[login] SUPABASE_SERVICE_ROLE_KEY is not set: sign-in is disabled until it is.");
    return { error: "Sign-in is temporarily unavailable. Please try again later." };
  }
  const key = lockoutKey(clientIp(await headers()), email);

  // 5 wrong passwords for this (address, email) within 15 minutes -> 15-minute wait.
  if (service) {
    const { data: lockedUntil, error } = await service.rpc("admin_check_lockout", { p_key: key });
    if (error) {
      console.error("[login] lockout check failed:", error.message);
      return { error: "Sign-in is temporarily unavailable. Please try again later." };
    }
    if (lockedUntil && new Date(lockedUntil as string) > new Date()) {
      const s = Math.ceil((new Date(lockedUntil as string).getTime() - Date.now()) / 1000);
      return { error: `Too many attempts. Try again in ${minutes(s)}.`, kind: "wait", retryAfter: s };
    }
  }

  const supabase = await createClient();
  const { data: signedIn, error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });

  // A failed human check isn't a wrong password: say so, and don't count it.
  if (error && /captcha/i.test(error.message)) {
    return { error: "Please complete the \"I'm human\" check and try again." };
  }

  if (service) {
    const { error: recordError } = await service.rpc("admin_record_login_result", {
      p_key: key,
      p_success: !error,
      p_actor_label: email,
      p_user_id: signedIn.user?.id ?? null,
    });
    if (recordError) console.error("[login] lockout record failed:", recordError.message);
  }

  if (error) return { error: "Wrong email or password.", kind: "wrong" };

  const cookieStore = await cookies();
  if (!(await isAdmin(supabase))) {
    // Someone who asked for access goes to the waiting room (their own request, nothing else).
    const { data: request } = await supabase.from("admin_requests").select("id").eq("user_id", signedIn.user!.id).limit(1).maybeSingle();
    if (request) {
      cookieStore.set(INACTIVITY_COOKIE, String(Date.now()), inactivityCookie());
      return { ok: { firstName: await firstName(supabase, signedIn.user, email), next: "/admin/waiting" } };
    }
    await supabase.auth.signOut();
    return { error: "You don't have admin access.", kind: "denied" };
  }

  cookieStore.set(INACTIVITY_COOKIE, String(Date.now()), inactivityCookie());
  cookieStore.set(ADMIN_HINT_COOKIE, "1", ADMIN_HINT_OPTIONS);

  // The password was right; the authenticator-app step comes next (/admin/mfa), then `next`.
  const next = safeNext(formData.get("next")) ?? "/admin";
  return { ok: { firstName: await firstName(service ?? supabase, signedIn.user, email), next: `/admin/mfa?next=${encodeURIComponent(next)}` } };
}
