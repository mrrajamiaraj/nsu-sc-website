"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { SeasonKey } from "@/lib/events-hub";
import { cn } from "@/lib/utils";

const MONO = "[font-family:var(--font-geist-mono),ui-monospace,monospace]";
// Perforation: a dotted line with a half-circle notch cut from each side.
const NOTCHES = "radial-gradient(circle at 0 50%, transparent 7px, #000 7.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 7px, #000 7.5px) right / 51% 100% no-repeat";

function Ticket({ season, count, selected, onSelect }: { season: SeasonKey; count: number; selected: boolean; onSelect: () => void }) {
  const reduce = Boolean(useReducedMotion());
  const label = season === "undated" ? "Undated" : String(season);
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={`Season ${label}${count ? `, ${count} event${count === 1 ? "" : "s"}` : ", no events"}`}
      tabIndex={selected ? 0 : -1}
      data-season={label}
      onClick={onSelect}
      animate={selected && !reduce ? { y: -10, rotate: -2 } : { y: 0, rotate: 0 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 380, damping: 24 }}
      className={cn("relative block w-[92px] shrink-0 snap-center text-left text-[#14201d] outline-offset-4", !selected && "hover:-translate-y-1")}
    >
      {/* Main part. */}
      <span className={cn("block rounded-t-[8px] border-2 border-b-0 bg-[#efeae0] px-2.5 pb-2 pt-2.5 shadow-[0_8px_18px_-10px_rgba(0,0,0,0.8)]", selected ? "border-[#3fcfca]" : "border-transparent")}>
        <span className={cn(MONO, "block text-[9px] font-bold uppercase tracking-[0.2em] text-[#14201d]/60")}>Season</span>
        <span className={cn("mt-0.5 block font-display font-extrabold uppercase leading-none", season === "undated" ? "text-[19px]" : "text-[28px]")}>{label}</span>
      </span>
      {/* The stub, behind the perforation. It tears 6px away when the ticket is chosen. */}
      <motion.span
        animate={{ y: selected && !reduce ? 6 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={cn("relative block rounded-b-[8px] border-2 border-t-0 bg-[#efeae0] px-2.5 pb-2.5 pt-2", selected ? "border-[#3fcfca]" : "border-transparent")}
        style={{ WebkitMask: NOTCHES, mask: NOTCHES }}
      >
        <span aria-hidden className="absolute inset-x-3 top-0 border-t-2 border-dotted border-[#14201d]/35" />
        <span aria-hidden className="flex h-2.5 flex-wrap items-center gap-1">
          {Array.from({ length: Math.min(count, 10) }, (_, i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-[#14201d]" />
          ))}
        </span>
      </motion.span>
    </motion.button>
  );
}

/** "Season tickets": one stub per year (every year, even empty ones), plus Undated. */
export function SeasonTickets({ seasons, counts, value, onChange }: { seasons: SeasonKey[]; counts: Record<string, number>; value: SeasonKey; onChange: (s: SeasonKey) => void }) {
  const reduce = Boolean(useReducedMotion());
  const row = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  // Keep the chosen ticket in the middle of the row.
  useEffect(() => {
    const list = row.current;
    const el = list?.querySelector<HTMLElement>(`[data-season="${value}"]`);
    if (!list || !el) return;
    list.scrollTo({ left: el.offsetLeft - list.clientWidth / 2 + el.offsetWidth / 2, behavior: reduce ? "auto" : "smooth" });
  }, [value, reduce]);

  const by = (dir: number) => row.current?.scrollBy({ left: dir * 320, behavior: reduce ? "auto" : "smooth" });
  const step = (dir: number) => {
    const i = seasons.indexOf(value);
    const next = seasons[Math.max(0, Math.min(seasons.length - 1, i + dir))];
    onChange(next);
    requestAnimationFrame(() => row.current?.querySelector<HTMLElement>(`[data-season="${next}"]`)?.focus());
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    }
  };
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (Math.abs(e.clientX - d.x) > 5) d.moved = true;
    e.currentTarget.scrollLeft = d.left - (e.clientX - d.x);
  };
  const up = () => window.setTimeout(() => (drag.current = null), 0);

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={() => by(-1)} aria-label="Earlier seasons" className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-[#f5f1e8] hover:bg-white/10 md:flex">
        <ArrowLeft aria-hidden className="h-4 w-4" />
      </button>
      <div
        ref={row}
        role="radiogroup"
        aria-label="Season"
        data-cursor="drag"
        onKeyDown={onKey}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        onClickCapture={(e) => drag.current?.moved && e.preventDefault()}
        className="no-scrollbar flex min-w-0 flex-1 snap-x gap-3 overflow-x-auto px-[calc(50%-46px)] pb-4 pt-5 md:px-2"
      >
        {seasons.map((s) => (
          <Ticket key={String(s)} season={s} count={counts[String(s)] ?? 0} selected={s === value} onSelect={() => onChange(s)} />
        ))}
      </div>
      <button type="button" onClick={() => by(1)} aria-label="Later seasons" className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-[#f5f1e8] hover:bg-white/10 md:flex">
        <ArrowRight aria-hidden className="h-4 w-4" />
      </button>
    </div>
  );
}
