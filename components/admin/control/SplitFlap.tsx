"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/motion";

/**
 * A scoreboard number in split-flap tiles. On first view each tile flips through a few
 * digits before settling (skipped with reduced motion).
 */
export function SplitFlap({ value, digits = 3 }: { value: number; digits?: number }) {
  const reduce = useReducedMotion();
  const target = String(Math.max(0, value)).padStart(digits, "0");
  const [shown, setShown] = useState(reduce ? target : "0".repeat(target.length));

  useEffect(() => {
    if (reduce) {
      setShown(target);
      return;
    }
    let step = 0;
    const timer = window.setInterval(() => {
      step++;
      setShown(
        target
          .split("")
          .map((d, i) => (step >= 6 + i * 2 ? d : String((Number(d) + step + i) % 10)))
          .join(""),
      );
      if (step >= 6 + target.length * 2) window.clearInterval(timer);
    }, 55);
    return () => window.clearInterval(timer);
  }, [target, reduce]);

  return (
    <span className="inline-flex gap-[3px]" aria-label={String(value)}>
      {shown.split("").map((d, i) => (
        <span
          key={i}
          aria-hidden
          className="relative flex h-11 w-8 items-center justify-center overflow-hidden rounded-md bg-night-950/90 font-display text-[28px] font-semibold leading-none text-[#9ff0ec] shadow-inner ring-1 ring-white/10"
        >
          {d}
          <span className="absolute inset-x-0 top-1/2 h-px bg-black/60" />
        </span>
      ))}
    </span>
  );
}
