import { NextResponse, type NextRequest } from "next/server";
import { gateDisabled, launchNow } from "@/lib/launch/server";
import { serviceClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
// Next would otherwise answer a repeated check-in from its cache and the screen would drop off the count.
export const fetchCache = "force-no-store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const KINDS = ["public", "stage", "rehearsal"];

/**
 * The launch state and the database clock, for every open countdown page: to set its clock, and
 * to catch a change when its live connection is down. With ?s=<random id>&k=<kind> the page also
 * checks in, so Launch Control can count the open screens (nothing about the person is kept).
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const id = q.get("s") ?? "";
  const kind = q.get("k") ?? "";
  if (UUID.test(id) && KINDS.includes(kind)) {
    // Counting screens must never hold up or break the clock.
    await serviceClient()
      ?.rpc("launch_ping", { p_id: id, p_kind: kind, p_linked: q.get("l") === "1" })
      .then(undefined, () => undefined);
  }
  const now = await launchNow();
  if (!now) return NextResponse.json({ error: "Unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const state = gateDisabled() ? { ...now.state, mode: "live" as const } : now.state;
  // Work out the time last, so it's the time this answer leaves.
  const fresh = await launchNow();
  return NextResponse.json({ ...state, server_now: new Date(fresh?.serverNow ?? now.serverNow).toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
