"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/lib/motion";
import { useReveal } from "@/lib/use-reveal";
import { KitCard } from "@/components/teams/announcement/KitCard";
import type { SheetGroup } from "@/lib/team-sheet";
import { cn } from "@/lib/utils";
import styles from "./squad.module.css";

// Short codes for the lines' labels and the position index, by group key (the slug of the
// group's label in lib/team-sheet.ts: "Outside & Opposite Hitters" -> "outside-opposite-hitters").
const ABBR: Record<string, string> = {
  goalkeepers: "GK",
  defenders: "DEF",
  midfielders: "MID",
  forwards: "FWD",
  batters: "BAT",
  wicketkeepers: "WK",
  "all-rounders": "AR",
  bowlers: "BWL",
  setters: "SET",
  "outside-opposite-hitters": "HIT",
  "middle-blockers": "MB",
  liberos: "LIB",
  "defensive-specialists": "DS",
  guards: "GRD",
  centres: "CEN",
  captain: "CAPT",
  squad: "SQUAD",
  players: "SQUAD",
};
const abbr = (g: SheetGroup) => ABBR[g.key] ?? g.label.slice(0, 4).toUpperCase();

// Groups that aren't a position: a captain with no position on record, players with none.
const UNPLACED = new Set(["captain", "squad", "players"]);
// Sports drawn as a formation, the goal at the bottom: the keeper's line first from the bottom.
const FROM_THE_GOAL = new Set(["football", "futsal"]);
const PER_ROW = 5;

const LINE = "pointer-events-none absolute border-[#f5f1e8]/10";

/** The sport's markings in thin chalk, under the lines. Borders, so circles stay round at any size. */
function Markings({ sport }: { sport: string }) {
  switch (sport) {
    case "football":
    case "futsal":
      // Half a pitch: the halfway line at the top, the goal and its boxes at the bottom.
      return (
        <>
          <span className={cn(LINE, "inset-3 border sm:inset-4")} />
          <span className={cn(LINE, "left-1/2 top-3 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border [clip-path:inset(50%_0_0_0)] sm:top-4")} />
          <span className={cn(LINE, "bottom-3 left-1/2 h-[150px] w-[46%] -translate-x-1/2 border border-b-0 sm:bottom-4")} />
          <span className={cn(LINE, "bottom-3 left-1/2 h-[56px] w-[22%] -translate-x-1/2 border border-b-0 sm:bottom-4")} />
          <span className={cn(LINE, "bottom-[calc(0.75rem+150px)] left-1/2 h-28 w-28 -translate-x-1/2 translate-y-1/2 rounded-full border [clip-path:inset(0_0_50%_0)] sm:bottom-[calc(1rem+150px)]")} />
          <span className={cn(LINE, "bottom-[calc(0.75rem-6px)] left-1/2 h-[6px] w-[9%] -translate-x-1/2 border border-t-0 sm:bottom-[calc(1rem-6px)]")} />
        </>
      );
    case "cricket":
      return (
        <>
          <span className={cn(LINE, "inset-3 rounded-[50%] border sm:inset-4")} />
          <span className={cn(LINE, "inset-x-[20%] inset-y-[14%] rounded-[50%] border")} />
          <span className={cn(LINE, "left-1/2 top-1/2 h-[26%] w-14 -translate-x-1/2 -translate-y-1/2 border")} />
        </>
      );
    case "basketball":
      // Half a court: the basket at the bottom.
      return (
        <>
          <span className={cn(LINE, "inset-3 border sm:inset-4")} />
          <span className={cn(LINE, "left-1/2 top-3 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border [clip-path:inset(50%_0_0_0)] sm:top-4")} />
          <span className={cn(LINE, "bottom-3 left-1/2 h-[34%] w-[30%] -translate-x-1/2 border border-b-0 sm:bottom-4")} />
          <span className={cn(LINE, "bottom-3 left-1/2 aspect-square w-[84%] -translate-x-1/2 translate-y-1/2 rounded-full border [clip-path:inset(0_0_50%_0)] sm:bottom-4")} />
        </>
      );
    case "volleyball":
      // Half a court: the net along the top, the attack line under it.
      return (
        <>
          <span className={cn(LINE, "inset-3 border sm:inset-4")} />
          <span className={cn(LINE, "inset-x-0 top-3 border-t-2 sm:top-4")} />
          <span className={cn(LINE, "inset-x-3 top-[33%] border-t border-dashed sm:inset-x-4")} />
        </>
      );
    default:
      return (
        <>
          <span className={cn(LINE, "inset-3 border sm:inset-4")} />
          <span className={cn(LINE, "inset-x-3 top-1/2 border-t sm:inset-x-4")} />
        </>
      );
  }
}

