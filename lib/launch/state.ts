/**
 * Launch Night: what the stored launch row means at a given moment. Pure (no imports), so the
 * middleware, the server, the browser and the node tests all use this one copy. Mirrors
 * private.launch_mode() in supabase/migrations/0041.
 */

export type LaunchMode = "hold" | "standby" | "launching" | "live";

export interface LaunchState {
  mode: LaunchMode;
  target_at: string;
  countdown_seconds: number;
  hold_started_at: string | null;
  launch_started_at: string | null;
  launch_at: string | null;
  auto_launch: boolean;
  stage_sound: boolean;
  headline: string;
  subline: string;
  event_line: string;
  rehearsal_at: string | null;
  launch_count: number;
  updated_at: string;
}

/** The part the gate needs (also what the Edge Config mirror holds). */
export type GateState = Pick<LaunchState, "mode" | "target_at" | "launch_at" | "countdown_seconds" | "auto_launch">;

export const LAUNCH_DEFAULTS: LaunchState = {
  mode: "hold",
  target_at: "2026-12-19T14:00:00.000Z", // 8:00 PM in Dhaka
  countdown_seconds: 10,
  hold_started_at: null,
  launch_started_at: null,
  launch_at: null,
  auto_launch: false,
  stage_sound: true,
  headline: "Going live",
  subline: "At the AGM",
  event_line: "Saturday 19 December · 8:00 PM · North South University",
  rehearsal_at: null,
  launch_count: 0,
  updated_at: "1970-01-01T00:00:00.000Z",
};

const MODES: readonly string[] = ["hold", "standby", "launching", "live"];

/** Postgres and Realtime may write "2026-12-19 14:00:00+00", which Safari can't read. */
export function isoTime(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  const text = value.trim().replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00");
  const ms = Date.parse(text);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

/** A row from the RPC, Realtime or Edge Config, checked; null when it isn't a launch row. */
export function readState(raw: unknown): LaunchState | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const target = isoTime(r.target_at);
  if (typeof r.mode !== "string" || !MODES.includes(r.mode) || !target) return null;
  const d = LAUNCH_DEFAULTS;
  const text = (v: unknown, fallback: string) => (typeof v === "string" && v.trim() ? v : fallback);
  const seconds = Number(r.countdown_seconds);
  return {
    mode: r.mode as LaunchMode,
    target_at: target,
    countdown_seconds: seconds >= 5 && seconds <= 30 ? Math.round(seconds) : d.countdown_seconds,
    hold_started_at: isoTime(r.hold_started_at),
    launch_started_at: isoTime(r.launch_started_at),
    launch_at: isoTime(r.launch_at),
    auto_launch: r.auto_launch === true,
    stage_sound: r.stage_sound !== false,
    headline: text(r.headline, d.headline),
    subline: text(r.subline, d.subline),
    event_line: text(r.event_line, d.event_line),
    rehearsal_at: isoTime(r.rehearsal_at),
    launch_count: Number(r.launch_count) || 0,
    updated_at: isoTime(r.updated_at) ?? d.updated_at,
  };
}

/** When the site goes live, once that's decided (a running launch, or auto-launch); else null. */
export function launchAt(s: GateState): number | null {
  if (s.mode === "launching") return s.launch_at ? Date.parse(s.launch_at) : null;
  if (s.mode !== "live" && s.auto_launch) return Date.parse(s.target_at);
  return null;
}

/** What visitors should see at `now` (ms, on the database clock). */
export function modeAt(s: GateState, now: number): LaunchMode {
  if (s.mode === "live") return "live";
  const at = launchAt(s);
  if (at !== null) {
    if (now >= at) return "live";
    if (s.mode === "launching" || now >= at - s.countdown_seconds * 1000) return "launching";
  }
  return now >= Date.parse(s.target_at) ? "standby" : "hold";
}

/** When modeAt() next changes by itself (the clock reaching a mark), or null. */
export function nextChange(s: GateState, now: number): number | null {
  const at = launchAt(s);
  const marks = [Date.parse(s.target_at), ...(at !== null ? [at, at - s.countdown_seconds * 1000] : [])];
  const ahead = marks.filter((m) => m > now);
  return s.mode === "live" || ahead.length === 0 ? null : Math.min(...ahead);
}

export interface Parts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** The clock's digits. Rounded up, so it shows 00:00:00:01 until the very moment of zero. */
export function partsUntil(target: number, now: number): Parts {
  const s = Math.max(0, Math.ceil((target - now) / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
}

/** How many of the ten floodlight banks are on when the count shows `n` of `total`. */
export const banksLit = (n: number, total: number) => Math.min(10, Math.max(0, Math.ceil((10 * (total - n + 1)) / total)));

// ---- Clock sync

export interface Sample {
  offset: number;
  rtt: number;
}

/** One reading: the server's clock against the middle of the round trip. */
export const sample = (sent: number, received: number, serverNow: number): Sample => ({
  offset: serverNow - (sent + received) / 2,
  rtt: received - sent,
});

/** The average offset of the quick answers (a slow one says little about the clock). */
export function bestOffset(samples: Sample[]): number | null {
  if (samples.length === 0) return null;
  const fastest = Math.min(...samples.map((s) => s.rtt));
  const good = samples.filter((s) => s.rtt <= fastest * 1.5 + 20);
  return good.reduce((sum, s) => sum + s.offset, 0) / good.length;
}

// ---- Dates, in Dhaka

export const DHAKA = "Asia/Dhaka";

/** "in 3 days 4 hours", "in 12 minutes", "12 minutes ago". */
export function inWords(target: number, now: number): string {
  const past = target <= now;
  const minutes = Math.round(Math.abs(target - now) / 60000);
  const d = Math.floor(minutes / 1440);
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const unit = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const bits = d > 0 ? [unit(d, "day"), h ? unit(h, "hour") : ""] : h > 0 ? [unit(h, "hour"), m ? unit(m, "minute") : ""] : [unit(m, "minute")];
  const words = bits.filter(Boolean).join(" ");
  if (minutes === 0) return "now";
  return past ? `${words} ago` : `in ${words}`;
}

/** The value of a datetime-local field, read as Dhaka time (UTC+6, no daylight saving). */
export function fromDhakaInput(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value)) return null;
  const ms = Date.parse(`${value.length === 16 ? `${value}:00` : value}+06:00`);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}
export const toDhakaInput = (iso: string) => new Date(Date.parse(iso) + 6 * 3600_000).toISOString().slice(0, 16);
