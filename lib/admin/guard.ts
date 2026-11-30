import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/admin/access";

/**
 * First line of every admin Server Action. The middleware only checks that someone is signed
 * in, and an action can be called directly (it's a POST), so each action checks for itself:
 * a signed-in account on the admin list (security/REPORT.md, S-03). Photo uploads and deletes
 * go to R2, where no database rule can stop them, so this check is the only gate there.
 * Throws for anyone else; a real admin never sees it.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !(await isAdmin(supabase))) throw new Error("You don't have admin access.");
  return supabase;
}
