"use server";

import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/auth";
import { isAdmin, safeNext } from "@/lib/admin/access";
import { ADMIN_HINT_COOKIE, ADMIN_HINT_OPTIONS, INACTIVITY_COOKIE, INACTIVITY_LIMIT_MS, hardenCookie } from "@/lib/supabase/cookies";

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

const MISSING = new Set(["PGRST202", "42883"]);
const minutes = (s: number) => {
  const m = Math.max(1, Math.ceil(s / 60));
  return `${m} minute${m === 1 ? "" : "s"}`;
};

// Honorifics and common first parts that aren't what anyone is called ("Md. Rahim" → "Rahim").
const PREFIXES = new Set(["md", "mohammad", "mohammed", "muhammad", "mohd", "mr", "mrs", "ms", "dr", "sk", "syed", "s"]);

/** The admin's first name from their member record (matched by email) or their account, else null. */
async function firstName(supabase: SupabaseClient, user: User | null, email: string): Promise<string | null> {
  // ilike without wildcards: escape \, % and _ so the email matches only itself (any letter case).
  const pattern = email.replace(/[\\%_]/g, (c) => `\\${c}`);
  const { data } = await supabase.from("members").select("name").ilike("email", pattern).limit(1);
  const meta = user?.user_metadata ?? {};
  const full = (data?.[0]?.name as string | undefined) ?? (meta.first_name as string | undefined) ?? (meta.full_name as string | undefined) ?? (meta.name as string | undefined);
  const word = full
    ?.split(/\s+/)
    .map((w) => w.trim())
    .find((w) => w && !PREFIXES.has(w.replace(/\.$/, "").toLowerCase()));
  if (!word) return null;
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

// The visitor's address as Vercel reports it, hashed: only the hash is stored.
async function ipKey() {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return createHash("sha256").update(`nsusc-admin-login:${ip}`).digest("hex");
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
  const supabase = await createClient();
  const key = await ipKey();

  // 5 failed tries from one address in 10 minutes -> wait (admin_login_ip_wait, admin-access.sql).
  const ipWait = await supabase.rpc("admin_login_ip_wait", { p_key: key });
  if (!ipWait.error && Number(ipWait.data) > 0) {
    const s = Number(ipWait.data);
    return { error: `Too many attempts. Try again in ${minutes(s)}.`, kind: "wait", retryAfter: s };
  }
  if (ipWait.error && !MISSING.has(ipWait.error.code ?? "")) console.error("[login] ip check failed:", ipWait.error.message);

  // 5 failed tries on one account -> 15-minute lockout.
  const { data: lockoutRows } = await supabase.rpc("admin_check_lockout");
  const lockedUntil = lockoutRows?.[0]?.locked_until as string | null | undefined;
  if (lockedUntil && new Date(lockedUntil) > new Date()) {
    const s = Math.ceil((new Date(lockedUntil).getTime() - Date.now()) / 1000);
    return { error: `Too many attempts. Try again in ${minutes(s)}.`, kind: "wait", retryAfter: s };
  }

  const { data: signedIn, error } = await supabase.auth.signInWithPassword({ email, password });
  await supabase.rpc("admin_record_login_result", { p_success: !error, p_actor_label: email });

  if (error) {
    await supabase.rpc("admin_login_ip_fail", { p_key: key });
    return { error: "Wrong email or password.", kind: "wrong" };
  }

  if (!(await isAdmin(supabase))) {
    await supabase.auth.signOut();
    return { error: "You don't have admin access.", kind: "denied" };
  }

  const cookieStore = await cookies();
  cookieStore.set(INACTIVITY_COOKIE, String(Date.now()), hardenCookie({ maxAge: INACTIVITY_LIMIT_MS / 1000 }));
  cookieStore.set(ADMIN_HINT_COOKIE, "1", ADMIN_HINT_OPTIONS);

  // The page plays its "welcome" moment, then navigates (a full load, so it carries the new cookies).
  return { ok: { firstName: await firstName(supabase, signedIn.user, email), next: safeNext(formData.get("next")) ?? "/admin" } };
}
