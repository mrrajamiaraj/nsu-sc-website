"use client";

import { useId } from "react";
import { ANTON } from "@/components/achievements/report/shared";
import { TYPE_LABEL, type EntryType } from "@/lib/trophy";
import { cn } from "@/lib/utils";
import s from "./shelf.module.css";
import type { TypeFilter } from "@/components/achievements/trophy/FilterBar";

// The hero's trophy shelf: four small awards (trophy, medal, star badge, flag) on a dark shelf,
// each with its count engraved on a plate. Brushed steel with teal trim, never gold. Hover
// lifts an award and runs a glint across it; a click filters the room to that type.

const SHELF: EntryType[] = ["title", "podium", "individual", "milestone"];

function Award({ type, id }: { type: EntryType; id: string }) {
  const steel = `url(#steel-${id})`;
  const edge = "#3fcfca";
  switch (type) {
    case "title":
      return (
        <>
          <path d="M18 10h28v14c0 10-6 17-14 17s-14-7-14-17z" fill={steel} stroke={edge} strokeWidth="1.5" />
          <path d="M18 14h-7c0 8 4 12 9 13M46 14h7c0 8-4 12-9 13" fill="none" stroke={edge} strokeWidth="2" strokeLinecap="round" />
          <path d="M29 41h6v8h-6z" fill={steel} />
          <path d="M22 49h20l2 7H20z" fill={steel} stroke={edge} strokeWidth="1.2" />
          <rect x="17" y="56" width="30" height="5" rx="1" fill="#0b211f" stroke={edge} strokeWidth="1" />
        </>
      );
    case "podium":
      return (
        <>
          <path d="M20 4l9 22M44 4l-9 22" stroke={edge} strokeWidth="6" strokeLinecap="square" />
          <path d="M20 4l9 22M44 4l-9 22" stroke="#0b211f" strokeWidth="2" />
          <circle cx="32" cy="40" r="16" fill={steel} stroke={edge} strokeWidth="1.5" />
          <circle cx="32" cy="40" r="11" fill="none" stroke="#0b211f" strokeOpacity="0.35" strokeWidth="1" />
          <text x="32" y="45.5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0b211f" fontFamily="var(--font-display), sans-serif">
            2
          </text>
        </>
      );
    case "individual":
      return (
        <>
          <path d="M24 36l-6 24 8-4 6 6 2-26zM40 36l6 24-8-4-6 6-2-26z" fill={edge} opacity="0.85" />
          <circle cx="32" cy="27" r="20" fill={steel} stroke={edge} strokeWidth="1.5" />
          <path d="M32 14l3.8 8.2 9 1-6.7 6.1 1.9 8.8L32 33.6l-8 4.5 1.9-8.8-6.7-6.1 9-1z" fill="#0b211f" opacity="0.8" />
        </>
      );
    default:
      return (
        <>
          <rect x="16" y="6" width="3" height="54" rx="1.5" fill={steel} />
          <path d="M19 9c8-4 14 4 22 0s10-3 12-1v20c-2-2-4-3-12 1s-14-4-22 0z" fill={edge} opacity="0.9" />
          <path d="M19 9c8-4 14 4 22 0" fill="none" stroke="#0b211f" strokeOpacity="0.3" strokeWidth="1" />
          <rect x="11" y="58" width="13" height="4" rx="1" fill="#0b211f" stroke={edge} strokeWidth="1" />
        </>
      );
  }
}

export function TrophyShelf({ counts, type, onType }: { counts: Record<TypeFilter, number>; type: TypeFilter; onType: (t: TypeFilter) => void }) {
  const uid = useId().replace(/:/g, "");
  return (
    <div className="w-full max-w-[460px]">
      <ul className="grid grid-cols-4 gap-2">
        {SHELF.map((t) => {
          const active = type === t;
          const empty = counts[t] === 0;
          const id = `${uid}-${t}`;
          return (
            <li key={t}>
              <button
                type="button"
                aria-pressed={active}
                disabled={empty}
                onClick={() => onType(active ? "all" : t)}
                className="group flex w-full flex-col items-center rounded-md pt-2 outline-none transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="sr-only">
                  {counts[t]} {TYPE_LABEL[t].tally}. {active ? "Showing only these; press to show everything." : "Show only these."}
                </span>
                {/* The award: lifts and glints on hover or focus. */}
                <span aria-hidden className="relative block h-[64px] w-[64px] transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5 motion-reduce:transition-none">
                  <svg viewBox="0 0 64 64" className="pointer-events-none h-full w-full overflow-visible drop-shadow-[0_6px_6px_rgba(0,0,0,0.35)]">
                    <defs>
                      <linearGradient id={`steel-${id}`} x1="0" x2="1" y1="0" y2="1">
                        <stop offset="0" stopColor="#eef4f2" />
                        <stop offset="0.45" stopColor="#b9cbc8" />
                        <stop offset="1" stopColor="#6f8b87" />
                      </linearGradient>
                      <linearGradient id={`glint-${id}`} x1="0" x2="1" y1="0" y2="0.4">
                        <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
                        <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
                        <stop offset="0.65" stopColor="#fff" stopOpacity="0" />
                      </linearGradient>
                      <mask id={`shape-${id}`}>
                        <g fill="#fff" stroke="#fff">
                          <Award type={t} id={id} />
                        </g>
                      </mask>
                    </defs>
                    <Award type={t} id={id} />
                    <g mask={`url(#shape-${id})`}>
                      <rect className={s.glint} x="-64" y="0" width="64" height="64" fill={`url(#glint-${id})`} />
                    </g>
                  </svg>
                </span>
                {/* The engraved plate. */}
                <span
                  aria-hidden
                  className={cn(
                    "mt-2 flex w-full flex-col items-center border bg-surface-2 px-1 pb-1.5 pt-1 transition-colors",
                    active ? "border-accent" : "border-hi/10 group-hover:border-hi/25",
                  )}
                >
                  <span className={cn(ANTON, "text-[28px] leading-none text-ink")}>{counts[t]}</span>
                  <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/60">{TYPE_LABEL[t].tab}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {/* The shelf itself: one dark ledge with a lit top edge. */}
      <div aria-hidden className="mt-1 h-2 rounded-sm border-t border-hi/15 bg-surface-2 shadow-[0_8px_14px_-6px_rgba(0,0,0,0.6)]" />
    </div>
  );
}
