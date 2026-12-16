"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import s from "./control.module.css";

const HOLD_MS = 2000;
/** An open cover nobody uses closes again. */
const CLOSE_MS = 20_000;

/**
 * GO LIVE, under a safety cover. Lift the cover (which also checks the authenticator code is
 * recent), then press and hold for two seconds; letting go early does nothing. Works with the
 * mouse, a finger, or Space / Enter held down.
 */
export function GoButton({ onArm, onGo, busy }: { onArm: () => Promise<boolean>; onGo: () => void; busy: boolean }) {
  const [open, setOpen] = useState(false);
  const [arming, setArming] = useState(false);
  const [holding, setHolding] = useState(false);
  const [note, setNote] = useState("");
  const timer = useRef(0);
  const button = useRef<HTMLButtonElement>(null);

  const lift = async () => {
    if (open) {
      setOpen(false);
      return;
    }
    setArming(true);
    setNote("");
    const ok = await onArm().catch(() => false);
    setArming(false);
    if (!ok) return;
    setOpen(true);
    window.setTimeout(() => button.current?.focus(), 60);
  };

  const start = () => {
    if (!open || busy || holding) return;
    setHolding(true);
    setNote("Keep holding…");
    timer.current = window.setTimeout(() => {
      setHolding(false);
      setOpen(false);
      setNote("");
      onGo();
    }, HOLD_MS);
  };
  const stop = useCallback(() => {
    setHolding((was) => {
      if (was) {
        window.clearTimeout(timer.current);
        setNote("Let go too early. Nothing happened.");
      }
      return false;
    });
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Looking away (another window, a locked phone) counts as letting go.
  useEffect(() => {
    if (!holding) return;
    const away = () => document.hidden && stop();
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", away);
    return () => {
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", away);
    };
  }, [holding, stop]);
  useEffect(() => {
    if (!open || holding || busy) return;
    const close = window.setTimeout(() => setOpen(false), CLOSE_MS);
    return () => window.clearTimeout(close);
  }, [open, holding, busy]);

  return (
    <div className="flex flex-col items-center">
      <div className={s.housing} data-open={open ? "" : undefined} style={{ "--hold": `${HOLD_MS}ms` } as CSSProperties}>
        <button
          ref={button}
          type="button"
          disabled={!open || busy}
          aria-label="Go live: press and hold for two seconds"
          className={s.go}
          data-holding={holding ? "" : undefined}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            start();
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key !== " " && e.key !== "Enter") return;
            e.preventDefault();
            if (!e.repeat) start();
          }}
          onKeyUp={(e) => (e.key === " " || e.key === "Enter") && stop()}
          onBlur={stop}
        >
          <svg viewBox="0 0 100 100" aria-hidden className={s.ring}>
            <circle cx="50" cy="50" r="46" />
            <circle cx="50" cy="50" r="46" pathLength={1} className={s.fill} />
          </svg>
          <span className={s.cap}>
            Go
            <br />
            live
          </span>
        </button>
        <button type="button" onClick={() => void lift()} disabled={arming || busy} aria-expanded={open} aria-label={open ? "Close the safety cover" : "Lift the safety cover"} className={s.cover}>
          <span aria-hidden>{arming ? "Checking…" : "Lift the cover"}</span>
        </button>
      </div>
      <p aria-live="polite" className={cn("mt-4 min-h-[40px] max-w-[280px] text-center text-[13px] leading-snug", note && !holding ? "text-[#FBBF24]" : "text-ink/65")}>
        {busy ? "Starting the launch…" : note || (open ? "Press and hold for 2 seconds. Every open screen starts together." : "Lift the cover, then press and hold for 2 seconds.")}
      </p>
    </div>
  );
}
