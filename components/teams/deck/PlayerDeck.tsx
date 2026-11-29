"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ANTON } from "@/components/achievements/report/shared";
import { useMedia, useRichPointer } from "@/components/contact/interaction/hooks";
import { SportIcon } from "@/components/home/SportIcon";
import { Cutout, Silhouette, initials } from "@/components/teams/announcement/Cutout";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import { usePlayers } from "@/components/teams/deck/TeamsPlayers";
import { GENDER_LABEL, type Gender, type SportGroup } from "@/lib/squads";
import type { DeckPlayer } from "@/lib/teams-deck";
import { cn } from "@/lib/utils";

const CYCLE = 2800;
const PAUSE_AFTER_ARROW = 6000;
const MAX_BEHIND = 5;
const fanAngles = (n: number) => (n <= 1 ? [0] : Array.from({ length: n }, (_, i) => -10 + (20 * i) / (n - 1)));
const BG = new Set(["football", "cricket", "volleyball", "table-tennis", "badminton"]);

// ---- The card: 3:4, cut-out on the sport's own background, an off-white name plate with a
// teal position tab, sport icon top-left, shirt number top-right, "C" for captains.

export function PlayerCard({ p, sizes }: { p: DeckPlayer; sizes: string }) {
  return (
    <span className="absolute inset-0 block overflow-hidden rounded-[14px] shadow-[0_14px_28px_-14px_rgba(0,0,0,0.85)]">
      <span className={cn("absolute inset-0 block", `deck-bg-${BG.has(p.squad.sportSlug) ? p.squad.sportSlug : "default"}`)} />
      <span className="absolute inset-x-0 top-0 bottom-[64px] block">
        {p.photo ? (
          <Cutout person={p} boxRatio={0.75} fill={1.02} align="bottom" sizes={sizes} />
        ) : (
          <>
            <Silhouette className="absolute inset-x-[15%] bottom-0 top-[18%] text-[#f5f1e8]/15" />
            <span className={cn(ANTON, "absolute inset-0 flex items-center justify-center text-[56px] text-[#f5f1e8]/40")}>{initials(p.name)}</span>
          </>
        )}
      </span>
      <span aria-hidden className="pointer-events-none absolute inset-[6px] rounded-[10px] border border-[#f5f1e8]/60" />
      <span className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#0b2524]/85 text-[#3fcfca]">
        <SportIcon sport={p.squad.sport} className="h-4 w-4" aria-hidden />
      </span>
      {p.number && <span className={cn(ANTON, "absolute right-4 top-2.5 text-[30px] leading-none text-[#f5f1e8] [text-shadow:0_2px_8px_rgba(0,0,0,0.5)]")}>{p.number}</span>}
      <span className="absolute inset-x-[6px] bottom-[6px] flex h-[64px] items-center rounded-b-[10px] bg-[#f5f1e8] px-3">
        {(p.role || p.captain) && (
          <span className="absolute bottom-[calc(100%-8px)] left-2.5 right-2.5 flex items-end gap-1.5">
            {p.role && <span className="max-w-full truncate rounded-[4px] bg-[#3fcfca] px-1.5 py-[3px] text-[10px] font-bold uppercase leading-[1.15] tracking-[0.1em] text-[#002e2c]">{p.role}</span>}
            {p.captain === "C" && (
              <span aria-label="Captain" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#3fcfca] bg-[#0b2524] text-[12px] font-extrabold leading-none text-[#3fcfca]">
                C
              </span>
            )}
          </span>
        )}
        <span className="line-clamp-2 w-full font-display text-[19px] font-extrabold uppercase leading-[0.95] text-[#0b1a18]">{p.name}</span>
      </span>
      <span aria-hidden className="album-glare pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover/card:opacity-100" />
    </span>
  );
}

// Random order each visit; a chosen squad starts with its captain.
function shuffle(list: DeckPlayer[], captainFirst: boolean) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (captainFirst) {
    const c = out.findIndex((p) => p.captain === "C");
    if (c > 0) out.unshift(out.splice(c, 1)[0]);
  }
  return out;
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn("tap-44 relative shrink-0 px-1 py-2 text-[14px] font-semibold transition-colors active:scale-[0.97]", on ? "text-[#f5f1e8]" : "text-[#f5f1e8]/60 hover:text-[#f5f1e8]")}>
      {children}
      {on && <motion.span layoutId="deck-chip" aria-hidden className="absolute inset-x-1 bottom-0 h-[2px] rounded-full bg-[#3fcfca]" />}
    </button>
  );
}

/**
 * "Meet the players": a deck of every player's card, shuffling every 2.8s (the front card
 * tucks away left, the next rises; every eighth shuffle riffles). Hover pauses and fans it;
 * the arrows, ←/→ and swipes step through by hand; a click opens the player.
 */
