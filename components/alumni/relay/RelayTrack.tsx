"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, m as motion, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowRight } from "lucide-react";
import { RoundPortrait } from "@/components/alumni/relay/shared";
import type { RelayPanel } from "@/lib/alumni-relay";
import { cn } from "@/lib/utils";

const MAX_RUN = 1.2; // seconds for the longest run

type Leg = { panel: RelayPanel; start: number; end: number }; // % of the legs area

// A runner with a baton (teal), legs striding while `running`.
function Runner({ running, className }: { running: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 32 40" aria-hidden className={className} fill="none" stroke="#3fcfca" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="19.5" cy="6" r="4" fill="#3fcfca" stroke="none" />
      <path d="M17.5 12 13 24" />
      <path d="M16.5 15 10.5 18.5 7 15.5" />
      <path d="M16.5 15 22 19.5 26.5 16.5" />
      <rect x="25" y="12.5" width="3.4" height="8" rx="1.4" transform="rotate(35 26.7 16.5)" fill="#f5f1e8" stroke="none" />
      <g className={cn(running && "relay-stride")} style={{ transformOrigin: "13px 24px" }}>
        <path d="M13 24 19 30 17 38" />
        <path d="M13 24 8 31 3 30" />
      </g>
    </svg>
  );
}

function Pistol({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8h15l2-2h1v4h-4l-1 2H11l-1 5H6l1.5-5H5A2 2 0 0 1 3 10z" />
      <path d="M11 12v2h2" />
      <path d="M20.5 3.5 22 2M18 3V1.5M21.5 6H23" />
    </svg>
  );
}

// Trading-card preview of a leg: its president and term.
function LegCard({ leg, at }: { leg: Leg; at: { x: number; y: number } }) {
  const p = leg.panel.president;
  if (typeof document === "undefined") return null;
  return createPortal(
    // The outer box places the card above the leg; the inner one animates.
    <div role="tooltip" className="pointer-events-none fixed z-[60] -translate-x-1/2 -translate-y-full" style={{ left: at.x, top: at.y }}>
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.97 }}
      transition={{ duration: 0.16 }}
      className="w-[150px] rounded-[10px] border border-[#f5f1e8]/25 bg-[#0f2724] p-2.5 text-center shadow-[0_18px_34px_-14px_rgba(0,0,0,0.9)]"
    >
      <span className="block rounded-[6px] border border-[#f5f1e8]/15 bg-[#13312d] py-2">{p ? <RoundPortrait person={p} size={64} colour className="mx-auto" /> : null}</span>
      {p && <span className="mt-2 block text-[12px] font-semibold leading-snug text-[#f5f1e8]">President: {p.name}</span>}
      <span className="mt-0.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3fcfca]">Panel {leg.panel.label}</span>
    </motion.div>
    </div>,
    document.body,
  );
}

/**
 * "The relay track": each panel is one leg of a stadium track, as wide as its term, with
 * handover zones between legs. A runner carries the baton to the end of the chosen leg.
 * Flat and straight. Click or hover a leg, drag the runner, or use ←/→. Phones get a scrolling strip.
 */
