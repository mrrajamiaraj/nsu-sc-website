import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { hardenCookie } from "@/lib/supabase/cookies";

/**
 * An applicant's password is kept when the confirmation link is opened in the browser that sent
 * the request. In any other browser the owner of the mailbox chooses a password there
 * (/admin/reset-password), and the earlier one is replaced with a random one.
 */
const REQUEST_COOKIE = "nsusc_request";

/** Long enough to be unguessable, short enough for bcrypt, with every kind of character. */
export const randomPassword = () => `${randomBytes(32).toString("base64url")}aA1!`;

/** This browser made the account, with a password it knows. */
export async function rememberRequest(userId: string) {
  (await cookies()).set(REQUEST_COOKIE, userId, hardenCookie({ maxAge: 60 * 60 * 24 * 7 }));
}

/**
 * Called once the link has signed the owner in. "kept": the password is theirs. "choose": it was
 * replaced (which also signs out every other session). null: it couldn't be replaced, so nobody
 * stays signed in; "Forgot password" still works.
 */
export async function claimAccount(supabase: SupabaseClient, userId: string): Promise<"kept" | "choose" | null> {
  const store = await cookies();
  const own = store.get(REQUEST_COOKIE)?.value === userId;
  store.delete(REQUEST_COOKIE);
  if (own) return "kept";
  const { error } = await supabase.auth.updateUser({ password: randomPassword() });
  if (!error) return "choose";
  console.error("[claim] password not replaced:", error.message);
  await supabase.auth.signOut({ scope: "local" });
  return null;
}
