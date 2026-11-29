"use server";

import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/auth";
import { isAdmin, safeNext } from "@/lib/admin/access";
import { ADMIN_HINT_COOKIE, ADMIN_HINT_OPTIONS, INACTIVITY_COOKIE, INACTIVITY_LIMIT_MS, hardenCookie } from "@/lib/supabase/cookies";

export type LoginState = {
  error?: string;
  fieldErrors?: { email?: string; password?: string };
  /** Seconds until the next try is allowed. */
  retryAfter?: number;
};

const MISSING = new Set(["PGRST202", "42883"]);
const minutes = (s: number) => {
  const m = Math.max(1, Math.ceil(s / 60));
  return `${m} minute${m === 1 ? "" : "s"}`;
};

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
    return { error: `Too many login attempts. Try again in ${minutes(s)}.`, retryAfter: s };
  }
  if (ipWait.error && !MISSING.has(ipWait.error.code ?? "")) console.error("[login] ip check failed:", ipWait.error.message);

  // 5 failed tries on one account -> 15-minute lockout.
  const { data: lockoutRows } = await supabase.rpc("admin_check_lockout");
  const lockedUntil = lockoutRows?.[0]?.locked_until as string | null | undefined;
  if (lockedUntil && new Date(lockedUntil) > new Date()) {
    const s = Math.ceil((new Date(lockedUntil).getTime() - Date.now()) / 1000);
    return { error: `Too many failed attempts. Try again in ${minutes(s)}.`, retryAfter: s };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  await supabase.rpc("admin_record_login_result", { p_success: !error, p_actor_label: email });

  if (error) {
    await supabase.rpc("admin_login_ip_fail", { p_key: key });
    return { fieldErrors: { password: "Wrong email or password." } };
  }

  if (!(await isAdmin(supabase))) {
    await supabase.auth.signOut();
    return { error: "You don't have admin access." };
  }

  const cookieStore = await cookies();
  cookieStore.set(INACTIVITY_COOKIE, String(Date.now()), hardenCookie({ maxAge: INACTIVITY_LIMIT_MS / 1000 }));
  cookieStore.set(ADMIN_HINT_COOKIE, "1", ADMIN_HINT_OPTIONS);

  redirect(safeNext(formData.get("next")) ?? "/admin");
}
