"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { bestOffset, modeAt, nextChange, readState, sample, type LaunchMode, type LaunchState, type Sample } from "@/lib/launch/state";
import { useReducedMotion } from "@/lib/motion";

/**
 * One open screen's link to the launch: the state, a clock set to the database's, and whether
 * the live connection is up. Changes arrive over Supabase Realtime the moment they happen; if
 * that drops, the page asks /api/launch/state instead (every 5 seconds around the launch).
 */
export type ScreenKind = "public" | "stage" | "rehearsal";

const SYNC_EVERY = 60_000;
const NEAR = 30 * 60_000;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const randomId = () =>
  crypto.randomUUID?.() ?? "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16));

/** This tab's number for counting screens: the same after a reload, gone with the tab. */
function screenId(): string {
  try {
    const kept = sessionStorage.getItem("nsusc-screen") ?? randomId();
    sessionStorage.setItem("nsusc-screen", kept);
    return kept;
  } catch {
    return randomId();
  }
}

/** The server's clock when the page was written, against this device's when it arrived. */
function firstOffset(serverNow: number): number {
  if (typeof performance === "undefined") return 0;
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  return nav?.responseStart ? serverNow - (performance.timeOrigin + nav.responseStart) : 0;
}

export function useLaunch({ initial, serverNow, kind = null }: { initial: LaunchState; serverNow: number; kind?: ScreenKind | null }) {
  const [state, setState] = useState(initial);
  const [mode, setMode] = useState<LaunchMode>(() => modeAt(initial, serverNow));
  const [linked, setLinked] = useState(false);
  const [synced, setSynced] = useState(false);
  const offset = useRef<number | null>(null);
  const latest = useRef(initial);
  const link = useRef(false);
  const id = useRef("");
  /** Ask now, and settle into the rhythm that fits the connection. */
  const kick = useRef(() => {});

  const now = useCallback(() => Date.now() + (offset.current ?? 0), []);

  const apply = useCallback(
    (next: LaunchState | null) => {
      // An answer that left before the newest change must not undo it.
      if (!next || Date.parse(next.updated_at) < Date.parse(latest.current.updated_at)) return;
      // The kill switch answers "live" without touching the row, so compare the mode as well.
      if (next.updated_at === latest.current.updated_at && next.mode === latest.current.mode) return;
      latest.current = next;
      setState(next);
      setMode(modeAt(next, now()));
    },
    [now],
  );

  const ask = useCallback(async (): Promise<Sample | null> => {
    try {
      const who = kind ? `?s=${id.current}&k=${kind}&l=${link.current ? 1 : 0}` : "";
      const sent = Date.now();
      const res = await fetch(`/api/launch/state${who}`, { cache: "no-store" });
      const received = Date.now();
      if (!res.ok) return null;
      const raw = (await res.json()) as { server_now: string };
      apply(readState(raw));
      return sample(sent, received, Date.parse(raw.server_now));
    } catch {
      return null;
    }
  }, [apply, kind]);

  /** Sets the clock from three readings, leaving out slow ones. */
  const sync = useCallback(async () => {
    const got: Sample[] = [];
    for (let i = 0; i < 3; i++) {
      const s = await ask();
      if (s) got.push(s);
      await wait(120);
    }
    const best = bestOffset(got);
    if (best !== null) {
      offset.current = best;
      setSynced(true);
      setMode(modeAt(latest.current, now()));
    }
  }, [ask, now]);

  // The clock, and the fallback for when the live connection is down.
  useEffect(() => {
    offset.current = firstOffset(serverNow);
    id.current ||= screenId();
    setMode(modeAt(latest.current, now()));
    let timer = 0;
    let lastSync = 0;
    // Only the newest loop carries on: a kick replaces the one that's waiting or asking.
    let turn = 0;
    const loop = async () => {
      const mine = ++turn;
      window.clearTimeout(timer);
      if (Date.now() - lastSync >= SYNC_EVERY) {
        lastSync = Date.now();
        await sync();
      } else await ask();
      if (mine !== turn) return;
      const s = latest.current;
      const near = modeAt(s, now()) !== "hold" || Date.parse(s.target_at) - now() < NEAR;
      const gap = kind === "stage" || kind === "rehearsal" ? (link.current ? 10_000 : 4_000) : link.current ? (near ? 15_000 : SYNC_EVERY) : document.hidden ? 30_000 : near ? 5_000 : 20_000;
      // A little spread, so a hall of phones doesn't ask in the same instant.
      timer = window.setTimeout(loop, gap * (0.9 + Math.random() * 0.2));
    };
    kick.current = () => void loop();
    void loop();
    const onFocus = () => {
      if (document.hidden) return;
      lastSync = 0;
      void loop();
    };
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      turn = -1;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onFocus);
      kick.current = () => {};
    };
  }, [ask, sync, now, kind, serverNow]);

  // The live connection, loaded after the page has painted.
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return;
    let close = () => {};
    let gone = false;
    const start = window.setTimeout(async () => {
      try {
        const { RealtimeClient } = await import("@supabase/realtime-js");
        if (gone) return;
        const client = new RealtimeClient(`${url.replace(/^http/, "ws")}/realtime/v1`, { params: { apikey: key } });
        client
          .channel("launch-state")
          .on("postgres_changes", { event: "UPDATE", schema: "public", table: "site_launch" }, (change) => apply(readState(change.new)))
          .subscribe((status) => {
            if (gone) return;
            const up = status === "SUBSCRIBED";
            if (link.current === up) return;
            link.current = up;
            setLinked(up);
            // Up: anything missed while connecting. Down: start asking every few seconds now,
            // not when the long wait of a linked screen is over.
            kick.current();
          });
        close = () => void client.disconnect();
      } catch {
        // No live connection: the loop above carries on by itself.
      }
    }, 400);
    return () => {
      gone = true;
      window.clearTimeout(start);
      close();
    };
  }, [apply]);

  // The state also changes by itself when the clock reaches a mark (zero, the launch). Long
  // waits are cut into short ones: a sleeping laptop stretches a timer.
  useEffect(() => {
    let timer = 0;
    const arm = () => {
      setMode(modeAt(latest.current, now()));
      const at = nextChange(latest.current, now());
      if (at !== null) timer = window.setTimeout(arm, Math.min(Math.max(0, at - now()) + 5, 20_000));
    };
    arm();
    return () => window.clearTimeout(timer);
  }, [state, synced, now]);

  return { state, mode, linked, synced, now, apply };
}

/**
 * Reduced motion, known only once the page runs: the server can't tell, and drawing something
 * else than it did makes React throw the page away and start over.
 */
export function useCalm(): boolean {
  const reduce = useReducedMotion();
  const [calm, setCalm] = useState(false);
  useEffect(() => setCalm(reduce), [reduce]);
  return calm;
}

/** Re-renders exactly when the whole seconds left until `target` change. */
export function useSeconds(target: number | null, now: () => number, first: number): number {
  const [left, setLeft] = useState(() => (target === null ? 0 : Math.max(0, Math.ceil((target - first) / 1000))));
  useEffect(() => {
    if (target === null) return;
    let timer = 0;
    const tick = () => {
      const ms = target - now();
      setLeft(Math.max(0, Math.ceil(ms / 1000)));
      // Once a second even after zero: the target or the clock may still move.
      const rest = ((ms % 1000) + 1000) % 1000;
      timer = window.setTimeout(tick, (ms > 0 ? rest : 1000) + 4);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [target, now]);
  return left;
}
