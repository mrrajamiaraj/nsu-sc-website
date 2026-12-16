import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { fetchLaunch } from "@/lib/launch/read";
import { modeAt, readState, type GateState } from "@/lib/launch/state";
import { LAUNCHED_COOKIE, PREVIEW_COOKIE, checkPreview } from "@/lib/launch/preview";

/**
 * Launch Night's gate, run by middleware.ts on public pages: while the countdown is up, every
 * page shows /launch (the address stays the same). Once live it only reads a flag kept in memory.
 *
 * Where the flag comes from: the Edge Config mirror (about a millisecond) when EDGE_CONFIG is
 * set, else the database. Either is kept 5 seconds per instance. If neither answers, the last
 * known state stands; with none known, the site shows as normal rather than breaking.
 */
const FRESH_MS = 5_000;
/** A live site may answer from a copy this old while a new one is fetched behind it. */
const STALE_MS = 60_000;

let held: { state: GateState | null; at: number; direct: boolean } | null = null;

async function fromEdgeConfig(): Promise<GateState | null> {
  const connection = process.env.EDGE_CONFIG;
  if (!connection) return null;
  try {
    const url = new URL(connection);
    url.pathname += "/item/launch";
    const res = await fetch(url, { cache: "no-store" });
    return res.ok ? readState(await res.json()) : null;
  } catch {
    return null;
  }
}

async function refresh(direct = false): Promise<GateState | null> {
  const mirror = direct ? null : await fromEdgeConfig();
  const next = mirror ?? (await fetchLaunch(1500))?.state ?? null;
  held = { state: next ?? held?.state ?? null, at: Date.now(), direct: !mirror };
  return held.state;
}

const isLive = (state: GateState | null, now: number) => !state || modeAt(state, now) === "live";

async function current(event: NextFetchEvent, now: number): Promise<GateState | null> {
  if (held) {
    const age = now - held.at;
    if (age < FRESH_MS) return held.state;
    if (age < STALE_MS && isLive(held.state, now)) {
      event.waitUntil(refresh());
      return held.state;
    }
  }
  return refresh();
}

export async function launchGate(request: NextRequest, event: NextFetchEvent): Promise<NextResponse> {
  // The emergency switch: the normal site for everyone, whatever the database says.
  if (process.env.LAUNCH_GATE_DISABLED === "1") return NextResponse.next();
  // Forms being sent, and anything that isn't a page view, pass through.
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();

  const now = Date.now();
  let state = await current(event, now);
  if (isLive(state, now)) return NextResponse.next();

  // This visitor's screen saw the launch, but our copy says otherwise: the mirror can lag a few
  // seconds behind the database, so ask the database itself (at most once a second).
  if (request.cookies.has(LAUNCHED_COOKIE) && !(held?.direct && now - held.at < 1000)) {
    state = await refresh(true);
    if (isLive(state, Date.now())) return NextResponse.next();
  }

  if (await checkPreview(request.cookies.get(PREVIEW_COOKIE)?.value, process.env.PREVIEW_SECRET, now)) {
    const response = NextResponse.next();
    response.headers.set("x-launch-gate", "preview");
    return response;
  }

  const url = request.nextUrl.clone();
  url.pathname = "/launch";
  url.search = "";
  const response = NextResponse.rewrite(url);
  response.headers.set("x-launch-gate", "countdown");
  return response;
}
