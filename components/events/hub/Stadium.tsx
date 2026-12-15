"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { useMemo, useState, type KeyboardEvent } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowRight, Trophy } from "lucide-react";
import { SportIcon } from "@/components/home/SportIcon";
import { BLUR, StatusMark, eventHref } from "@/components/events/hub/shared";
import { confettiOnce } from "@/components/events/hub/confetti";
import { dateRange, sportIcon, sportLabel, type HubEvent, type SeasonKey } from "@/lib/events-hub";
import { cn } from "@/lib/utils";

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// ---- Geometry (SVG units). A top-down stadium: stands (the 12 months), a running track,
// and the pitch in the middle. January starts at the top-left and the months run clockwise.
const W = 1200;
const H = 620;
const CX = 600;
const CY = 300;
const OUT = { rx: 470, ry: 235 }; // outside of the stands
const IN = { rx: 385, ry: 172 }; // inside of the stands
const PIN = { rx: 410, ry: 190 }; // where pins sit
const LABEL = { rx: 448, ry: 218 }; // month names
const START = -150; // degrees: January's first edge (top-left)
const rad = (d: number) => (d * Math.PI) / 180;
// Rounded to 1/100 px so the server and the browser print the same numbers (no hydration warning).
const r2 = (n: number) => Math.round(n * 100) / 100;
const pt = (deg: number, r: { rx: number; ry: number }) => ({ x: r2(CX + r.rx * Math.cos(rad(deg))), y: r2(CY + r.ry * Math.sin(rad(deg))) });
const pct = (p: { x: number; y: number }) => ({ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` });

function sector(m: number) {
  const a = START + m * 30;
  const b = a + 30;
  const o1 = pt(a, OUT);
  const o2 = pt(b, OUT);
  const i2 = pt(b, IN);
  const i1 = pt(a, IN);
  return `M${o1.x} ${o1.y} A${OUT.rx} ${OUT.ry} 0 0 1 ${o2.x} ${o2.y} L${i2.x} ${i2.y} A${IN.rx} ${IN.ry} 0 0 0 ${i1.x} ${i1.y} Z`;
}

const dayAngle = (iso: string) => {
  const m = Number(iso.slice(5, 7)) - 1;
  const days = new Date(Date.UTC(Number(iso.slice(0, 4)), m + 1, 0)).getUTCDate();
  const f = (Number(iso.slice(8, 10)) - 0.5) / days;
  return START + m * 30 + 3 + f * 24; // keep clear of the aisles
};

export type Pin = { e: HubEvent; month: number; angle: number; lift: number };

/** Pins for the dated events of a season; several in one month fan out so labels never touch. */
export function placePins(list: HubEvent[]): Pin[] {
  const dated = list.filter((e) => e.start && !e.yearOnly);
  const pins: Pin[] = [];
  for (let m = 0; m < 12; m++) {
    const inMonth = dated.filter((e) => Number(e.start!.slice(5, 7)) - 1 === m);
    if (!inMonth.length) continue;
    let angles = inMonth.map((e) => dayAngle(e.start!));
    const crowded = angles.some((a, i) => i > 0 && a - angles[i - 1] < 7);
    if (crowded) {
      const a0 = START + m * 30 + 5;
      const span = 20;
      angles = inMonth.map((_, i) => (inMonth.length === 1 ? a0 + span / 2 : a0 + (span * i) / (inMonth.length - 1)));
    }
    inMonth.forEach((e, i) => pins.push({ e, month: m, angle: angles[i], lift: i % 2 }));
  }
  return pins;
}

const statusWord = (e: HubEvent) => (e.status === "live" ? "live now" : e.status === "finished" ? "finished" : e.status === "registration-open" ? "registration open" : "upcoming");
export const pinLabel = (e: HubEvent) => [e.name, dateRange(e), statusWord(e)].filter(Boolean).join(", ");

// ---- The event shown on the pitch.

export function EventCard({ e, compact = false }: { e: HubEvent; compact?: boolean }) {
  const range = dateRange(e);
  return (
    <div className={cn("flex gap-4", compact ? "items-start" : "items-center")}>
      <span className={cn("relative block shrink-0 overflow-hidden rounded-md bg-raised", compact ? "h-[120px] w-[96px]" : "h-[132px] w-[104px]")}>
        {e.poster ? (
          <Image src={e.poster} alt="" fill sizes="110px" placeholder="blur" blurDataURL={BLUR} className="object-cover" />
        ) : (
          <SportIcon aria-hidden sport={sportIcon(e.sport)} strokeWidth={1.2} className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-ink/25" />
        )}
      </span>
      <div className="min-w-0 flex-1 text-left">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-display text-[14px] font-extrabold uppercase tracking-[0.04em] text-accent">{e.code}</span>
          <StatusMark status={e.status} className="text-[11px]" />
        </div>
        <p className="mt-1 line-clamp-2 font-display text-[24px] font-extrabold uppercase leading-[0.95] text-ink md:text-[28px]">{e.name}</p>
        <p className="mt-1.5 truncate text-[13px] text-ink/70">{[range ?? "Date not on record", e.venue, sportLabel(e.sport)].filter(Boolean).join(" · ")}</p>
        {e.champions[0] && (
          <button
            type="button"
            onClick={(ev) => confettiOnce(ev.clientX, ev.clientY)}
            className="tap-44 group/champ mt-1.5 flex max-w-full items-center gap-1.5 truncate text-[13px] font-medium text-ink"
          >
            <Trophy aria-hidden className="h-3.5 w-3.5 shrink-0 text-accent transition-transform group-hover/champ:-translate-y-0.5" />
            <span className="truncate">{e.champions[0].names}</span>
          </button>
        )}
        <Link href={eventHref(e)} className="group/link mt-2 inline-flex min-h-[32px] items-center gap-1 text-[13px] font-semibold text-accent">
          Results &amp; photos
          <ArrowRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

/**
 * The stadium for one season. Hover a pin to preview it on the pitch, click to lock it, click
 * again to open it. ←/→ walk the pins round the ring; ↑/↓ change season (handled by the parent).
 */
export function Stadium({
  season,
  list,
  pins,
  selected,
  onSelect,
  onOpen,
  todayAngle,
}: {
  season: SeasonKey;
  list: HubEvent[];
  pins: Pin[];
  selected: HubEvent | null;
  onSelect: (e: HubEvent) => void;
  onOpen: (e: HubEvent) => void;
  todayAngle: number | null;
}) {
  const reduce = Boolean(useReducedMotion());
  const [hoverPin, setHoverPin] = useState<string | null>(null);
  const [hoverMonth, setHoverMonth] = useState<number | null>(null);
  const shown = (hoverPin && list.find((e) => e.id === hoverPin)) || selected;
  const hotMonth = hoverPin ? (pins.find((p) => p.e.id === hoverPin)?.month ?? null) : hoverMonth;
  const empty = list.length === 0;
  const counts = useMemo(() => Array.from({ length: 12 }, (_, m) => pins.filter((p) => p.month === m).length), [pins]);
  const label = season === "undated" ? "undated events" : String(season);

  const onKey = (ev: KeyboardEvent) => {
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    if (!pins.length) return;
    ev.preventDefault();
    const i = pins.findIndex((p) => p.e.id === selected?.id);
    const next = pins[(i + (ev.key === "ArrowRight" ? 1 : -1) + pins.length) % pins.length];
    onSelect(next.e);
    requestAnimationFrame(() => document.getElementById(`pin-${next.e.id}`)?.focus());
  };

  return (
    <div data-theme="dark" className="relative mx-auto w-full max-w-[1100px]" style={{ aspectRatio: `${W} / ${H}` }} onKeyDown={onKey}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className={cn("absolute inset-0 h-full w-full transition-opacity duration-500", empty && "opacity-60")}>
        <defs>
          <pattern id="seats" width="9" height="9" patternUnits="userSpaceOnUse">
            <circle cx="4.5" cy="4.5" r="1.3" fill="#f5f1e8" fillOpacity="0.09" />
          </pattern>
          <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3fcfca" stopOpacity="0.02" />
            <stop offset="1" stopColor="#3fcfca" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        {/* Stands: one block per month, alternate blocks a shade lighter. */}
        {MONTHS.map((name, m) => {
          const mid = START + m * 30 + 15;
          const l = pt(mid, LABEL);
          const hot = hotMonth === m;
          return (
            <g key={name} onPointerEnter={() => setHoverMonth(m)} onPointerLeave={() => setHoverMonth(null)} style={{ pointerEvents: "all" }}>
              <path d={sector(m)} fill={hot ? "#1d4a44" : m % 2 ? "#163934" : "#13312d"} stroke={hot ? "#3fcfca" : "#0b1a18"} strokeWidth={hot ? 2 : 3} className="transition-[fill] duration-200" />
              {empty && <path d={sector(m)} fill="url(#seats)" />}
              <text x={l.x} y={l.y + 5} textAnchor="middle" className="font-display" fontSize="16" fontWeight="800" fill={hot ? "#3fcfca" : "#f5f1e8"} fillOpacity={hot ? 1 : 0.6} style={{ letterSpacing: "0.06em" }}>
                {name.toUpperCase()}
              </text>
              {hot && counts[m] === 0 && (
                <text x={pt(mid, PIN).x} y={pt(mid, PIN).y + 4} textAnchor="middle" fontSize="11" fill="#f5f1e8" fillOpacity="0.55">
                  No events
                </text>
              )}
            </g>
          );
        })}

        {/* Track: two lane lines. */}
        <ellipse cx={CX} cy={CY} rx={IN.rx - 6} ry={IN.ry - 6} fill="#0f2724" />
        {[14, 26].map((d) => (
          <ellipse key={d} cx={CX} cy={CY} rx={IN.rx - d} ry={IN.ry - d} fill="none" stroke="#f5f1e8" strokeOpacity="0.14" strokeWidth="1.5" />
        ))}

        {/* Pitch markings. */}
        <g fill="none" stroke="#f5f1e8" strokeOpacity="0.07" strokeWidth="2">
          <rect x="370" y="200" width="460" height="200" rx="6" />
          <path d="M600 200v200" />
          <circle cx="600" cy="300" r="38" />
          <rect x="370" y="250" width="44" height="100" />
          <rect x="786" y="250" width="44" height="100" />
        </g>

        {/* Leader lines and event codes outside the ring. */}
        {pins.map((p) => {
          const a = pt(p.angle, PIN);
          const reach = 30 + p.lift * 26;
          const b = pt(p.angle, { rx: OUT.rx + reach, ry: OUT.ry + reach * 0.55 });
          const c = Math.cos(rad(p.angle));
          const anchor = c > 0.3 ? "start" : c < -0.3 ? "end" : "middle";
          const hot = hoverPin === p.e.id || selected?.id === p.e.id;
          return (
            <motion.g key={`${season}-${p.e.id}`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduce ? 0 : 0.35 }}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={hot ? "#3fcfca" : "#f5f1e8"} strokeOpacity={hot ? 0.9 : 0.3} strokeWidth="1.5" />
              <text x={b.x + (anchor === "start" ? 6 : anchor === "end" ? -6 : 0)} y={b.y + (anchor === "middle" ? (Math.sin(rad(p.angle)) < 0 ? -6 : 16) : 5)} textAnchor={anchor} className="font-display" fontSize="15" fontWeight="800" fill={hot ? "#3fcfca" : "#f5f1e8"} fillOpacity={hot ? 1 : 0.8}>
                {p.e.code}
              </text>
            </motion.g>
          );
        })}

        {/* Today: a floodlight beam from the centre to today's place on the ring. */}
        {todayAngle !== null &&
          (() => {
            const tip = pt(todayAngle, OUT);
            const l = pt(todayAngle - 3, OUT);
            const r = pt(todayAngle + 3, OUT);
            const t = pt(todayAngle, { rx: OUT.rx + 22, ry: OUT.ry + 14 });
            return (
              <g>
                <motion.polygon points={`${CX},${CY} ${l.x},${l.y} ${r.x},${r.y}`} fill="#3fcfca" fillOpacity="0.08" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} />
                <motion.line x1={CX} y1={CY} x2={tip.x} y2={tip.y} stroke="#3fcfca" strokeOpacity="0.8" strokeWidth="1.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: "easeOut" }} />
                <text x={t.x} y={t.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#3fcfca" style={{ letterSpacing: "0.16em" }}>
                  TODAY
                </text>
              </g>
            );
          })()}
      </svg>

      {/* Pins: real buttons over the drawing. They run out from the centre on a new season. */}
      <AnimatePresence>
        {pins.map((p, i) => {
          const at = pct(pt(p.angle, PIN));
          const hot = hoverPin === p.e.id || selected?.id === p.e.id;
          const finished = p.e.status === "finished";
          return (
            <motion.button
              key={`${season}-${p.e.id}`}
              id={`pin-${p.e.id}`}
              type="button"
              aria-label={pinLabel(p.e)}
              aria-pressed={selected?.id === p.e.id}
              data-cursor-sport={sportIcon(p.e.sport)}
              onPointerEnter={() => setHoverPin(p.e.id)}
              onPointerLeave={() => setHoverPin(null)}
              onFocus={() => setHoverPin(p.e.id)}
              onBlur={() => setHoverPin(null)}
              onClick={() => (selected?.id === p.e.id ? onOpen(p.e) : onSelect(p.e))}
              initial={reduce ? false : { left: "50%", top: "48%", scale: 0, opacity: 0 }}
              animate={{ left: at.left, top: at.top, scale: hot ? 1.3 : 1, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { scale: 0, opacity: 0, transition: { duration: 0.18 } }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 20, delay: i * 0.05 }}
              className={cn(
                "tap-44 absolute z-[2] -ml-[15px] -mt-[15px] flex h-[30px] w-[30px] items-center justify-center rounded-full border-2 shadow-[0_0_14px_rgba(63,207,202,0.45)]",
                finished ? "border-deep bg-[#f5f1e8] text-[#0b1a18]" : "border-deep bg-[#3fcfca] text-[#002e2c]",
                hot && "ring-2 ring-accent ring-offset-2 ring-offset-surface-2",
              )}
            >
              {p.e.status === "live" && <span aria-hidden className="absolute -inset-1.5 rounded-full border-2 border-accent motion-safe:animate-ping" />}
              <SportIcon aria-hidden sport={sportIcon(p.e.sport)} strokeWidth={2} className="h-4 w-4" />
            </motion.button>
          );
        })}
      </AnimatePresence>

      {/* The pitch: the chosen (or previewed) event, or the empty-season note. */}
      <div className="absolute flex items-center justify-center" style={{ left: `${(372 / W) * 100}%`, top: `${(196 / H) * 100}%`, width: `${(456 / W) * 100}%`, height: `${(208 / H) * 100}%` }}>
        <AnimatePresence mode="wait" initial={false}>
          {shown ? (
            <motion.div key={shown.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }} className="w-full rounded-xl bg-deep/85 p-3 backdrop-blur-sm">
              <EventCard e={shown} />
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
              <p className="font-display text-[22px] font-extrabold uppercase leading-tight text-ink">{empty ? `No events on record for ${label}.` : "Pick an event"}</p>
              {empty && (
                <Link href="/contact?topic=events" className="group mt-2 inline-flex min-h-[40px] items-center gap-1 text-[14px] font-semibold text-accent">
                  Know about one? Tell us
                  <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
