"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { m as motion } from "framer-motion";
import { Award, Camera, Flag, Medal, Trophy, type LucideIcon } from "lucide-react";
import { useReducedMotion } from "@/lib/motion";
import { ANTON } from "@/components/achievements/report/shared";
import { SportIcon } from "@/components/home/SportIcon";
import { TYPE_LABEL, TYPE_ORDER, type EntryType } from "@/lib/trophy";
import { cn } from "@/lib/utils";

export type TypeFilter = EntryType | "all";
export type YearFilter = number | "undated" | null;

const MONO = "font-mono";
const CREST = "/images/branding/nsu-sc-crest-160.webp";
// Each award token's icon and its little hover motion (app/globals.css).
const TOKEN: Record<EntryType, { icon: LucideIcon; motion: string }> = {
  title: { icon: Trophy, motion: "cab-tilt" },
  podium: { icon: Medal, motion: "cab-swing" },
  individual: { icon: Award, motion: "cab-tilt" },
  milestone: { icon: Flag, motion: "cab-wave" },
  moment: { icon: Camera, motion: "cab-flash" },
};
const MAX_CHIPS = 8;
// Folded on phones and tablets, types and sports share one row that scrolls sideways as a whole.
const ONE_ROW = "max-lg:shrink-0 max-lg:gap-1.5 max-lg:overflow-visible";

// ---- Row 1: the type tabs as award tokens.