export function RelayTrack({
  panels,
  founded,
  current,
  active,
  view,
  onPanel,
  onAll,
}: {
  panels: RelayPanel[]; // newest first
  founded: number;
  current: string | null; // "Panel 2025–26"
  active: string;
  view: "panel" | "all";
  onPanel: (slug: string) => void;
  onAll: () => void;
}) {
  const reduce = Boolean(useReducedMotion());
  const legs = useMemo<Leg[]>(() => {
    const ordered = [...panels].reverse(); // oldest → newest, left → right
    // Longer terms get longer legs, but every leg keeps room for its painted label.
    const weight = (p: RelayPanel) => 1 + (Math.max(1, p.end - p.start) - 1) * 0.3;
    const total = ordered.reduce((sum, p) => sum + weight(p), 0);
    let at = 0;
    return ordered.map((p) => {
      const width = (weight(p) / total) * 100;
      const leg = { panel: p, start: at, end: at + width };
      at += width;
      return leg;
    });
  }, [panels]);
  const index = Math.max(0, legs.findIndex((l) => l.panel.slug === active));
  const target = (i: number) => legs[i].end - Math.min(2.2, (legs[i].end - legs[i].start) * 0.25);

  const area = useRef<HTMLDivElement>(null);
  const legRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const x = useMotionValue(legs[index]?.start ?? 0);
  const left = useTransform(x, (v) => `${v}%`);
  const [running, setRunning] = useState(false);
  const [flashes, setFlashes] = useState<{ id: number; at: number; delay: number }[]>([]);
  const [hover, setHover] = useState<{ i: number; x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const runId = useRef(0);

  // Run to the end of the active leg; a baton flash at each handover zone crossed.
  const runTo = useCallback(
    (to: number) => {
      const from = x.get();
      if (reduce) {
        x.set(to);
        return;
      }
      const distance = Math.abs(to - from);
      const duration = Math.min(MAX_RUN, Math.max(0.35, distance / 40));
      const id = ++runId.current;
      const crossed = legs.slice(0, -1).map((l) => l.end).filter((b) => (b > Math.min(from, to) && b < Math.max(from, to)));
      if (crossed.length) setFlashes(crossed.map((b) => ({ id: id * 100 + Math.round(b * 10), at: b, delay: (Math.abs(b - from) / distance) * duration })));
      setRunning(true);
      animate(x, to, { duration, ease: [0.45, 0, 0.25, 1] }).then(() => {
        if (runId.current === id) setRunning(false);
      });
    },
    [legs, reduce, x],
  );

  // On load the runner sprints the active leg from its start; afterwards from wherever it is.
  const first = useRef(true);
  useEffect(() => {
    if (!legs[index]) return;
    if (first.current) {
      first.current = false;
      x.set(legs[index].start);
    }
    runTo(target(index));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // Phones: keep the active leg in the middle of the strip.
  const strip = useRef<HTMLUListElement>(null);
  const stripRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const settling = useRef(false);
  useLayoutEffect(() => {
    const el = stripRefs.current[index];
    const list = strip.current;
    if (!el || !list || list.offsetParent === null) return;
    settling.current = true;
    list.scrollTo({ left: el.offsetLeft - list.clientWidth / 2 + el.offsetWidth / 2, behavior: reduce || first.current ? "auto" : "smooth" });
    const t = window.setTimeout(() => (settling.current = false), 500);
    return () => window.clearTimeout(t);
  }, [index, reduce]);
  // …and choose the leg that a swipe leaves in the middle.
  useEffect(() => {
    const list = strip.current;
    if (!list) return;
    let t = 0;
    const onScroll = () => {
      if (settling.current) return;
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        const mid = list.scrollLeft + list.clientWidth / 2;
        let best = index;
        let d = Infinity;
        stripRefs.current.forEach((el, i) => {
          if (!el) return;
          const c = el.offsetLeft + el.offsetWidth / 2;
          if (Math.abs(c - mid) < d) {
            d = Math.abs(c - mid);
            best = i;
          }
        });
        if (best !== index) onPanel(legs[best].panel.slug);
      }, 140);
    };
    list.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      list.removeEventListener("scroll", onScroll);
      window.clearTimeout(t);
    };
  }, [index, legs, onPanel]);

  // ---- Dragging the runner: it follows the pointer and snaps to the leg it's dropped on.
  const pctAt = (clientX: number) => {
    const box = area.current?.getBoundingClientRect();
    if (!box) return x.get();
    return Math.max(0, Math.min(100, ((clientX - box.left) / box.width) * 100));
  };
  const onDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (reduce) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setHover(null);
    runId.current++;
    x.stop();
  };
  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    x.set(pctAt(e.clientX));
    setRunning(true);
  };
  const onUp = () => {
    if (!dragging) return;
    setDragging(false);
    setRunning(false);
    const at = x.get();
    const i = legs.findIndex((l) => at >= l.start && at <= l.end);
    const next = i < 0 ? index : i;
    if (next === index) runTo(target(index));
    else onPanel(legs[next].panel.slug);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    e.stopPropagation();
    const i = Math.max(0, Math.min(legs.length - 1, index + (e.key === "ArrowRight" ? 1 : -1)));
    onPanel(legs[i].panel.slug);
    legRefs.current[i]?.focus();
  };

  const showCard = (i: number, el: HTMLElement) => {
    if (dragging || !legs[i].panel.president) return;
    const box = el.getBoundingClientRect();
    setHover({ i, x: box.left + box.width / 2, y: box.top - 10 });
  };
  useMotionValueEvent(x, "change", () => hover && setHover(null));

  const allButton = (
    <button
      type="button"
      aria-pressed={view === "all"}
      onClick={onAll}
      className={cn(
        "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold uppercase tracking-[0.12em] transition hover:-translate-y-0.5",
        view === "all" ? "border-[#3fcfca] bg-[#3fcfca]/10 text-[#3fcfca]" : "border-white/20 text-[#f5f1e8]/80 hover:border-white/45 hover:text-[#f5f1e8]",
      )}
    >
      <Pistol className="h-5 w-5" />
      All alumni
    </button>
  );

  return (
    <div className="border-y border-white/10 bg-[#0b1a18]">
      {/* ---- Tablet and desktop: a flat, straight track. "All alumni" sits above it on
          tablets and beside it from 1024px, so neither is ever squeezed off the edge. */}
      <div className="mx-auto hidden w-full max-w-[1280px] flex-col items-start gap-4 px-6 py-6 md:flex lg:flex-row lg:items-center lg:gap-5 lg:px-8">
        {allButton}
        <div className="relative flex h-[100px] w-full min-w-0 max-w-full items-stretch overflow-hidden rounded-2xl bg-[#13312d] shadow-[inset_0_0_0_1px_rgba(245,241,232,0.08)] lg:flex-1">
          {/* Lane lines, straight along the band. */}
          <span aria-hidden className="pointer-events-none absolute inset-0 [background:repeating-linear-gradient(180deg,transparent_0_24px,rgba(245,241,232,0.08)_24px_25px)]" />

          {/* Start: the founding year, then the chequered line to its right. */}
          <div aria-hidden className="relative flex shrink-0 items-center gap-3 pl-4 pr-2">
            <span className="whitespace-nowrap font-display text-[14px] font-extrabold uppercase tracking-[0.06em] text-[#f5f1e8]/55">Est. {founded}</span>
            <span className="h-[72%] w-[10px] opacity-70 [background:repeating-conic-gradient(#f5f1e8_0_25%,#0b1a18_0_50%)_0_0/10px_10px]" />
          </div>

          {/* The legs. */}
          <div ref={area} role="radiogroup" aria-label="Panel" onKeyDown={onKey} className="relative flex min-w-0 flex-1">
            {legs.map((leg, i) => {
              const on = view === "panel" && i === index;
              return (
                <button
                  key={leg.panel.slug}
                  ref={(el) => {
                    legRefs.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  data-relay-leg
                  aria-checked={on}
                  aria-label={`Panel ${leg.panel.label}${leg.panel.president ? `, President ${leg.panel.president.name}` : ""}`}
                  tabIndex={i === index ? 0 : -1}
                  onClick={() => onPanel(leg.panel.slug)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && showCard(i, e.currentTarget)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={(e) => showCard(i, e.currentTarget)}
                  onBlur={() => setHover(null)}
                  style={{ width: `${leg.end - leg.start}%` }}
                  className={cn(
                    "group relative h-full min-w-0 shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3fcfca]",
                    i > 0 && "border-l border-[#0b1a18]/60",
                    on ? "bg-[#3fcfca]/15 shadow-[inset_0_0_26px_rgba(63,207,202,0.3)]" : "hover:bg-white/[0.05]",
                  )}
                >
                  {/* Painted on the surface, like a lane number. */}
                  <span aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-[12px] text-center font-display font-extrabold not-italic leading-none tabular-nums transition-colors", on ? "text-[#f5f1e8]" : "text-[#f5f1e8]/60 group-hover:text-[#f5f1e8]/85")}>
                    <span className="block text-[15px] lg:text-[18px]">{leg.panel.start}</span>
                    <span className="mt-0.5 block text-[11px] tracking-[0.06em] lg:text-[12px]">–{String(leg.panel.end).slice(-2)}</span>
                  </span>
                </button>
              );
            })}

            {/* Handover arrows, each centred on the line between two legs. */}
            {legs.slice(0, -1).map((leg) => (
              <span
                key={leg.panel.slug}
                aria-hidden
                className="pointer-events-none absolute top-1/2 z-[1] h-[12px] w-[12px] -translate-x-1/2 -translate-y-1/2 bg-[#3fcfca] [clip-path:polygon(0_0,100%_50%,0_100%)]"
                style={{ left: `${leg.end}%` }}
              />
            ))}

            {/* Baton flashes at each handover the runner passes. */}
            <AnimatePresence>
              {flashes.map((f) => (
                <motion.span
                  key={f.id}
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#f5f1e8,rgba(63,207,202,0.6)_45%,transparent_70%)]"
                  style={{ left: `${f.at}%` }}
                  initial={{ opacity: 0, scale: 0.3 }}
                  animate={{ opacity: [0, 1, 0], scale: [0.3, 1.4, 1.8] }}
                  transition={{ duration: 0.35, delay: f.delay }}
                  onAnimationComplete={() => setFlashes((list) => list.filter((g) => g.id !== f.id))}
                />
              ))}
            </AnimatePresence>

            {/* The runner, on the lower lanes. */}
            <motion.span className="absolute bottom-[4px] z-[2] block" style={{ left, x: "-50%" }}>
              <button
                type="button"
                tabIndex={-1}
                aria-hidden
                data-cursor="drag"
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                className={cn("block touch-none", dragging ? "cursor-grabbing" : "cursor-grab")}
              >
                <Runner running={running} className="h-10 w-8 drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)]" />
              </button>
            </motion.span>
          </div>

          {/* Finish line, then (24px clear of it) the panel in office now. */}
          <div className="relative flex shrink-0 items-center gap-6 pr-5">
            <span aria-hidden className="h-[72%] w-[3px] bg-[#f5f1e8]/70" />
            <Link href="/members" className="tap-44 group inline-flex items-center gap-1.5 font-display text-[15px] font-extrabold uppercase leading-tight tracking-[0.04em] text-[#3fcfca] hover:text-[#6fe0dc]">
              <span>
                Now
                <span className="block whitespace-nowrap text-[12px] text-[#f5f1e8]/70 group-hover:text-[#f5f1e8]">{current ?? "This year's panel"}</span>
              </span>
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* ---- Phones: a flat strip that scrolls under a centred runner. */}
      <div className="py-4 md:hidden">
        <div className="flex justify-center px-4">{allButton}</div>
        <div className="relative mt-12">
          <ul ref={strip} aria-label="Panel" className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto px-[calc(50%-60px)]">
            {legs.map((leg, i) => {
              const on = view === "panel" && i === index;
              return (
                <li key={leg.panel.slug} className="shrink-0 snap-center">
                  <button
                    ref={(el) => {
                      stripRefs.current[i] = el;
                    }}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onPanel(leg.panel.slug)}
                    className={cn("relative block h-[64px] w-[120px] border-x border-[#0b1a18] bg-[#13312d] [background-image:repeating-linear-gradient(180deg,transparent_0_15px,rgba(245,241,232,0.15)_15px_16px)]", on && "bg-[#1a4a44]")}
                  >
                    <span className={cn("font-display text-[16px] font-extrabold", on ? "text-[#f5f1e8]" : "text-[#f5f1e8]/55")}>{leg.panel.label}</span>
                    {i < legs.length - 1 && <span aria-hidden className="absolute -right-[6px] bottom-2 z-[1] h-3 w-3 bg-[#3fcfca] [clip-path:polygon(0_0,100%_50%,0_100%)]" />}
                  </button>
                </li>
              );
            })}
          </ul>
          <span aria-hidden className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2">
            <Runner running={false} className="h-10 w-8" />
          </span>
        </div>
        <p aria-live="polite" className="mt-3 text-center font-display text-[30px] font-extrabold uppercase leading-none text-[#f5f1e8]">
          {view === "all" ? "All alumni" : `Panel ${legs[index]?.panel.label ?? ""}`}
        </p>
      </div>

      <AnimatePresence>{hover && legs[hover.i] && <LegCard key={hover.i} leg={legs[hover.i]} at={hover} />}</AnimatePresence>
    </div>
  );
}
