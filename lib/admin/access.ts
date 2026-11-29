import type { SupabaseClient } from "@supabase/supabase-js";

// PostgREST "function not found" / Postgres "undefined function".
const MISSING = new Set(["PGRST202", "42883"]);

/**
 * Whether the signed-in user is on the admin list (public.is_admin(), from
 * docs/proposals/admin-access.sql). Until that SQL has been run the function doesn't exist,
 * and every signed-in account counts as an admin, exactly as before; once it exists, only
 * listed accounts do. Any other error denies access.
 */
export async function isAdmin(supabase: SupabaseClient): Promise<boolean> {
  const { data, error } = await supabase.rpc("is_admin");
  if (!error) return data === true;
  if (MISSING.has(error.code ?? "")) {
    console.warn("[admin] public.is_admin() is missing: run docs/proposals/admin-access.sql to limit admin access to the admin list.");
    return true;
  }
  console.error("[admin] is_admin() failed:", error.message);
  return false;
}

/** Only a same-site path, never another host ("//evil.com", "/\\evil.com") or the login page itself. */
export function safeNext(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  if (raw.startsWith("/admin/login")) return null;
  return raw.slice(0, 512);
}
