import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin/session";
import { mirrorStatus, writeMirror } from "@/lib/launch/edge-config";
import { fetchLaunch } from "@/lib/launch/read";
import { gateDisabled } from "@/lib/launch/server";
import { modeAt } from "@/lib/launch/state";
import { INACTIVITY_COOKIE, inactivityCookie } from "@/lib/supabase/cookies";
import type { LaunchEvent, LaunchStatus, Screens } from "@/lib/launch/control";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

const NO_STORE = { "Cache-Control": "no-store" };
const refused = () => NextResponse.json({ error: "Only the Super Admin can see this." }, { status: 403, headers: NO_STORE });

async function operator() {
  const session = await getAdminSession();
  return session.gate === "ok" && session.access?.superAdmin ? session.supabase : null;
}

/**
 * What Launch Control watches: open screens, history and the gate's copy. A plain request and
 * not a server action, because actions wait in line and this must never be ahead of ABORT.
 */
export async function GET() {
  const supabase = await operator();
  if (!supabase) return refused();
  const [screens, events, now] = await Promise.all([
    supabase.rpc("launch_screens"),
    supabase.from("site_launch_events").select("id, action, mode_before, mode_after, target_at, launch_at, screens, admin_name, created_at").order("created_at", { ascending: false }).limit(30),
    fetchLaunch(),
  ]);
  const status: LaunchStatus = {
    screens: (screens.data as Screens | null) ?? null,
    events: (events.data as LaunchEvent[] | null) ?? [],
    mirror: now ? await mirrorStatus(now.state) : "error",
    counting: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    previewReady: (process.env.PREVIEW_SECRET ?? "").length >= 16,
    gateOff: gateDisabled(),
    clockGap: Math.round(now?.clockOffset ?? 0),
  };
  const response = NextResponse.json(status, { headers: NO_STORE });
  // While a countdown is up, watching it counts as being here: the operator may not touch the
  // screen for an hour, and GO LIVE must still work.
  if (now && modeAt(now.state, Date.now() + now.clockOffset) !== "live") response.cookies.set(INACTIVITY_COOKIE, String(Date.now()), inactivityCookie());
  return response;
}

/** Copies the database's state to the gate's copy again. It can only ever repeat the database. */
export async function POST(request: NextRequest) {
  // Admin session cookies are SameSite=Lax already; this also refuses another site's request.
  if (request.headers.get("origin") !== request.nextUrl.origin && request.headers.get("sec-fetch-site") !== "same-origin") return refused();
  if (!(await operator())) return refused();
  const now = await fetchLaunch();
  const ok = now ? await writeMirror(now.state) : false;
  return NextResponse.json({ ok }, { status: ok ? 200 : 502, headers: NO_STORE });
}
