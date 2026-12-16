"use server";

import { cookies } from "next/headers";
import { requireSuperAdmin, isStepUp } from "@/lib/admin/guard";
import { writeMirror } from "@/lib/launch/edge-config";
import { forgetLaunch } from "@/lib/launch/server";
import { PREVIEW_COOKIE, PREVIEW_HINT_COOKIE, PREVIEW_MS, makePreview } from "@/lib/launch/preview";
import { isoTime, readState } from "@/lib/launch/state";
import type { LaunchResult, LaunchSettings } from "@/lib/launch/control";

/**
 * Launch Control (Super Admin only). The database functions in supabase/migrations/0041 make
 * every change, on their own clock, and write the history and the audit log. GO LIVE and Reset
 * also need the authenticator code entered in the last 15 minutes.
 */
const superAdmin = (fresh: boolean) => requireSuperAdmin({ freshMfa: fresh });

type Db = { rpc: (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }> };

async function change(db: Db, fn: string, args?: Record<string, unknown>): Promise<LaunchResult> {
  const { data, error } = await db.rpc(fn, args);
  if (error) {
    if (error.code === "PGRST202") return { error: "Launch Night isn't in the database yet (supabase/migrations/0041)." };
    if (error.code === "23514") return { error: "Something in these settings is out of range. Check the countdown length and the texts." };
    return { error: error.message };
  }
  forgetLaunch();
  const state = readState(data);
  if (!state) return { error: "The database answered with something unexpected. Reload the page." };
  // The gate's copy next. At most a second and a half of waiting: the next press (ABORT) comes
  // after this answer, and the panel writes the copy again if it's behind.
  await Promise.race([writeMirror(state), new Promise((r) => setTimeout(r, 1500))]);
  return { state };
}

/** Lifting the safety cover: checks the code is recent now, not at the moment of pressing. */
export async function armLaunch(): Promise<LaunchResult> {
  const r = await superAdmin(true);
  if (isStepUp(r)) return r;
  return {};
}

export async function goLive(): Promise<LaunchResult> {
  const r = await superAdmin(true);
  if (isStepUp(r)) return r;
  return change(r.supabase, "launch_go");
}

/** No fresh code here: stopping must never wait for a phone. */
export async function abortLaunch(): Promise<LaunchResult> {
  const r = await superAdmin(false);
  if (isStepUp(r)) return r;
  return change(r.supabase, "launch_abort");
}

export async function resetLaunch(targetAt: string | null): Promise<LaunchResult> {
  const r = await superAdmin(true);
  if (isStepUp(r)) return r;
  const target = targetAt === null ? null : isoTime(targetAt);
  if (targetAt !== null && !target) return { error: "That date and time can't be read." };
  return change(r.supabase, "launch_reset", { p_target_at: target });
}

export async function rehearseLaunch(): Promise<LaunchResult> {
  const r = await superAdmin(false);
  if (isStepUp(r)) return r;
  return change(r.supabase, "launch_rehearse");
}

export async function saveLaunchSettings(s: LaunchSettings): Promise<LaunchResult> {
  const r = await superAdmin(false);
  if (isStepUp(r)) return r;
  const target = isoTime(s.targetAt);
  if (!target) return { error: "Choose a date and time." };
  if (!Number.isInteger(s.countdownSeconds) || s.countdownSeconds < 5 || s.countdownSeconds > 30) return { error: "The countdown can be 5 to 30 seconds." };
  if (![s.headline, s.subline, s.eventLine].every((t) => typeof t === "string" && t.trim())) return { error: "The three texts can't be empty." };
  return change(r.supabase, "launch_update_settings", {
    p_target_at: target,
    p_countdown_seconds: s.countdownSeconds,
    p_headline: s.headline,
    p_subline: s.subline,
    p_event_line: s.eventLine,
    p_auto_launch: s.autoLaunch === true,
    p_stage_sound: s.stageSound === true,
  });
}

/** Lets this browser see the real site behind the countdown, for 24 hours. */
export async function startPreview(): Promise<LaunchResult> {
  const r = await superAdmin(false);
  if (isStepUp(r)) return r;
  const secret = process.env.PREVIEW_SECRET;
  if (!secret || secret.length < 16) return { error: "Preview isn't set up: add PREVIEW_SECRET (a long random text) to the site's settings on Vercel." };
  const jar = await cookies();
  const base = { path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: PREVIEW_MS / 1000 } as const;
  jar.set(PREVIEW_COOKIE, await makePreview(secret, Date.now()), { ...base, httpOnly: true });
  jar.set(PREVIEW_HINT_COOKIE, "1", base);
  return {};
}