function Tokens({ type, counts, onType, compact }: { type: TypeFilter; counts: Record<TypeFilter, number>; onType: (t: TypeFilter) => void; compact: boolean }) {
  const tabs: TypeFilter[] = ["all", ...TYPE_ORDER];
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const enabled = tabs.filter((t) => t === "all" || counts[t] > 0);
    const i = enabled.indexOf(type);
    const next = enabled[(i + (e.key === "ArrowRight" ? 1 : -1) + enabled.length) % enabled.length];
    onType(next);
    refs.current[next]?.focus();
  };
  return (
    <div role="tablist" aria-label="Type of achievement" onKeyDown={onKey} className={cn("no-scrollbar flex min-w-0 gap-2 overflow-x-auto pb-1 pt-1 md:gap-3", compact && ONE_ROW)}>
      {tabs.map((t) => {
        const active = type === t;
        const empty = t !== "all" && counts[t] === 0;
        const label = t === "all" ? "All" : TYPE_LABEL[t].tab;
        const Icon = t === "all" ? null : TOKEN[t].icon;
        return (
          <button
            key={t}
            ref={(el) => {
              refs.current[t] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={`${label}, ${counts[t]}`}
            tabIndex={active ? 0 : -1}
            disabled={empty}
            onClick={() => onType(t)}
            className={cn("group relative flex shrink-0 flex-col items-center gap-1.5 pb-2 disabled:cursor-not-allowed disabled:opacity-35", compact ? "w-12" : "min-w-[60px] px-1")}
          >
            <span
              className={cn(
                "cab-token flex items-center justify-center rounded-full border transition-[transform,box-shadow,color] duration-200",
                compact ? "h-10 w-10" : "h-11 w-11 md:h-14 md:w-14",
                active ? "-translate-y-[3px] text-accent shadow-[0_0_0_2px_rgb(var(--c-accent))]" : "text-ink/75 group-hover:text-ink",
              )}
            >
              {Icon ? (
                <Icon aria-hidden strokeWidth={1.75} className={cn("h-5 w-5 md:h-6 md:w-6", TOKEN[t as EntryType].motion)} />
              ) : (
                <Image src={CREST} alt="" width={28} height={28} className={cn("h-6 w-6 object-contain transition md:h-7 md:w-7", !active && "opacity-80 grayscale-[0.4]")} />
              )}
            </span>
            {!compact && (
              <span className="whitespace-nowrap text-[13px] font-semibold leading-none text-ink">
                {label}
                <span className={cn(MONO, "ml-1 text-[11px] font-normal text-ink/50")}>· {counts[t]}</span>
              </span>
            )}
            {active && <motion.span layoutId="cab-bar" aria-hidden className="absolute bottom-0 h-[2px] w-8 rounded-full bg-[#3fcfca]" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          </button>
        );
      })}
    </div>
  );
}

// ---- Row 1, right: sport chips (toggle buttons); more than 8 go into a "+N" popover.

function SportChips({ sports, sport, onSport, compact }: { sports: { key: string; label: string }[]; sport: string; onSport: (key: string) => void; compact: boolean }) {
  const [more, setMore] = useState(false);
  const shown = sports.slice(0, MAX_CHIPS);
  const rest = sports.slice(MAX_CHIPS);
  const chip = (s: { key: string; label: string }) => {
    const on = sport === s.key;
    return (
      <button
        key={s.key}
        type="button"
        aria-pressed={on}
        aria-label={s.label}
        onClick={() => onSport(on ? "" : s.key)}
        className={cn("group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors", on ? "border-accent bg-accent/[0.18] text-accent" : "border-hi/10 text-ink/70 hover:border-hi/30 hover:text-ink")}
      >
        <SportIcon sport={s.label} strokeWidth={1.75} aria-hidden className="h-[18px] w-[18px]" />
        <span className="pointer-events-none absolute top-[calc(100%+6px)] z-20 hidden whitespace-nowrap rounded-md bg-deep px-2 py-1 text-[12px] font-semibold text-ink shadow-panel group-hover:block group-focus-visible:block">{s.label}</span>
      </button>
    );
  };
  return (
    <div role="group" aria-label="Sport" className={cn("no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 pt-1", compact && cn(ONE_ROW, "max-lg:border-l max-lg:border-hi/10 max-lg:pl-2"))}>
      {shown.map(chip)}
      {rest.length > 0 && (
        <div className="relative">
          <button type="button" aria-expanded={more} onClick={() => setMore((v) => !v)} className={cn(MONO, "flex h-10 min-w-10 items-center justify-center rounded-full border border-hi/10 px-2 text-[12px] font-semibold text-ink/75 hover:text-ink")}>
            +{rest.length}
          </button>
          {more && <div className="absolute right-0 top-[calc(100%+8px)] z-30 flex gap-2 rounded-xl border border-hi/10 bg-deep p-2 shadow-panel">{rest.map(chip)}</div>}
        </div>
      )}
    </div>
  );
}

// ---- Row 2: the year rail, like the edge of a trophy shelf.

type Slot = { kind: "year"; year: number; titles: number; others: number } | { kind: "gap"; years: number } | { kind: "undated"; count: number };

function YearRail({
  founded,
  years,
  undated,
  value,
  spy,
  onYear,
  compact,
}: {
  founded: number;
  years: { year: number; titles: number; others: number }[];
  undated: number;
  value: YearFilter;
  spy: number | null;
  onYear: (y: YearFilter) => void;
  compact: boolean;
}) {
  const reduce = Boolean(useReducedMotion());
  const rail = useRef<HTMLDivElement>(null);
  const notchRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [x, setX] = useState<number | null>(null);

  // Notches for the years that have entries, evenly spaced; long gaps fold into a break.
  const slots: Slot[] = [];
  years.forEach((y, i) => {
    const prev = i === 0 ? founded : years[i - 1].year;
    if (y.year - prev > 3) slots.push({ kind: "gap", years: y.year - prev });
    slots.push({ kind: "year", ...y });
  });
  if (undated > 0) slots.push({ kind: "undated", count: undated });
  const values: (number | "undated")[] = slots.flatMap((s): (number | "undated")[] => (s.kind === "year" ? [s.year] : s.kind === "undated" ? ["undated"] : []));
  const signature = slots.map((x) => (x.kind === "year" ? x.year : x.kind)).join();
  // The handle: the chosen year, or (no year filter) the year in view in the ledger.
  const at = value ?? spy;
  const key = (v: number | "undated") => String(v);

  // Where the handle and the fill end: the centre of the active notch.
  useEffect(() => {
    const measure = () => {
      const el = at !== null ? notchRefs.current[key(at)] : null;
      const box = rail.current?.getBoundingClientRect();
      if (!el || !box) return setX(null);
      const r = el.getBoundingClientRect();
      setX(r.left + r.width / 2 - box.left + (rail.current?.scrollLeft ?? 0));
    };
    measure();
    // Fonts arriving or the bar folding change where the notches are.
    const ro = new ResizeObserver(measure);
    if (rail.current) ro.observe(rail.current);
    return () => ro.disconnect();
    // Re-measure whenever the notches themselves change (a filter can swap years, same count).
  }, [at, signature, compact]);

  // Drag along the rail: snaps to the nearest notch.
  const nearest = (clientX: number) => {
    let best: number | "undated" | null = null;
    let d = Infinity;
    for (const v of values) {
      const r = notchRefs.current[key(v)]?.getBoundingClientRect();
      if (!r) continue;
      const dist = Math.abs(r.left + r.width / 2 - clientX);
      if (dist < d) {
        d = dist;
        best = v;
      }
    }
    return best;
  };
  const dragging = useRef(false);
  const onDown = (e: ReactPointerEvent<HTMLSpanElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent<HTMLSpanElement>) => {
    if (!dragging.current) return;
    const v = nearest(e.clientX);
    if (v !== null && v !== value) onYear(v);
  };
  const onKey = (e: KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const i = at === null ? -1 : values.indexOf(at);
    const next = e.key === "Home" ? values[0] : e.key === "End" ? values[values.length - 1] : values[Math.max(0, Math.min(values.length - 1, i + (e.key === "ArrowRight" ? 1 : -1)))];
    if (next === undefined) return;
    onYear(next);
    notchRefs.current[key(next)]?.focus();
  };
  const countOf = (v: number | "undated" | null) => {
    if (v === null) return 0;
    const s = slots.find((slot) => (v === "undated" ? slot.kind === "undated" : slot.kind === "year" && slot.year === v));
    return !s ? 0 : s.kind === "undated" ? s.count : s.kind === "year" ? s.titles + s.others : 0;
  };

  return (
    <div className="flex items-start gap-3">
      <button
        type="button"
        aria-pressed={value === null}
        onClick={() => onYear(null)}
        className={cn(MONO, "mt-[22px] shrink-0 rounded-full border px-3 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors", compact ? "mt-0 min-h-[28px] [@media(pointer:coarse)]:min-h-[44px]" : "min-h-[32px]", value === null ? "border-accent text-accent" : "border-hi/15 text-ink/70 hover:text-ink")}
      >
        All years
      </button>
      <div
        ref={rail}
        role="radiogroup"
        aria-label="Year"
        onKeyDown={onKey}
        className="no-scrollbar relative min-w-0 flex-1 snap-x overflow-x-auto"
      >
        {/* Folded, the rail is 32px tall; touch screens get 44px, with the drawing kept in the middle. */}
        <div className={cn("relative flex min-w-max md:min-w-0", compact ? "h-8 [--mid:0px] [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:[--mid:6px]" : "h-[76px]")}>
          {/* The shelf edge: a thin rail on a slightly thicker base, filled up to the chosen year. */}
          <span aria-hidden className={cn("absolute inset-x-0 rounded-full bg-hi/15", compact ? "top-[calc(16px+var(--mid))] h-[3px]" : "top-[38px] h-[3px]")} />
          <span aria-hidden className={cn("absolute inset-x-0 rounded-b bg-hi/[0.06]", compact ? "hidden" : "top-[41px] h-[3px]")} />
          {x !== null && <span aria-hidden className={cn("absolute left-0 rounded-full bg-[#3fcfca] transition-[width] duration-300", compact ? "top-[calc(16px+var(--mid))] h-[3px]" : "top-[38px] h-[3px]")} style={{ width: x }} />}

          {slots.map((s, i) => {
            if (s.kind === "gap")
              return (
                <span key={`gap-${i}`} aria-hidden className="flex min-w-[96px] flex-1 items-start justify-center">
                  {!compact && <span className={cn(MONO, "mt-[50px] whitespace-nowrap text-[10px] tracking-[0.18em] text-ink/40")}>· · · {s.years} yrs · · ·</span>}
                </span>
              );
            const v: number | "undated" = s.kind === "year" ? s.year : "undated";
            const on = at === v;
            const label = s.kind === "year" ? String(s.year) : "Undated";
            return (
              <button
                key={label}
                ref={(el) => {
                  notchRefs.current[key(v)] = el;
                }}
                type="button"
                role="radio"
                aria-checked={value === v}
                // One Tab stop for the rail: the chosen year, else the year in view, else the first.
                tabIndex={(at ?? values[0]) === v ? 0 : -1}
                onClick={() => onYear(v)}
                aria-label={`${label}: ${countOf(v)} achievement${countOf(v) === 1 ? "" : "s"}`}
                className="relative flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent min-w-[72px] flex-1 snap-center flex-col items-center"
              >
                {!compact && (
                  // One dot per achievement that year: teal for a title, off-white for the rest.
                  <span aria-hidden className="mt-[22px] flex h-2 gap-[3px]">
                    {s.kind === "year" &&
                      [...Array(s.titles).fill("t"), ...Array(s.others).fill("o")].slice(0, 8).map((d, k) => <span key={k} className={cn("h-1.5 w-1.5 rounded-full", d === "t" ? "bg-[#3fcfca]" : "bg-ink/55")} />)}
                    {s.kind === "undated" && <span className="h-1.5 w-1.5 rounded-full bg-ink/30" />}
                  </span>
                )}
                <span aria-hidden className={cn("absolute w-px bg-hi/30", compact ? "top-[calc(13px+var(--mid))] h-[9px]" : "top-[34px] h-[11px]")} />
                {/* The active year moves above the rail, so the handle never covers it. */}
                {!compact &&
                  (on ? (
                    <span className={cn(ANTON, "absolute -top-1 text-[18px] leading-none text-accent")}>{label}</span>
                  ) : (
                    <span className={cn(MONO, "absolute top-[52px] text-[12px] text-ink/60")}>{label}</span>
                  ))}
              </button>
            );
          })}

          {/* The handle: a small trophy on the active notch; drag it along the rail. */}
          {x !== null && (
            <motion.span
              aria-hidden
              data-cursor="drag"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={() => (dragging.current = false)}
              onPointerCancel={() => (dragging.current = false)}
              initial={false}
              animate={{ left: x }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }}
              className={cn("absolute -ml-[11px] flex h-[22px] w-[22px] cursor-grab touch-none items-center justify-center rounded-full border-2 border-accent bg-deep text-accent active:cursor-grabbing", compact ? "top-[calc(5px+var(--mid))]" : "top-[29px]", value === null && "opacity-70")}
            >
              <Trophy className="h-3 w-3" strokeWidth={2.25} />
            </motion.span>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * "Trophy cabinet controls": the type tabs as award tokens and the sports as chips (row 1),
 * and the years as a rail along a trophy shelf (row 2). Sticks under the header and folds into
 * a slim bar (40px tokens, no labels, a thin rail) once it's stuck. Folding never moves the
 * page: the bar keeps its full height in the layout. On a screen too short to spare the room
 * (a phone held sideways) it doesn't stick or fold.
 */
export function FilterBar({
  type,
  counts,
  onType,
  sport,
  sports,
  onSport,
  founded,
  years,
  undated,
  year,
  spyYear,
  onYear,
}: {
  type: TypeFilter;
  counts: Record<TypeFilter, number>;
  onType: (t: TypeFilter) => void;
  sport: string;
  sports: { key: string; label: string }[];
  onSport: (key: string) => void;
  founded: number;
  years: { year: number; titles: number; others: number }[];
  undated: number;
  year: YearFilter;
  spyYear: number | null;
  onYear: (y: YearFilter) => void;
}) {
  const sentinel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  // Folded: the height the bar had open, which its place in the page keeps.
  const [folded, setFolded] = useState<number | null>(null);
  const compact = folded !== null;
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const short = window.matchMedia("(max-height: 31rem)"); // same as the class on the wrapper
    let passed = false;
    const update = () => setFolded((was) => (passed && !short.matches ? (was ?? bar.current?.offsetHeight ?? null) : null));
    const io = new IntersectionObserver(
      ([e]) => {
        passed = !e.isIntersecting;
        update();
      },
      // Everything below the header counts as "not passed", however far down: a jump straight past
      // the bar (a shared ?year= link, a fast fling) is then a change the browser reports.
      { rootMargin: "-100px 0px 1000000px 0px" },
    );
    io.observe(el);
    short.addEventListener("change", update);
    return () => {
      io.disconnect();
      short.removeEventListener("change", update);
    };
  }, []);

  return (
    <>
      <div ref={sentinel} aria-hidden className="h-px" />
      <div className="pointer-events-none sticky top-[5.25rem] z-30 md:top-[5.75rem] [@media(max-height:31rem)]:static" style={folded === null ? undefined : { height: folded }}>
        <div ref={bar} className="pointer-events-auto border-y border-hi/10 bg-page/95 backdrop-blur-sm">
          <div className={cn("mx-auto max-w-[1280px] px-[clamp(16px,4vw,32px)] transition-[padding] duration-200", compact ? "py-1.5" : "py-4")}>
            <div
              className={cn(
                "flex gap-3 lg:flex-row lg:items-center lg:justify-between",
                compact
                  ? "no-scrollbar max-lg:items-center max-lg:overflow-x-auto max-lg:pr-8 max-lg:[-webkit-mask-image:linear-gradient(90deg,#000_88%,transparent)] max-lg:[mask-image:linear-gradient(90deg,#000_88%,transparent)] lg:gap-6"
                  : "flex-col",
              )}
            >
              <Tokens type={type} counts={counts} onType={onType} compact={compact} />
              {sports.length > 0 && <SportChips sports={sports} sport={sport} onSport={onSport} compact={compact} />}
            </div>
            <div className={cn(compact ? "mt-1" : "mt-3")}>
              <YearRail founded={founded} years={years} undated={undated} value={year} spy={spyYear} onYear={onYear} compact={compact} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
