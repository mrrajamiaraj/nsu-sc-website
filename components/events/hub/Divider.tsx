"use client";

import { m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A section divider in pitch markings: a thin line with a centre circle (football) or a
 * crease (cricket) in the middle, drawn in as it scrolls into view.
 */
export function SportDivider({ kind = "football", className }: { kind?: "football" | "cricket"; className?: string }) {
  const reduce = Boolean(useReducedMotion());
  const view = { once: true, amount: 0.8 };
  const line = (origin: "left" | "right") =>
    reduce ? {} : { initial: { scaleX: 0 }, whileInView: { scaleX: 1 }, viewport: view, transition: { duration: 0.8, ease: "easeOut" as const }, style: { originX: origin === "left" ? 1 : 0 } };
  const draw = (delay: number) => (reduce ? {} : { initial: { pathLength: 0 }, whileInView: { pathLength: 1 }, viewport: view, transition: { duration: 0.7, delay, ease: "easeOut" as const } });
  return (
    // The key: with reduced motion the marking starts again, already drawn (lib/motion.ts).
    <div key={reduce ? "still" : "draw"} aria-hidden className={cn("mx-auto flex max-w-[1280px] items-center px-4 text-ink/15 sm:px-6 lg:px-8", className)}>
      <motion.span className="h-px flex-1 bg-current" {...line("left")} />
      <svg viewBox="0 0 80 40" className="h-10 w-20 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
        {kind === "football" ? (
          <>
            <motion.path d="M0 20h80" {...draw(0.2)} />
            <motion.path d="M40 4a16 16 0 1 1 0 32a16 16 0 1 1 0-32" {...draw(0.4)} />
          </>
        ) : (
          <>
            <motion.path d="M0 20h80M22 6v28M58 6v28" {...draw(0.2)} />
            <motion.path d="M34 14v12M40 14v12M46 14v12" strokeWidth="2" {...draw(0.45)} />
          </>
        )}
      </svg>
      <motion.span className="h-px flex-1 bg-current" {...line("right")} />
    </div>
  );
}