export function PlayerDeck({ groups }: { groups: SportGroup[] }) {
  const players = usePlayers();
  const { open } = useRoster();
  const reduce = Boolean(useReducedMotion());
  const rich = useRichPointer();
  const wide = useMedia("(min-width: 640px)");
  const fanX = wide ? 5 : 1.5;
  // Narrow phones: a smaller fan (3 cards), so nothing reaches past the screen edge.
  const roomy = useMedia("(min-width: 480px)");
  const [sport, setSport] = useState<string | null>(null);
  const [gender, setGender] = useState<Gender | null>(null);
  const list = useMemo(() => (players ?? []).filter((p) => (!sport || p.squad.sportSlug === sport) && (!gender || p.squad.gender === gender)), [players, sport, gender]);
  const [order, setOrder] = useState<DeckPlayer[]>([]);
  const [pos, setPos] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [hover, setHover] = useState(false);
  const [riffle, setRiffle] = useState(false);
  const pausedUntil = useRef(0);
  const cycles = useRef(0);
  const swipe = useRef<number | null>(null);
  const tilt = useRef<HTMLDivElement>(null);

  // New filter (or the data arriving): reshuffle with a riffle.
  useEffect(() => {
    setOrder(shuffle(list, Boolean(sport)));
    setPos(0);
    if (list.length && !reduce) {
      setRiffle(true);
      const t = window.setTimeout(() => setRiffle(false), 600);
      return () => window.clearTimeout(t);
    }
  }, [list, sport, reduce]);

  const step = (d: 1 | -1) => {
    setDir(d);
    setPos((p) => (order.length ? (p + d + order.length) % order.length : 0));
  };
  useEffect(() => {
    if (reduce || hover || order.length < 2) return;
    const t = window.setInterval(() => {
      if (document.hidden || Date.now() < pausedUntil.current) return;
      cycles.current += 1;
      step(1);
      if (cycles.current % 8 === 0) {
        window.setTimeout(() => setRiffle(true), 500);
        window.setTimeout(() => setRiffle(false), 1100);
      }
    }, CYCLE);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- step only uses setters and order.length
  }, [reduce, hover, order.length]);

  const manual = (d: 1 | -1) => {
    pausedUntil.current = Date.now() + PAUSE_AFTER_ARROW;
    step(d);
  };
  const onKey = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      manual(e.key === "ArrowRight" ? 1 : -1);
    }
  };
  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!rich || reduce || e.pointerType !== "mouse" || !tilt.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    e.currentTarget.style.setProperty("--mx", x.toFixed(3));
    e.currentTarget.style.setProperty("--my", y.toFixed(3));
    tilt.current.style.transform = `rotateX(${((0.5 - y) * 16).toFixed(2)}deg) rotateY(${((x - 0.5) * 16).toFixed(2)}deg)`;
  };
  const untilt = () => tilt.current && (tilt.current.style.transform = "");

  const front = order[pos % Math.max(1, order.length)];
  const shown = Math.min(1 + (roomy ? MAX_BEHIND : 2), order.length);
  const fan = fanAngles(Math.max(1, shown - 1));
  const visible = Array.from({ length: shown }, (_, k) => ({ p: order[(pos + k) % order.length], slot: k }));
  const spread = riffle ? 2 : hover ? 1.3 : 1;
  const sportsWithPlayers = groups.filter((g) => (players ?? []).some((p) => p.squad.sportSlug === g.slug));

  return (
    <section aria-labelledby="deck-heading" className="mx-auto mt-24 max-w-[1280px] px-4 sm:px-6 lg:px-8">
      <div className="text-center">
        <h2 id="deck-heading" className={cn(ANTON, "text-[40px] !leading-none text-[#f5f1e8] md:text-[56px]")}>
          Meet the players
        </h2>
        <p className="mt-3 text-[16px] text-[#f5f1e8]/60">Every athlete in NSU colours. Shuffle through the squads.</p>
      </div>

      <div className="mt-6 flex flex-col items-center gap-2">
        <div role="group" aria-label="Sport" className="no-scrollbar -mx-4 flex max-w-full gap-4 overflow-x-auto px-4">
          <Chip on={!sport} onClick={() => setSport(null)}>
            All
          </Chip>
          {sportsWithPlayers.map((g) => (
            <Chip key={g.slug} on={sport === g.slug} onClick={() => setSport(sport === g.slug ? null : g.slug)}>
              {g.name}
            </Chip>
          ))}
        </div>
        <div role="group" aria-label="Squad" className="flex rounded-full border border-white/15 p-1">
          {(["men", "women"] as Gender[]).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={gender === g}
              onClick={() => setGender(gender === g ? null : g)}
              className={cn("min-h-[34px] rounded-full px-4 text-[13px] font-semibold transition active:scale-[0.97]", gender === g ? "bg-[#3fcfca] text-[#002e2c]" : "text-[#f5f1e8]/70 hover:text-[#f5f1e8]")}
            >
              {GENDER_LABEL[g]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center [--deck-w:min(60vw,300px)]">
        {players === null ? (
          <div className="aspect-[3/4] w-[var(--deck-w)] animate-pulse rounded-[14px] bg-[#13312d]" role="status" aria-label="Loading players" />
        ) : order.length === 0 ? (
          <p className="py-16 text-[15px] text-[#f5f1e8]/60">No players on record for this squad yet.</p>
        ) : (
          <>
            <div
              role="region"
              aria-roledescription="card deck"
              aria-label="Players"
              tabIndex={0}
              onKeyDown={onKey}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
              onPointerLeave={() => (setHover(false), untilt())}
              onPointerDown={(e) => e.pointerType === "touch" && (swipe.current = e.clientX)}
              onPointerUp={(e) => {
                if (swipe.current === null) return;
                const dx = e.clientX - swipe.current;
                swipe.current = null;
                if (Math.abs(dx) > 40) manual(dx < 0 ? 1 : -1);
              }}
              className="relative touch-pan-y rounded-2xl outline-offset-8 [height:calc(var(--deck-w)*4/3*1.12+56px)] w-[calc(var(--deck-w)+60px)] focus-visible:outline-2 focus-visible:outline-[#3fcfca] sm:w-[calc(var(--deck-w)+150px)]"
              style={{ perspective: 1000 }}
            >
              <AnimatePresence initial={false} custom={dir}>
                {visible
                  .slice()
                  .reverse()
                  .map(({ p, slot }) => {
                    const isFront = slot === 0;
                    const rot = isFront ? 0 : fan[slot - 1];
                    return (
                      <motion.div
                        key={p.slug}
                        custom={dir}
                        className="absolute left-1/2 top-1/2 aspect-[3/4] w-[var(--deck-w)]"
                        style={{ marginLeft: "calc(var(--deck-w) / -2)", marginTop: "calc(var(--deck-w) * -2 / 3)", zIndex: shown - slot }}
                        initial={reduce ? false : dir === 1 ? { opacity: 0, x: rot * fanX, rotate: rot, y: 6, scale: 0.96 } : { opacity: 0, x: -60, rotate: -12, scale: 1.12 }}
                        animate={{
                          opacity: 1,
                          x: isFront ? 0 : rot * fanX * spread,
                          y: isFront ? (reduce ? 0 : [-16, 0]) : 6,
                          rotate: isFront ? 0 : rot * spread,
                          scale: isFront ? 1.12 : 1,
                          filter: isFront ? "brightness(1)" : "brightness(0.7)",
                        }}
                        variants={{ gone: (d: 1 | -1) => (d === 1 ? { opacity: 0, x: -60, rotate: -12, scale: 1, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } } : { opacity: 0, transition: { duration: 0.25 } }) }}
                        exit="gone"
                        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 24 }}
                      >
                        {isFront ? (
                          <div ref={tilt} className="absolute inset-0 transition-transform duration-150 ease-out [transform-style:preserve-3d]">
                            <button
                              type="button"
                              data-cursor="flip"
                              onPointerMove={onMove}
                              onPointerLeave={untilt}
                              onClick={(e) => open(p.slug, "card", e.currentTarget)}
                              className="group/card absolute inset-0 block rounded-[14px] text-left active:scale-[0.98]"
                            ><span className="sr-only">{`Open ${p.name}'s profile`} </span>
                              <PlayerCard p={p} sizes="320px" />
                            </button>
                          </div>
                        ) : (
                          <span aria-hidden className="pointer-events-none absolute inset-0 block">
                            <PlayerCard p={p} sizes="320px" />
                          </span>
                        )}
                      </motion.div>
                    );
                  })}
              </AnimatePresence>
            </div>

            {front && (
              <>
                <div aria-live="polite" className="relative mt-4 flex h-[92px] w-full max-w-[26rem] items-start justify-center overflow-hidden text-center">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={front.slug} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14 }} transition={{ duration: 0.22 }}>
                      <p className={cn(ANTON, "line-clamp-1 text-[32px] !leading-none text-[#f5f1e8]")}>{front.name}</p>
                      {front.role && <p className="mt-1.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#3fcfca]">{front.role}</p>}
                      <p className="mt-1 text-[13px] text-[#f5f1e8]/60">{front.squad.label}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <button type="button" onClick={() => manual(-1)} aria-label="Previous player" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-[#f5f1e8] transition hover:-translate-y-0.5 hover:border-[#3fcfca] hover:text-[#3fcfca] active:scale-[0.97]">
                    <ArrowLeft aria-hidden className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={() => manual(1)} aria-label="Next player" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-[#f5f1e8] transition hover:-translate-y-0.5 hover:border-[#3fcfca] hover:text-[#3fcfca] active:scale-[0.97]">
                    <ArrowRight aria-hidden className="h-5 w-5" />
                  </button>
                </div>
                <Link href={`/teams/${front.squad.slug}`} className="group mt-3 inline-flex min-h-[40px] items-center gap-1.5 text-[14px] font-semibold text-[#3fcfca]">
                  View full squad
                  <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
