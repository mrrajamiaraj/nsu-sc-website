import { readState, type GateState, type LaunchState } from "./state.ts";

/**
 * The optional copy of the launch in Vercel Edge Config, which lets the gate (lib/launch/gate.ts)
 * answer without asking the database. The database stays the source of truth: if the copy is
 * missing the gate reads the database, and Launch Control shows when the two disagree.
 * Server only: VERCEL_API_TOKEN can change the Vercel account.
 */
export type MirrorStatus = "off" | "synced" | "behind" | "error";

const same = (a: GateState, b: GateState) =>
  a.mode === b.mode && a.target_at === b.target_at && a.launch_at === b.launch_at && a.countdown_seconds === b.countdown_seconds && a.auto_launch === b.auto_launch;

const ready = () => Boolean(process.env.EDGE_CONFIG && process.env.EDGE_CONFIG_ID && process.env.VERCEL_API_TOKEN);

/** Whether the gate's copy says the same as the database. "off" when the gate doesn't use one. */
export async function mirrorStatus(state: LaunchState): Promise<MirrorStatus> {
  if (!process.env.EDGE_CONFIG) return "off";
  if (!ready()) return "error";
  try {
    const url = new URL(process.env.EDGE_CONFIG);
    url.pathname += "/item/launch";
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(2500) });
    if (res.status === 404) return "behind";
    if (!res.ok) return "error";
    const copy = readState(await res.json());
    return copy && same(copy, state) ? "synced" : "behind";
  } catch {
    return "error";
  }
}

/** Writes the copy (two tries). Never throws: a failed copy must not undo a launch. */
export async function writeMirror(state: LaunchState): Promise<boolean> {
  if (!ready()) return false;
  const { mode, target_at, launch_at, countdown_seconds, auto_launch, updated_at } = state;
  const team = process.env.VERCEL_TEAM_ID ? `?teamId=${encodeURIComponent(process.env.VERCEL_TEAM_ID)}` : "";
  for (let i = 0; i < 2; i++) {
    try {
      const res = await fetch(`https://api.vercel.com/v1/edge-config/${process.env.EDGE_CONFIG_ID}/items${team}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${process.env.VERCEL_API_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({ items: [{ operation: "upsert", key: "launch", value: { mode, target_at, launch_at, countdown_seconds, auto_launch, updated_at } }] }),
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) return true;
    } catch {
      // Try once more, then leave it to the panel's "out of sync" warning.
    }
  }
  return false;
}
