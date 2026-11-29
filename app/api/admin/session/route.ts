import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/admin/access";
import { INACTIVITY_COOKIE, INACTIVITY_LIMIT_MS } from "@/lib/supabase/cookies";

export const dynamic = "force-dynamic";

// Asked by public pages after they load, and only when the readable admin hint cookie is
// there: is this browser signed in as an admin? The pages themselves never read cookies on the
// server, so they stay static. Answers yes/no and nothing else.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const lastActive = Number((await cookies()).get(INACTIVITY_COOKIE)?.value ?? 0);
  const fresh = !lastActive || Date.now() - lastActive <= INACTIVITY_LIMIT_MS;
  const admin = Boolean(user) && fresh && (await isAdmin(supabase));

  return NextResponse.json({ admin }, { headers: { "Cache-Control": "private, no-store" } });
}
