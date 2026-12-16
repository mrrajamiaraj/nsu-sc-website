import { fetchLaunch } from "@/lib/launch/read";
import type { LaunchState } from "@/lib/launch/state";

/**
 * The launch row for pages and /api/launch/state, kept for one second per server instance: a
 * hall full of phones checking at once becomes one database read a second. Only the row is
 * reused; the time sent with it is always worked out fresh.
 */
const KEEP_MS = 1000;
type Held = { state: LaunchState; clockOffset: number; at: number };
let held: Held | null = null;
let reading: Promise<Held | null> | null = null;

export async function launchNow(): Promise<{ state: LaunchState; serverNow: number } | null> {
  if (!held || Date.now() - held.at > KEEP_MS) {
    reading ??= fetchLaunch()
      .then((r) => {
        // A failed read keeps the last good one: a blip must not change what people see.
        if (r) held = { ...r, at: Date.now() };
        return held;
      })
      .finally(() => {
        reading = null;
      });
    await reading;
  }
  return held ? { state: held.state, serverNow: Date.now() + held.clockOffset } : null;
}

/** After an admin changes it, the same instance answers with the new row at once. */
export function forgetLaunch() {
  held = null;
}

export const gateDisabled = () => process.env.LAUNCH_GATE_DISABLED === "1";
