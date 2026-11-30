"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { Medal } from "lucide-react";
import { ANTON } from "@/components/achievements/report/shared";
import { FlapText } from "@/components/home/matchday/SplitFlap";
import { CardDialog } from "@/components/members/album/CardDialog";
import { initials } from "@/components/teams/announcement/Cutout";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import type { PanelPerson } from "@/lib/members-sheet";
import type { SquadHonour } from "@/lib/squads";
import { cn } from "@/lib/utils";

export type BoardPerson = { name: string; photo: string | null; slug: string };
export type SquadBoardData = {
  label: string; // "Football · Men"
  players: number;
  groups: { key: string; label: string; count: number }[];
  captain: BoardPerson | null;
  manager: (BoardPerson & { card: PanelPerson | null }) | null;
  lastResult: SquadHonour | null;
};

const MONO = "font-mono";
// Shades of the accent for the position bar, strongest first.
const SHADES = [1, 0.72, 0.5, 0.34, 0.22, 0.14];

function Face({ person }: { person: BoardPerson }) {
  return (
    <span className="relative block h-8 w-8 shrink-0 overflow-hidden rounded-full bg-surface-2 ring-1 ring-hi/15 sm:h-10 sm:w-10">
      {person.photo ? (
        <Image src={person.photo} alt="" fill sizes="80px" className="object-cover" style={{ objectPosition: "50% 20%" }} />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-[12px] font-bold text-ink/75">{initials(person.name)}</span>
      )}
    </span>
  );
}

// An empty captain's armband: the captaincy is a planned slot, not missing data.
function Armband() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className="h-10 w-10 shrink-0 text-ink/45" fill="none" stroke="currentColor" strokeWidth={1.6}>
      <path d="M8 14c0-2 1.6-3.5 3.6-3.5h16.8c2 0 3.6 1.5 3.6 3.5v12c0 2-1.6 3.5-3.6 3.5H11.6C9.6 29.5 8 28 8 26z" />
      <path d="M13 10.5v19M27 10.5v19" strokeDasharray="2 3" />
    </svg>
  );
}

/** One scoreboard cell: lightens on hover with a thin accent bar on the left. */
function Cell({ label, index, children, reduce }: { label: string; index: number; children: ReactNode; reduce: boolean }) {
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, delay: reduce ? 0 : 0.6 + index * 0.08 }}
      className="group/cell relative bg-deep p-5 transition-colors duration-200 hover:bg-hi/[0.03]"
    >
      <span aria-hidden className="absolute inset-y-4 left-0 w-[2px] rounded-full bg-accent opacity-0 transition-opacity duration-200 group-hover/cell:opacity-100" />
      <p className={cn(MONO, "text-[10px] font-bold uppercase tracking-[0.18em] text-ink/55")}>{label}</p>
      <div className="mt-2">{children}</div>
    </motion.div>
  );
}

/**
 * "Squad board": the team page's key facts as a small stadium scoreboard (dark in both
 * themes). Players in split-flap digits with a bar split by position, the captain, the team
 * manager and the last result.
 */
