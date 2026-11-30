import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Whether the signed-in user is on the admin list (public.is_admin(), from
 * supabase/migrations/0034). Any error, including the function not existing yet, denies access.
 */
export async function isAdmin(supabase: SupabaseClient): Promise<boolean> {
  const { data, error } = await supabase.rpc("is_admin");
  if (!error) return data === true;
  console.error("[admin] is_admin() failed (has migration 0034 been run?):", error.message);
  return false;
}

/**
 * Only a same-site path, never another host or the login page itself. Browsers drop tabs and
 * newlines and read a backslash as "/", so "/<tab>/evil.com" or "/\evil.com" would leave the
 * site: control characters and backslashes are refused, and the path is resolved the way a
 * browser would and must stay on the same origin (security/REPORT.md, S-04).
 */
export function safeNext(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//")) return null;
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return null;
  const base = "https://nsusc.invalid";
  let url: URL;
  try {
    url = new URL(raw, base);
  } catch {
    return null;
  }
  if (url.origin !== base || url.pathname.startsWith("/admin/login")) return null;
  return raw.slice(0, 512);
}
