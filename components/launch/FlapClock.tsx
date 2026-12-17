"use client";

import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import type { Parts } from "@/lib/launch/state";
import s from "./launch.module.css";

/**
 * The split-flap clock. Each digit is a real flap: the old top half folds down over the new
 * bottom half. The first digits come from the server, so there is never a row of zeros.
 */
const Digit = memo(function Digit({ value, delay, big }: { value: string; delay: number; big: boolean }) {
  const [pair, setPair] = useState({ now: value, was: value, turn: 0 });
  const last = useRef(value);
  useEffect(() => {
    if (last.current === value) return;
    const was = last.current;
    last.current = value;
    setPair((p) => ({ now: value, was, turn: p.turn + 1 }));
  }, [value]);
  const { now, was, turn } = pair;
  return (
    <span className={s.digit} style={{ "--flap-delay": `${delay}ms`, "--flap-time": big ? "520ms" : "360ms" } as CSSProperties}>
      <span className={s.half} data-half="top">
        <i>{now}</i>
      </span>
      <span className={s.half} data-half="bottom">
        <i>{turn > 0 ? was : now}</i>
      </span>
      {turn > 0 && (
        <span key={turn} className={s.leaf}>
          <span className={s.half} data-half="top">
            <i>{was}</i>
          </span>
          <span className={s.half} data-half="bottom">
            <i>{now}</i>
          </span>
        </span>
      )}
    </span>
  );
});

const GROUPS = [
  ["days", "Days"],
  ["hours", "Hours"],
  ["minutes", "Minutes"],
  ["seconds", "Seconds"],
] as const;

export function FlapClock({ parts, still = false }: { parts: Parts; still?: boolean }) {
  // At the top of every hour the whole board riffles once, like a station board resetting.
  const [riffle, setRiffle] = useState<number | null>(null);
  const hour = useRef(parts.hours);
  useEffect(() => {
    if (hour.current === parts.hours) return;
    hour.current = parts.hours;
    if (still) return;
    let n = 0;
    const timer = window.setInterval(() => {
      n += 1;
      setRiffle(n > 5 ? null : Math.floor(Math.random() * 10));
      if (n > 5) window.clearInterval(timer);
    }, 90);
    return () => window.clearInterval(timer);
  }, [parts.hours, still]);

  return (
    <div className={s.clock} data-still={still ? "" : undefined} aria-hidden>
      {GROUPS.map(([key, label], g) => (
        <div key={key} className={s.group}>
          <div className={s.digits}>
            {Array.from(String(parts[key]).padStart(2, "0")).map((d, i) => (
              <Digit key={i} value={riffle === null ? d : String((Number(d) + riffle + i + g) % 10)} delay={riffle === null ? (1 - i) * 45 : (g * 2 + i) * 14} big={key === "minutes"} />
            ))}
          </div>
          <span className={s.label}>{label}</span>
        </div>
      ))}
    </div>
  );
}