/** Row sizes for a line: up to 5 in one row; more wrap into rows as even as possible, the larger first (7: 4 + 3). */
function rowSizes(n: number) {
  const rows = Math.max(1, Math.ceil(n / PER_ROW));
  const base = Math.floor(n / rows);
  return Array.from({ length: rows }, (_, r) => base + (r < n % rows ? 1 : 0));
}

/**
 * Where each card sits on the desktop grid of half-card columns: every row centred, so a row
 * of 3 under a row of 4 falls between its cards; two equal rows are offset by half a card.
 * `d` is the deal order (nearest the centre first) and `side` which way the card is from it.
 */
function placeCards(n: number) {
  const sizes = rowSizes(n);
  const widest = Math.max(...sizes);
  const offsets = sizes.map((size) => widest - size);
  for (let r = 1; r < sizes.length; r++) if (offsets[r] === offsets[r - 1]) offsets[r] += 1;
  const columns = Math.max(...sizes.map((size, r) => offsets[r] + size * 2));
  const centre = columns / 2;
  // A card spans columns col and col + 1, so its middle is `col` half-cards from the left edge.
  const cells = sizes.flatMap((size, r) => Array.from({ length: size }, (_, i) => ({ row: r + 1, col: offsets[r] + i * 2 + 1 })));
  const byDistance = cells.map((c, i) => ({ i, dist: Math.abs(c.col - centre) })).sort((a, b) => a.dist - b.dist);
  return {
    columns,
    cells: cells.map((c, i) => ({ ...c, d: byDistance.findIndex((o) => o.i === i), side: Math.sign(c.col - centre) })),
  };
}

