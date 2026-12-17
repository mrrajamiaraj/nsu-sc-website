import { readState, type LaunchState } from "./state.ts";

/**
 * Reads the launch row straight from the database's public function, with the visitor key (no
 * supabase-js, so the middleware stays small). Returns the state and how far this machine's
 * clock is from the database's, or null if it can't be read.
 */
export async function fetchLaunch(timeoutMs = 2500): Promise<{ state: LaunchState; clockOffset: number } | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeoutMs);
  try {
    const sent = Date.now();
    const res = await fetch(`${url}/rest/v1/rpc/launch_state`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: "{}",
      cache: "no-store",
      signal: abort.signal,
    });
    const received = Date.now();
    if (!res.ok) return null;
    const raw = (await res.json()) as { server_now?: string };
    const state = readState(raw);
    const serverNow = Date.parse(raw?.server_now ?? "");
    if (!state) return null;
    return { state, clockOffset: Number.isNaN(serverNow) ? 0 : serverNow - (sent + received) / 2 };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
