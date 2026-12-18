"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { m as motion, useInView } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { FlapText } from "@/components/home/matchday/SplitFlap";
import { ANTON, MEDAL, MONO, Stamp, useCopy } from "@/components/events/season/parts";
import { dateRange, type HubEvent } from "@/lib/events-hub";
import { taka, type ResultRow } from "@/lib/season-view";
import { SITE_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

const shareText = (e: HubEvent, r: ResultRow) =>
  `${r.category ? `${r.category} champions` : "Champions"} at ${e.name}: ${r.champion}${r.runnerUp ? ` (runners-up: ${r.runnerUp})` : ""}. ${SITE_URL}${e.href}`;

function ShareResult({ e, r }: { e: HubEvent; r: ResultRow }) {
  const { copied, copy } = useCopy();
  return (
    <button type="button" onClick={() => copy(shareText(e, r))} aria-live="polite" className={cn(MONO, "min-h-[36px] text-[11px] font-bold uppercase tracking-[0.16em] text-accent hover:underline")}>
      {copied ? "Copied ✓" : "Copy this result"}
    </button>
  );
}

// ---- E. Results: a compact podium (2 · 1 · 3), and for several categories a scoreboard above it.

const OUTLINE = (c: string) => ({ color: "transparent", WebkitTextStroke: `1.5px ${c}` });
const initials = (name: string) =>
  name
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

function photoFor(e: HubEvent, row: ResultRow | null): string | null {
  const photos = e.details.championPhotos;
  const keys = Object.keys(photos);
  if (!keys.length || !row) return null;
  const hit = keys.find((k) => k.toLowerCase() === (row.category ?? "").toLowerCase());
  if (hit) return photos[hit];
  return keys.length === 1 && !row.category ? photos[keys[0]] : null;
}

type Step = { place: 1 | 2 | 3; label: string; name: string | null; h: number; photo: string | null };

function Roundel({ s }: { s: Step }) {
  return (
    <span className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-surface" style={{ borderColor: MEDAL[s.place] }}>
      {s.photo ? (
        <Image src={s.photo} alt="" fill sizes="72px" className="object-cover" />
      ) : (
        <span aria-hidden className={cn(ANTON, "text-[26px] !leading-none text-ink")}>
          {s.name ? initials(s.name) : "?"}
        </span>
      )}
    </span>
  );
}

export function Podium({ e, row, pending }: { e: HubEvent; row: ResultRow | null; pending: boolean }) {
  const reduce = Boolean(useReducedMotion());
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const photo = photoFor(e, row);
  const steps: Step[] = [
    { place: 2, label: "Runner-up", name: row?.runnerUp ?? null, h: 120, photo: null },
    { place: 1, label: "Champion", name: row?.champion ?? null, h: 170, photo },
    { place: 3, label: "Second runner-up", name: row?.third ?? null, h: 92, photo: null },
  ];
  const decided = e.end ?? e.start;
  const play = seen || reduce;
  return (
    <div ref={ref}>
      <ol aria-label={row?.category ? `${row.category} podium` : "Podium"} className="mx-auto grid max-w-[720px] grid-cols-[1fr_1.15fr_1fr] items-end gap-2 sm:gap-3">
        {steps.map((s, i) => {
          const empty = !s.name;
          return (
            <li key={s.place} className="flex min-w-0 flex-col items-center text-center">
              {empty ? (
                <span className="mb-3 flex h-[72px] items-center">
                  <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border border-dashed border-hi/25" aria-hidden />
                </span>
              ) : (
                <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={play ? { opacity: 1, scale: 1 } : undefined} transition={reduce ? { duration: 0 } : { delay: 0.3 + i * 0.08, duration: 0.35 }} className="mb-3 block">
                  <Roundel s={s} />
                </motion.span>
              )}
              <div className="mb-3 min-h-[44px] w-full [perspective:600px]">
                {empty ? (
                  pending ? <Stamp /> : <span className={cn(MONO, "text-[10px] font-bold uppercase tracking-[0.16em] text-ink/50")}>Not on record</span>
                ) : (
                  <motion.p
                    initial={{ rotateX: -90, opacity: 0 }}
                    animate={play ? { rotateX: 0, opacity: 1 } : undefined}
                    transition={reduce ? { duration: 0 } : { delay: 0.4 + i * 0.08, duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
                    className={cn(ANTON, "line-clamp-2 origin-bottom px-1 text-[16px] !leading-[1.05] text-ink sm:text-[20px]")}
                  >
                    {s.name}
                  </motion.p>
                )}
                <p className={cn(MONO, "mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-ink/60 sm:text-[10px] sm:tracking-[0.18em]")}>{s.label}</p>
              </div>
              <motion.div
                initial={{ scaleY: 0 }}
                animate={play ? { scaleY: 1 } : undefined}
                transition={reduce ? { duration: 0 } : { delay: i * 0.08, duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
                style={{ height: s.h, borderTopColor: empty ? undefined : MEDAL[s.place] }}
                className={cn("flex w-full origin-bottom items-center justify-center rounded-t-[4px]", empty ? "border border-b-0 border-dashed border-hi/25" : "border-t-[3px] bg-surface-2")}
              >
                <span aria-hidden className={cn(ANTON, "text-[48px] !leading-none sm:text-[64px]")} style={OUTLINE(empty ? "rgb(var(--c-hi) / 0.25)" : MEDAL[s.place])}>
                  {s.place}
                </span>
              </motion.div>
            </li>
          );
        })}
      </ol>
      <div className="mx-auto max-w-[720px] border-t border-hi/10" />
      {pending && !row?.champion && decided && !e.yearOnly && (
        <p className={cn(MONO, "mt-4 text-center text-[11px] font-bold uppercase tracking-[0.18em] text-ink/70")}>Podium decided on {dateRange({ start: decided, end: null, yearOnly: false })?.replace(/ \d{4}$/, "")}</p>
      )}
    </div>
  );
}

/** Mono lines under the podium: the final, the player of the tournament, and a copy button. */
function ResultLines({ e, row }: { e: HubEvent; row: ResultRow | null }) {
  const lines = [e.details.finalScore && `Final · ${e.details.finalScore}`, e.bestPlayer && `Player of the tournament · ${e.bestPlayer}`].filter(Boolean) as string[];
  if (!lines.length && !row?.champion) return null;
  return (
    <div className="mx-auto mt-5 flex max-w-[720px] flex-col items-center gap-1.5 text-center">
      {lines.map((l) => (
        <p key={l} className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.16em] text-ink/80 sm:text-[12px]")}>
          {l}
        </p>
      ))}
      {row?.champion && <ShareResult e={e} r={row} />}
    </div>
  );
}

/** Several categories: scoreboard rows; picking one swaps the podium below. */
export function Results({ e, rows }: { e: HubEvent; rows: ResultRow[] }) {
  const [pick, setPick] = useState(0);
  const pending = e.status !== "finished";
  const row = rows[pick] ?? null;
  const hasThird = rows.some((r) => r.third);
  return (
    <div>
      {rows.length > 1 && (
        <div className="mb-10">
          <div className={cn(MONO, "hidden gap-4 border-b border-hi/20 px-4 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-ink/60 md:grid", hasThird ? "grid-cols-[200px_minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]" : "grid-cols-[200px_minmax(0,1.5fr)_minmax(0,1fr)]")}>
            <span>Category</span>
            <span>Champion</span>
            <span>Runner-up</span>
            {hasThird && <span>Second runner-up</span>}
          </div>
          <ul aria-label="Categories: pick one to see its podium">
            {rows.map((r, i) => {
              const on = i === pick;
              return (
                <li key={r.category ?? i} className="border-b border-hi/10">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPick(i)}
                    className={cn(
                      "relative grid w-full gap-x-4 gap-y-1 px-4 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent md:items-center",
                      hasThird ? "md:grid-cols-[200px_minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]" : "md:grid-cols-[200px_minmax(0,1.5fr)_minmax(0,1fr)]",
                      on ? "bg-surface" : "hover:bg-hi/[0.03]",
                    )}
                  >
                    <span aria-hidden className={cn("absolute inset-y-0 left-0 w-[3px] bg-[#3fcfca] transition-opacity", on ? "opacity-100" : "opacity-0")} />
                    <span className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.16em]", on ? "text-accent" : "text-ink/70")}>{r.category ?? "Champions"}</span>
                    <span className={cn(ANTON, "min-w-0 text-[22px] !leading-[1.05] text-ink")}>{r.champion ?? (pending ? <Stamp /> : "")}</span>
                    <span className="min-w-0 text-[15px] text-ink/75">
                      <span className={cn(MONO, "mr-2 text-[10px] uppercase tracking-[0.16em] text-ink/55 md:hidden")}>Runner-up</span>
                      {r.runnerUp ?? ""}
                    </span>
                    {hasThird && (
                      <span className="min-w-0 text-[15px] text-ink/65">
                        <span className={cn(MONO, "mr-2 text-[10px] uppercase tracking-[0.16em] text-ink/55 md:hidden")}>3rd</span>
                        {r.third ?? ""}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div aria-live="polite">
        {rows.length > 1 && row && <p className={cn(MONO, "mb-6 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-accent")}>{row.category ?? "Champions"}</p>}
        <Podium key={row?.category ?? pick} e={e} row={row} pending={pending} />
      </div>
      <ResultLines e={e} row={row} />
    </div>
  );
}

// ---- F. Awards: printed citations, no icons.

export function Awards({ e }: { e: HubEvent }) {
  if (!e.bestPlayer) return null;
  return (
    <dl className="border-t border-hi/10">
      <div className="grid gap-2 border-b border-hi/10 py-6 md:grid-cols-[260px_minmax(0,1fr)] md:items-baseline">
        <dt className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.18em] text-ink/65")}>Player of the tournament</dt>
        <dd className={cn(ANTON, "text-[32px] !leading-[1] text-ink md:text-[40px]")}>{e.bestPlayer}</dd>
      </div>
    </dl>
  );
}

// ---- C. By the numbers: one split-flap strip.

export function Numbers({ stats, pending }: { stats: { v: number; l: string }[]; pending: boolean }) {
  const reduce = Boolean(useReducedMotion());
  const ref = useRef<HTMLDListElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const items = stats.length ? stats.map((s) => ({ ...s, empty: false })) : pending ? ["Teams", "Players", "Matches", "Spectators"].map((l) => ({ v: 0, l, empty: true })) : [];
  return (
    <dl ref={ref} className={cn("grid grid-cols-2 border-y border-hi/10", items.length >= 3 && "md:grid-cols-4", items.length === 3 && "md:grid-cols-3", items.length === 1 && "grid-cols-1")}>
      {items.map((s, i) => (
        <div key={s.l} className={cn("flex flex-col items-start gap-3 px-1 py-7 md:px-6", i % 2 === 1 && "border-l border-hi/10 pl-5", i > 0 && "md:border-l md:border-hi/10 md:pl-6", i >= 2 && "border-t border-hi/10 md:border-t-0")}>
          <dd className="order-1">
            {s.empty ? (
              <>
                <span className="sr-only">To be announced</span>
                <FlapText text="––" still className="flap-anton flap-pending text-[44px] md:text-[56px]" />
              </>
            ) : (
              <>
                <span className="sr-only">{s.v}</span>
                <FlapText text={String(s.v).padStart(2, "0")} charset="0123456789" play={seen} still={reduce} delay={i * 140} className="flap-anton text-[44px] md:text-[56px]" />
              </>
            )}
          </dd>
          <dt className={cn(MONO, "order-2 text-[11px] font-bold uppercase tracking-[0.2em] text-ink/65")}>{s.l}</dt>
        </div>
      ))}
    </dl>
  );
}

// ---- D. Prize purse: a printed prize voucher.

// A faint guilloché: overlapping sine waves in a 240×60 tile, used as a mask so it takes the ink colour.
const WAVES = Array.from({ length: 6 }, (_, i) => {
  const a = 8 + i * 3.5;
  const o = i * 10;
  return `<path d='M${-o} 30 q30 ${-a} 60 0 t60 0 t60 0 t60 0 t60 0' />`;
}).join("");
const GUILLOCHE = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='240' height='60' fill='none' stroke='black' stroke-width='0.8'>${WAVES}</svg>`)}")`;

const PLACES = [
  { place: 1 as const, n: "1st", label: "Champion", key: "first" as const },
  { place: 2 as const, n: "2nd", label: "Runner-up", key: "second" as const },
  { place: 3 as const, n: "3rd", label: "Second runner-up", key: "third" as const },
];

function Notch({ className }: { className: string }) {
  return <span aria-hidden className={cn("absolute h-5 w-5 rounded-full border border-hi/10 bg-page", className)} />;
}

export function PrizeVoucher({ e, total }: { e: HubEvent; total: string | null }) {
  const serial = ["NO.", [e.series.code, e.season ? `S${e.season}` : null, e.year].filter(Boolean).join("-")].join(" ");
  return (
    <div className="relative overflow-hidden rounded-[6px] border border-hi/10 bg-surface-2 md:grid md:min-h-[200px] md:grid-cols-[30%_70%]">
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-ink opacity-[0.04]" style={{ WebkitMaskImage: GUILLOCHE, maskImage: GUILLOCHE, WebkitMaskSize: "240px 60px", maskSize: "240px 60px" }} />
      <span className={cn(MONO, "absolute right-4 top-3 text-[10px] font-bold uppercase tracking-[0.18em] text-ink/60")}>BDT (৳)</span>
      <span className={cn(MONO, "absolute bottom-3 right-4 text-[10px] font-bold uppercase tracking-[0.18em] text-ink/60")}>{serial}</span>

      {/* The stub */}
      <div className="relative flex flex-col justify-center px-6 pb-8 pt-10 md:px-8 md:py-8">
        <p className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.2em] text-ink/70")}>Total purse</p>
        <div className="mt-3">{total ? <p className={cn(ANTON, "text-[48px] !leading-none text-accent md:text-[56px] xl:text-[64px]")}>{total}</p> : <Stamp className="text-[13px]" />}</div>
        {/* Perforation: across on phones, down on desktop; half-circle notches at its ends. */}
        <span aria-hidden className="absolute inset-x-4 bottom-0 border-t-2 border-dashed border-hi/25 md:inset-x-auto md:inset-y-4 md:right-0 md:border-l-2 md:border-t-0" />
        <Notch className="-bottom-2.5 -left-2.5 md:-top-2.5 md:bottom-auto md:left-auto md:-right-2.5" />
        <Notch className="-bottom-2.5 -right-2.5 md:-bottom-2.5 md:-right-2.5" />
      </div>

      {/* The places */}
      <dl className="relative grid divide-y divide-hi/10 px-4 pb-10 pt-4 md:grid-cols-3 md:divide-x md:divide-y-0 md:px-6 md:py-8">
        {PLACES.map((p) => {
          const raw = e.prize[p.key];
          return (
            <div key={p.place} className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 py-4 md:flex md:flex-col md:items-start md:gap-2 md:px-5 md:py-0">
              <span aria-hidden className="hidden h-[2px] w-full md:block" style={{ background: MEDAL[p.place] }} />
              <span aria-hidden className={cn(ANTON, "border-t-2 pt-1 text-[32px] !leading-none md:mt-2 md:border-t-0 md:pt-0 md:text-[40px]")} style={{ color: MEDAL[p.place], borderColor: MEDAL[p.place] }}>
                {p.n}
              </span>
              <dt className={cn(MONO, "text-[10px] font-bold uppercase tracking-[0.18em] text-ink/70")}>{p.label}</dt>
              <dd className="justify-self-end md:justify-self-auto">{raw ? <span className={cn(ANTON, "text-[24px] !leading-none text-ink md:text-[28px]")}>{taka(raw)}</span> : <Stamp />}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
