"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { anton } from "@/components/achievements/report/fonts";
import { cn } from "@/lib/utils";
import s from "./floodlight.module.css";

// The night stadium behind the admin's sign-in screens: sky, stands, the floodlight head and its
// beam, motes in the light. Decoration only. The login switches it on with the pull cord; the
// other screens (forgot / reset password, invitation) open with the lights already on.

// The order the 12 lamp cells strike up in (a real bank never lights in reading order).
const CELL_ORDER = [5, 0, 10, 3, 8, 1, 11, 6, 2, 9, 4, 7];

// Motes: fixed pseudo-random values, so the server and the browser draw the same ones.
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const MOTES = (() => {
  const r = seeded(1995);
  return Array.from({ length: 26 }, (_, i) => ({
    x: `${(24 + r() * 72).toFixed(1)}%`,
    y: `${(22 + r() * 72).toFixed(1)}%`,
    s: `${(1 + r() * 2).toFixed(1)}px`,
    d: `${(7 + r() * 8).toFixed(1)}s`,
    dx: `${(r() * 50 - 25).toFixed(0)}px`,
    delay: `${(-r() * 12).toFixed(1)}s`,
    teal: i % 6 === 0,
  }));
})();

export const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3fcfca] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f2724]";
export const field =
  "block h-12 w-full rounded-[10px] border bg-[#0b1a18] pl-11 pr-4 text-[16px] text-[#f4f1ea] placeholder:text-[#f4f1ea]/40 transition-[border-color,box-shadow] focus:border-[#3fcfca] focus:outline-none focus:shadow-[0_0_0_3px_rgba(63,207,202,0.18),0_0_18px_rgba(63,207,202,0.18)] autofill:shadow-[inset_0_0_0_1000px_#0b1a18] autofill:[-webkit-text-fill-color:#f4f1ea] autofill:[caret-color:#f4f1ea]";

export function Scenery() {
  return (
    <div aria-hidden className={s.stage}>
      <div className={s.sky} />
      <svg className={s.grain}>
        <filter id="fl-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#fl-grain)" />
      </svg>
      <div className={s.floorGlow} />
      <svg className={s.stadium} viewBox="0 0 1000 200" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.5">
        {/* Stands, left and right, with roofs */}
        <path vectorEffect="non-scaling-stroke" d="M0 70 L90 58 L210 58 L300 96 L300 150 M0 104 L120 96 L240 96 M0 130 L150 124 L280 124" />
        <path vectorEffect="non-scaling-stroke" d="M1000 70 L910 58 L790 58 L700 96 L700 150 M1000 104 L880 96 L760 96 M1000 130 L850 124 L720 124" />
        <path vectorEffect="non-scaling-stroke" d="M300 96 L700 96 M330 120 L670 120" />
        {/* Pitch: touchline, halfway line, centre circle */}
        <path vectorEffect="non-scaling-stroke" d="M40 168 L960 168 M500 168 L500 200" />
        <ellipse vectorEffect="non-scaling-stroke" cx="500" cy="186" rx="70" ry="12" />
      </svg>

      <div className={s.glow}>
        <div className={s.beamEdge} />
        <div className={s.beam} />
      </div>
      <div className={s.particles}>
        {MOTES.map((m, i) => (
          <span
            key={i}
            className={cn(s.mote, m.teal && s.moteTeal)}
            style={{ "--x": m.x, "--y": m.y, "--s": m.s, "--d": m.d, "--dx": m.dx, "--delay": m.delay } as CSSProperties}
          />
        ))}
      </div>

      <span className={s.pole} />
      <svg className={s.head} viewBox="0 0 132 96">
        {/* yoke behind the head */}
        <path d="M20 88 L20 96 M112 88 L112 96" stroke="#2a3533" strokeWidth="4" />
        <rect className={s.frame} x="4" y="6" width="124" height="84" rx="7" />
        {Array.from({ length: 12 }, (_, n) => {
          const col = n % 4;
          const row = Math.floor(n / 4);
          const x = 11 + col * 28.5;
          const y = 13 + row * 24.5;
          const style = { "--i": CELL_ORDER.indexOf(n) } as CSSProperties;
          return (
            <g key={n} style={style}>
              <rect className={s.cell} style={style} x={x} y={y} width="25" height="21" rx="3" />
              <rect className={s.cellGlow} style={style} x={x - 2} y={y - 2} width="29" height="25" rx="5" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** A sign-in screen with the lights on: the card in the beam, the crest, an Anton title. */
export function FloodlightPage({ title, subline, logoUrl = null, wide = false, children }: { title: string; subline?: ReactNode; logoUrl?: string | null; wide?: boolean; children: ReactNode }) {
  return (
    <main data-theme="dark" data-lights="on" data-ready="" className={cn(s.scene, anton.variable)}>
      <Scenery />
      <div className={s.cardSlot}>
        <section aria-labelledby="floodlight-title" className={cn(s.card, wide && s.cardWide, "p-6 sm:p-8")}>
          <Link href="/" aria-label="NSU Games & Sports Club home" className={cn("relative block h-10 w-10 rounded-full", focusRing)}>
            {logoUrl ? (
              <Image src={logoUrl} alt="" fill sizes="40px" className="object-contain" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3fcfca] text-[11px] font-bold text-[#002e2c]">NSU</span>
            )}
          </Link>
          <h1 id="floodlight-title" className="mt-5 text-[36px] uppercase leading-none tracking-[0.01em] text-[#f4f1ea] [font-family:var(--font-anton),Impact,sans-serif]">
            {title}
          </h1>
          {subline && <p className="mt-2 text-[14px] text-[#f4f1ea]/70">{subline}</p>}
          {children}
        </section>
      </div>
    </main>
  );
}

/** The floodlight screens' primary button (the login's own handles its cooldown). */
export const floodButton =
  "flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[#3fcfca] px-5 text-[16px] font-semibold text-[#002e2c] transition hover:-translate-y-px hover:bg-[#6fe0dc] active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none";
export const floodLabel = "mb-1.5 block text-[13px] font-semibold text-[#f4f1ea]/80";
export const floodError = "rounded-[10px] border border-[#ff9b8f]/30 bg-[#ff9b8f]/[0.08] px-4 py-3 text-[14px] text-[#ffc2ba]";
export const floodNotice = "rounded-[10px] border border-[#3fcfca]/25 bg-[#3fcfca]/[0.07] px-4 py-3 text-[14px] text-[#f4f1ea]/85";