export function SquadBoard({ data, onGroup }: { data: SquadBoardData; onGroup: (key: string) => void }) {
  const reduce = Boolean(useReducedMotion());
  const { open } = useRoster();
  const [card, setCard] = useState<PanelPerson | null>(null);
  const [play, setPlay] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setPlay(true), 250);
    return () => window.clearTimeout(t);
  }, []);

  const total = data.groups.reduce((n, g) => n + g.count, 0) || 1;
  const digits = String(data.players).padStart(2, "0");
  const result = data.lastResult;
  // "Runners-up, BSL Inter-University Futsal Tournament 2024" -> "Runners-up · BSL …"
  const resultLine = result?.title.replace(/,\s*/, " · ") ?? null;
  const champion = result?.type === "title";

  return (
    <motion.section
      data-theme="dark"
      aria-label={`Squad board: ${data.label}`}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.25, 0.7, 0.3, 1] }}
      className="squad-board relative w-full max-w-[560px] overflow-hidden rounded-[14px] border border-hi/10 bg-deep shadow-[0_18px_40px_-20px_rgba(11,26,24,0.55)]"
    >
      <header className="flex items-center gap-2 border-b border-hi/10 px-5 py-2.5">
        <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full bg-accent", !reduce && "squad-board-pulse")} />
        <span className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.18em] text-accent/80")}>Squad board · {data.label}</span>
      </header>

      {/* 2 x 2 cells with hairlines between them (1 column on the narrowest phones). */}
      <div className="grid grid-cols-2 gap-px bg-hi/10 max-[359px]:grid-cols-1">
        <Cell label="Players" index={0} reduce={reduce}>
          <span className="sr-only">{data.players} players</span>
          <FlapText text={digits} charset="0123456789" play={play} still={reduce} className={cn(ANTON, "text-[44px] text-ink sm:text-[56px]")} />
          {data.groups.length > 0 && (
            <div className="relative mt-3">
              <div className="flex h-2 gap-[2px] overflow-hidden rounded-full">
                {data.groups.map((g, i) => (
                  <button
                    key={g.key}
                    type="button"
                    aria-label={`${g.label}: ${g.count}. Go to the ${g.label.toLowerCase()}`}
                    onClick={() => onGroup(g.key)}
                    onPointerEnter={() => setHover(g.key)}
                    onPointerLeave={() => setHover(null)}
                    onFocus={() => setHover(g.key)}
                    onBlur={() => setHover(null)}
                    className="h-full transition-[filter] hover:brightness-125 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink"
                    style={{ width: `${(g.count / total) * 100}%`, backgroundColor: `rgb(var(--c-accent) / ${SHADES[i] ?? 0.14})` }}
                  />
                ))}
              </div>
              <AnimatePresence>
                {hover && (
                  <motion.span
                    key={hover}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    className={cn(MONO, "pointer-events-none absolute left-0 top-[calc(100%+6px)] whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/75")}
                  >
                    {data.groups.find((g) => g.key === hover)?.label} {data.groups.find((g) => g.key === hover)?.count}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          )}
        </Cell>

        <Cell label="Captain" index={1} reduce={reduce}>
          {data.captain ? (
            <button type="button" data-cursor="view" onClick={(e) => open(data.captain!.slug, "card", e.currentTarget)} className="group flex min-h-[44px] items-center gap-2.5 text-left sm:gap-3">
              <Face person={data.captain} />
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <span className="text-[15px] font-semibold leading-tight text-ink group-hover:underline group-hover:underline-offset-4 sm:text-[17px]">{data.captain.name}</span>
                  <span aria-label="Captain" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3fcfca] text-[11px] font-extrabold text-[#002e2c]">
                    C
                  </span>
                </span>
              </span>
            </button>
          ) : (
            <span className="flex min-h-[44px] items-center gap-3">
              <Armband />
              <span className="text-[15px] font-medium leading-snug text-ink/55">Announced after trials</span>
            </span>
          )}
        </Cell>

        <Cell label="Team manager" index={2} reduce={reduce}>
          {data.manager ? (
            <button
              type="button"
              data-cursor="view"
              onClick={(e) => (data.manager!.card ? setCard(data.manager!.card) : open(data.manager!.slug, "officials", e.currentTarget))}
              className="group flex min-h-[44px] items-center gap-2.5 text-left sm:gap-3"
            >
              <Face person={data.manager} />
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold leading-tight text-ink underline-offset-4 group-hover:underline sm:text-[17px]">{data.manager.name}</span>
                <span className="mt-0.5 block text-[11px] font-semibold uppercase tracking-[0.06em] text-accent/80 sm:text-[12px] sm:tracking-[0.12em]">Team Manager</span>
              </span>
            </button>
          ) : (
            <span className="text-[15px] font-medium text-ink/55">To be announced</span>
          )}
        </Cell>

        <Cell label="Last result" index={3} reduce={reduce}>
          {result && resultLine ? (
            <Link href={result.href} className="group/res relative flex items-start gap-3">
              <Medal aria-hidden className={cn("mt-0.5 h-5 w-5 shrink-0", champion ? "text-accent" : "text-[#c3cbc9]")} />
              <span className="min-w-0">
                <span className={cn(MONO, "inline-block rounded-full border border-accent/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-accent")}>{result.sport}</span>
                <span className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-ink group-hover/res:underline group-hover/res:underline-offset-4">{resultLine}</span>
                {result.year && (
                  <span className={cn(MONO, "mt-1 block text-[11px] text-ink/0 transition-colors duration-200 group-hover/res:text-ink/60 group-focus-visible/res:text-ink/60")}>{result.year}</span>
                )}
              </span>
            </Link>
          ) : (
            <span className="text-[15px] font-medium text-ink/55">No results yet</span>
          )}
        </Cell>
      </div>

      <AnimatePresence>{card && <CardDialog key="board-card" person={card} scope={[card]} fromAlbum={false} onGo={(next) => setCard(next)} onClose={() => setCard(null)} />}</AnimatePresence>
    </motion.section>
  );
}
