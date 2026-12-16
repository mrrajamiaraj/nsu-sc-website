"use client";

import type { JSX } from "react";
import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { Award, Check, Medal, Share2, Trophy } from "lucide-react";
import { Dialog } from "@/components/contact/interaction/Dialog";
import { FlapText } from "@/components/home/matchday/SplitFlap";
import { confettiOnce } from "@/components/events/hub/confetti";
import { ANTON, LABEL, MONO, useCopy } from "@/components/events/season/parts";
import type { HubEvent } from "@/lib/events-hub";
import { seasonLabel } from "@/lib/events-series";
import type { PrizeLine, ResultRow } from "@/lib/season-view";
import { SITE_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

const LED = "bg-deep [background-image:radial-gradient(rgba(245,241,232,0.06)_1px,transparent_1.2px)] [background-size:6px_6px]";

const shareText = (e: HubEvent, r: ResultRow) =>
  `${r.category ? `${r.category} champions` : "Champions"} at ${e.name}: ${r.champion}${r.runnerUp ? ` (runners-up: ${r.runnerUp})` : ""}. ${SITE_URL}${e.href}`;

function ShareResult({ e, r, className }: { e: HubEvent; r: ResultRow; className?: string }) {
  const { copied, copy } = useCopy();
  return (
    <button type="button" onClick={() => copy(shareText(e, r))} aria-live="polite" className={cn(MONO, "inline-flex min-h-[32px] items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-accent hover:underline", className)}>
      {copied ? <Check aria-hidden className="h-3.5 w-3.5" /> : <Share2 aria-hidden className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Share this result"}
    </button>
  );
}

// The winners card: a champion's moment, opened from the board.
function WinnersCard({ e, r, onClose }: { e: HubEvent; r: ResultRow | null; onClose: () => void }) {
  return (
    <Dialog open={r !== null} onClose={onClose} labelledBy="winners-title" variant="lightbox">
      {r && (
        <div className="m-auto flex w-full max-w-lg flex-col items-center px-2 py-8 text-center">
          <Trophy aria-hidden className="h-10 w-10 text-accent" />
          <p className={cn(LABEL, "mt-4")}>
            {e.name} · {r.category ?? "Champions"}
          </p>
          <h3 id="winners-title" className={cn(ANTON, "mt-3 text-[44px] !leading-[0.95] text-ink md:text-[60px]")}>
            {r.champion}
          </h3>
          {r.runnerUp && (
            <p className="mt-4 text-[16px] text-ink/75">
              Runners-up: <span className="font-semibold text-ink">{r.runnerUp}</span>
            </p>
          )}
          {r.third && <p className="mt-1 text-[15px] text-ink/65">Third: {r.third}</p>}
          <p className={cn(MONO, "mt-6 text-[11px] uppercase tracking-[0.16em] text-ink/50")}>{seasonLabel(e)}</p>
          <div className="mt-6">
            <ShareResult e={e} r={r} />
          </div>
        </div>
      )}
    </Dialog>
  );
}

/**
 * The results board: a stadium scoreboard, one row per category. Names flip in row by row when
 * the board comes into view; a row lights up on hover; a champion opens their winners card.
 * On phones each category is a card in a swipeable row.
 */
export function ResultsBoard({ e, rows }: { e: HubEvent; rows: ResultRow[] }) {
  const reduce = Boolean(useReducedMotion());
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const [filter, setFilter] = useState<string | null>(null);
  const [card, setCard] = useState<ResultRow | null>(null);
  const hasThird = rows.some((r) => r.third);
  const shown = rows.filter((r) => !filter || r.category === filter);
  const open = (r: ResultRow, x: number, y: number) => {
    setCard(r);
    confettiOnce(x, y);
  };

  return (
    <div data-theme="dark" ref={ref}>
      {rows.length > 4 && (
        <div role="group" aria-label="Category" className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
          {[null, ...rows.map((r) => r.category)].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
              className={cn("min-h-[36px] shrink-0 rounded-full border px-4 text-[13px] font-semibold transition active:scale-[0.97]", filter === c ? "border-accent bg-[#3fcfca] text-[#002e2c]" : "border-hi/20 text-ink/80 hover:border-hi/45")}
            >
              {c ?? "All"}
            </button>
          ))}
        </div>
      )}

      {/* Desktop: the board. */}
      <div className={cn("hidden overflow-hidden rounded-xl border border-hi/10 md:block", LED)}>
        <div className={cn(MONO, "grid items-center gap-4 border-b border-hi/10 px-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-ink/50", hasThird ? "grid-cols-[180px_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]" : "grid-cols-[180px_minmax(0,1.6fr)_minmax(0,1fr)]")}>
          <span>Category</span>
          <span>Champion</span>
          <span>Runner-up</span>
          {hasThird && <span>3rd</span>}
        </div>
        <ol>
          {shown.map((r, i) => (
            <li
              key={r.category ?? i}
              className={cn(
                "group relative grid items-center gap-4 border-b border-hi/[0.07] px-6 py-5 transition-colors last:border-0 hover:bg-accent/[0.05]",
                hasThird ? "grid-cols-[180px_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]" : "grid-cols-[180px_minmax(0,1.6fr)_minmax(0,1fr)]",
              )}
            >
              <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-[#3fcfca] shadow-[0_0_12px_#3fcfca] transition-transform duration-200 group-hover:scale-y-100" />
              <span className={cn(MONO, "text-[12px] font-bold uppercase tracking-[0.16em] text-ink/70")}>{r.category ?? "Champions"}</span>
              <span className="min-w-0">
                {r.champion && (
                  <button type="button" onClick={(ev) => open(r, ev.clientX, ev.clientY)} className="group/c flex min-h-[44px] min-w-0 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                    <Trophy aria-hidden className="h-6 w-6 shrink-0 text-accent transition-transform group-hover/c:-translate-y-0.5 group-hover/c:rotate-[-8deg]" />
                    <span className="sr-only">{r.champion}. Open the winners card.</span>
                    <FlapText text={r.champion} play={seen} still={reduce} delay={i * 120} className="text-[22px] lg:text-[26px]" />
                  </button>
                )}
              </span>
              <span className={cn(ANTON, "min-w-0 text-[20px] !leading-tight text-ink/70")}>{r.runnerUp ?? ""}</span>
              {hasThird && <span className={cn(ANTON, "min-w-0 text-[18px] !leading-tight text-ink/55")}>{r.third ?? ""}</span>}
              {r.champion && <ShareResult e={e} r={r} className="absolute bottom-1 right-6 opacity-0 transition-opacity focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100" />}
            </li>
          ))}
        </ol>
      </div>

      {/* Phones: one card per category, swipe between them. */}
      <ol className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:hidden">
        {shown.map((r) => (
          <li key={r.category ?? "all"} className={cn("w-[82%] shrink-0 snap-center rounded-xl border border-hi/10 p-5", LED)}>
            <p className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60")}>{r.category ?? "Champions"}</p>
            {r.champion && (
              <button type="button" onClick={(ev) => open(r, ev.clientX, ev.clientY)} className="mt-3 flex min-h-[44px] items-start gap-2 text-left">
                <Trophy aria-hidden className="mt-1 h-5 w-5 shrink-0 text-accent" />
                <span className={cn(ANTON, "text-[30px] !leading-[1] text-ink")}>{r.champion}</span>
              </button>
            )}
            {r.runnerUp && <p className="mt-3 text-[14px] text-ink/70">Runner-up: {r.runnerUp}</p>}
            {r.third && <p className="mt-1 text-[14px] text-ink/60">3rd: {r.third}</p>}
          </li>
        ))}
      </ol>

      <WinnersCard e={e} r={card} onClose={() => setCard(null)} />
    </div>
  );
}

/**
 * One category: the champions card, and a podium only when second or third is known.
 * Podium edges: 1st teal, 2nd off-white, 3rd muted copper.
 */
export function Podium({ e, row }: { e: HubEvent; row: ResultRow }) {
  const reduce = Boolean(useReducedMotion());
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const steps = [
    row.runnerUp && { place: "2nd", name: row.runnerUp, h: "h-28", edge: "border-ink/70", icon: <Medal aria-hidden className="h-5 w-5 text-ink" /> },
    row.champion && { place: "1st", name: row.champion, h: "h-40", edge: "border-accent", icon: <Trophy aria-hidden className="h-6 w-6 text-accent" /> },
    row.third && { place: "3rd", name: row.third, h: "h-20", edge: "border-[#b98b63]", icon: <Medal aria-hidden className="h-5 w-5 text-[#b98b63]" /> },
  ].filter(Boolean) as { place: string; name: string; h: string; edge: string; icon: JSX.Element }[];
  return (
    <div ref={ref}>
      {row.champion && (
        <div className={cn("relative overflow-hidden rounded-xl border border-hi/10 px-6 py-8 md:px-10", LED)}>
          <span className={cn(MONO, "absolute right-0 top-5 bg-[#3fcfca] px-4 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#002e2c]")}>Champions</span>
          <p className={LABEL}>{e.name}</p>
          <p className="sr-only">{row.champion}</p>
          <FlapText text={row.champion} play={seen} still={reduce} className="mt-4 text-[30px] md:text-[48px]" />
          <div className="mt-4">
            <ShareResult e={e} r={row} />
          </div>
        </div>
      )}
      {(row.runnerUp || row.third) && (
        <ol className="mt-8 flex items-end justify-center gap-3" aria-label="Podium">
          {steps.map((s, i) => (
            <li key={s.place} style={{ transitionDelay: `${i * 120}ms` }} className="flex w-full max-w-[220px] flex-col items-center text-center">
              {s.icon}
              <p className={cn(ANTON, "mt-2 text-[18px] !leading-tight text-ink md:text-[22px]")}>{s.name}</p>
              <div className={cn("mt-3 flex w-full items-start justify-center rounded-t-md border-t-4 bg-surface-2 pt-2", s.h, s.edge)}>
                <span className={cn(MONO, "text-[12px] font-bold uppercase tracking-[0.18em] text-ink/70")}>{s.place}</span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function Awards({ e }: { e: HubEvent }) {
  if (!e.bestPlayer) return null;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <li className="group flex items-center gap-4 rounded-xl border border-hi/10 bg-surface-2 p-5 transition hover:-translate-y-0.5 hover:border-accent/50">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-deep ring-1 ring-accent/40">
          <Award aria-hidden className="h-6 w-6 text-accent transition-transform group-hover:scale-110" />
        </span>
        <span>
          <span className={cn(LABEL, "block")}>Player of the tournament</span>
          <span className={cn(ANTON, "mt-1 block text-[24px] !leading-tight text-ink")}>{e.bestPlayer}</span>
        </span>
      </li>
    </ul>
  );
}

export function Numbers({ stats }: { stats: { v: number; l: string }[] }) {
  const reduce = Boolean(useReducedMotion());
  const ref = useRef<HTMLDListElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  return (
    <dl ref={ref} className={cn("grid gap-px overflow-hidden rounded-xl border border-hi/10 bg-hi/10", stats.length === 1 ? "max-w-xs" : "grid-cols-2", stats.length === 3 && "md:grid-cols-3", stats.length >= 4 && "md:grid-cols-4")}>
      {stats.map((s, i) => (
        <div key={s.l} className="bg-deep px-5 py-6">
          <dt className={LABEL}>{s.l}</dt>
          <dd className="mt-3">
            <span className="sr-only">{s.v}</span>
            <FlapText text={String(s.v).padStart(2, "0")} charset="0123456789" play={seen} still={reduce} delay={i * 140} className="text-[34px]" />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function PrizePool({ total, lines }: { total: string | null; lines: PrizeLine[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:items-start">
      {total && (
        <div className={cn("rounded-xl border border-hi/10 p-6", LED)}>
          <p className={LABEL}>Total prize money</p>
          <p className={cn(ANTON, "mt-3 text-[56px] !leading-none text-accent")}>{total}</p>
        </div>
      )}
      {lines.length > 0 && (
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Prizes by place</caption>
          <tbody>
            {lines.map((l) => (
              <tr key={l.label} className="border-b border-hi/10">
                <th scope="row" className={cn(MONO, "py-3 pr-4 text-[12px] font-bold uppercase tracking-[0.16em] text-ink/65")}>
                  {l.label}
                </th>
                <td className={cn(ANTON, "py-3 text-right text-[24px] text-ink")}>{l.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