function Line({ group, sport, glow }: { group: SheetGroup; sport: string; glow: boolean }) {
  const ref = useReveal<HTMLElement>(styles.laneWait, styles.laneIn, 0.2);
  const count = group.people.length;
  const { columns, cells } = placeCards(count);
  const motif = sport === "basketball" && group.key === "forwards" ? "court-forwards" : group.key;
  const id = `line-${group.key}`;

  return (
    <section ref={ref} id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className={cn("relative scroll-mt-[150px] py-6 focus:outline-none lg:py-9", glow && styles.glow)}>
      {/* The line itself, through the middle of its cards. */}
      <span aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#f5f1e8]/10", styles.rule)} />
      <h3
        id={`${id}-title`}
        className={cn(
          "relative mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#3fcfca] transition-colors duration-300 lg:absolute lg:left-0 lg:top-1/2 lg:mb-0 lg:-translate-y-[calc(100%+6px)]",
          styles.label,
        )}
      >
        <span aria-hidden>
          {abbr(group)} · {count}
        </span>
        <span className="sr-only">
          {group.label}, {count} player{count === 1 ? "" : "s"}
        </span>
      </h3>
      <ul
        className="relative flex flex-wrap justify-center gap-[var(--gap)] lg:mx-[var(--gutter)] lg:grid lg:gap-x-0 lg:gap-y-5"
        style={{ gridTemplateColumns: `repeat(${columns}, calc((var(--card-w) + var(--gap)) / 2))`, justifyContent: "center" }}
      >
        {group.people.map((p, i) => {
          const c = cells[i];
          return (
            <li
              key={p.id}
              className={cn("w-[var(--card-w)] lg:justify-self-center", styles.deal)}
              style={{ gridColumn: `${c.col} / span 2`, gridRow: c.row, "--d": c.d, "--from": `${-c.side * 28}px`, "--turn": `${c.side * 4}deg` } as CSSProperties}
            >
              <KitCard person={p} motif={motif} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * "The formation board": the squad as a tactics board, a top-down pitch (or court, or field)
 * in thin chalk lines. Each position group is a line across it, labelled at the left ("MID ·
 * 7"), its kit cards centred on it, so a lone keeper stands in the middle of the goal like a
 * real formation. Football and futsal read from the goal at the bottom outward; other sports
 * read their groups top to bottom. A slim index of the lines sticks under the site header;
 * choosing one scrolls to that line and makes it glow.
 */
export function FormationBoard({ sport, groups }: { sport: string; groups: SheetGroup[] }) {
  const reduce = Boolean(useReducedMotion());
  const [glow, setGlow] = useState<string | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const placed = groups.filter((g) => !UNPLACED.has(g.key));
  const unplaced = groups.filter((g) => UNPLACED.has(g.key));
  const fromGoal = FROM_THE_GOAL.has(sport);
  // Top to bottom on screen, which is also the reading and tab order.
  const lines = fromGoal ? [...unplaced, ...[...placed].reverse()] : groups;
  const total = groups.reduce((n, g) => n + g.people.length, 0);

  // The index marks the line in the middle of the screen.
  useEffect(() => {
    const els = groups.map((g) => document.getElementById(`line-${g.key}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setCurrent(hit.target.id.replace(/^line-/, ""));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [groups]);

  const jump = (key: string) => {
    const el = document.getElementById(`line-${key}`);
    if (!el) return;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    el.focus({ preventScroll: true });
    setCurrent(key);
    setGlow(key);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setGlow(null), 1000);
  };

  return (
    <section aria-labelledby="board-heading" className="mt-20 lg:mt-28">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="board-heading" className="text-[40px] !font-extrabold leading-none text-ink md:text-[56px]">
          Formation
        </h2>
        <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/60">
          {total} player{total === 1 ? "" : "s"} · {fromGoal ? "from the goal outward" : `${groups.length} line${groups.length === 1 ? "" : "s"}`}
        </p>
      </div>

      {/* Dark in both themes, like a tactics board; the normal pointer over the cards. */}
      <div data-theme="dark" data-cursor="native" className={cn("relative mt-6 rounded-[20px] shadow-[0_24px_60px_-34px_rgba(0,0,0,0.8)]", styles.board)}>
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[20px]">
          <Markings sport={sport} />
        </div>

        {/* Team-sheet order here (GK 1 · DEF 4 · MID 7 · FWD 4), whichever way the board reads. */}
        <nav aria-label="Positions" className={cn("rounded-t-[20px] border-b border-white/10 bg-[#0f2724]/90 backdrop-blur-md", styles.index)}>
          <ul className="flex flex-wrap items-center justify-center gap-y-1 px-3 py-2">
            {groups.map((g, i) => {
              const on = current === g.key;
              return (
                <li key={g.key} className="flex items-center">
                  {i > 0 && (
                    <span aria-hidden className="px-1 text-[#f5f1e8]/30">
                      ·
                    </span>
                  )}
                  <a
                    href={`#line-${g.key}`}
                    aria-current={on ? "location" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      jump(g.key);
                    }}
                    className={cn(
                      "inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-2.5 font-mono text-[12px] font-bold uppercase tracking-[0.14em] transition-colors",
                      on ? "bg-[#3fcfca]/15 text-[#3fcfca]" : "text-[#f5f1e8]/75 hover:text-[#f5f1e8]",
                    )}
                  >
                    <span aria-hidden>
                      {abbr(g)} <span className="tabular-nums">{g.people.length}</span>
                    </span>
                    <span className="sr-only">
                      {g.label}, {g.people.length} player{g.people.length === 1 ? "" : "s"}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={cn("relative px-3 pb-6 pt-2 sm:px-5 lg:px-6 lg:pb-8", styles.lanes)}>
          {lines.map((g) => (
            <Line key={g.key} group={g} sport={sport} glow={glow === g.key} />
          ))}
        </div>
      </div>
    </section>
  );
}
