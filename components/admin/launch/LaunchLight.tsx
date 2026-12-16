"use client";

import { useEffect, useState } from "react";
import { modeAt, nextChange, readState, type LaunchState } from "@/lib/launch/state";
import { cn } from "@/lib/utils";
import s from "./control.module.css";

/** Launch Control tells the rail about a change at once, through this event. */
export const LAUNCH_EVENT = "nsusc-launch-state";
const EVERY_MS = 20_000;
const WORDS = { hold: "countdown running", standby: "standing by", launching: "launching now", live: "site is live" } as const;

/** The light on the rail's "Launch Control": amber countdown, pulsing red launch, teal live. */
export function LaunchLight({ initial, serverNow, collapsed }: { initial: LaunchState; serverNow: number; collapsed: boolean }) {
  const [state, setState] = useState(initial);
  const [offset, setOffset] = useState(0);
  const [mode, setMode] = useState(() => modeAt(initial, serverNow));

  useEffect(() => {
    const ask = async () => {
      if (document.hidden) return;
      const raw = await fetch("/api/launch/state", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
      const next = readState(raw);
      if (!next) return;
      setOffset(Date.parse(raw.server_now) - Date.now());
      setState(next);
    };
    const onChange = (e: Event) => setState((e as CustomEvent<LaunchState>).detail);
    const timer = window.setInterval(ask, EVERY_MS);
    window.addEventListener(LAUNCH_EVENT, onChange);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(LAUNCH_EVENT, onChange);
    };
  }, []);

  useEffect(() => {
    let timer = 0;
    const arm = () => {
      const now = Date.now() + offset;
      setMode(modeAt(state, now));
      const at = nextChange(state, now);
      if (at !== null) timer = window.setTimeout(arm, Math.min(at - now + 10, 20_000));
    };
    arm();
    return () => window.clearTimeout(timer);
  }, [state, offset]);

  return (
    <span className={cn("ml-auto flex h-5 items-center", collapsed && "md:absolute md:right-1.5 md:top-1 md:ml-0 md:h-3")}>
      <span aria-hidden className={s.light} data-mode={mode} />
      <span className="sr-only">, {WORDS[mode]}</span>
    </span>
  );
}
