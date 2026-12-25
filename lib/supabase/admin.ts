import { createClient } from "@supabase/supabase-js";

/**
 * The Supabase service-role client: bypasses every database rule, so it is kept to jobs no
 * visitor's or admin's own session can do: the login lockout, access requests and invitations,
 * reading admins' emails, and the public counters. Server code only: SUPABASE_SERVICE_ROLE_KEY has no NEXT_PUBLIC_
 * prefix, so it never reaches the browser bundle. Returns null when the key isn't set.
 */
export function serviceClient() {
  if (typeof window !== "undefined") throw new Error("serviceClient() is server-only");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
