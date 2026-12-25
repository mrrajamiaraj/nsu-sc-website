import { NextResponse, type NextRequest } from "next/server";
import { adminGate } from "@/lib/admin/guard";
import { sameOrigin } from "@/lib/same-origin";
import { INACTIVITY_COOKIE, inactivityCookie } from "@/lib/supabase/cookies";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };

// Asked by public pages after they load, and only when the readable admin hint cookie is
// there: is this browser signed in as an admin? The pages themselves never read cookies on the
// server, so they stay static. Answers yes/no and nothing else. Only an admin past the
// authenticator-app step (aal2) who hasn't been away too long counts.
export async function GET() {
  return NextResponse.json({ admin: (await adminGate()) === "ok" }, { headers: NO_STORE });
}

// "Still here": sent by the admin while someone is typing or clicking (ActivityPing), so writing
// one long story doesn't count as being away.
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ admin: false }, { status: 403, headers: NO_STORE });
  if ((await adminGate()) !== "ok") return NextResponse.json({ admin: false }, { status: 401, headers: NO_STORE });
  const response = NextResponse.json({ admin: true }, { headers: NO_STORE });
  response.cookies.set(INACTIVITY_COOKIE, String(Date.now()), inactivityCookie());
  return response;
}
