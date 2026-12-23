"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import { m as motion, useMotionValue, useSpring } from "framer-motion";
import { ANTON } from "@/components/achievements/report/shared";
import { useRichPointer } from "@/components/contact/interaction/hooks";
import { Cutout, Silhouette } from "@/components/teams/announcement/Cutout";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import { playerLabel, splitName, type SheetPerson } from "@/lib/team-sheet";
import { cn } from "@/lib/utils";
import styles from "./squad.module.css";

const TILT = 6; // degrees, at the card's edge

// ---- The faint pitch lines behind the player, one motif per position (viewBox 120 x 160).

type Motif = { d: string; dots?: [number, number][] };

const MOTIFS: Record<string, Motif> = {
  // Football and futsal
  goalkeepers: { d: "M16 -1V44H104V-1M40 -1V16H80V-1M46 44A16 16 0 0 0 74 44", dots: [[60, 30]] },
  defenders: { d: "M0 22H120M34 22A26 26 0 0 0 86 22M0 10A12 12 0 0 1 12 22M120 10A12 12 0 0 0 108 22" },
  midfielders: { d: "M0 70H120M60 40A30 30 0 1 1 59.9 40", dots: [[60, 70]] },
  forwards: { d: "M38 0A24 24 0 0 0 82 0M60 34V150", dots: [[60, 12]] },
  // Cricket
  batters: { d: "M48 8H72V152H48ZM40 26H80M40 134H80" },
  wicketkeepers: { d: "M50 12V42M60 12V42M70 12V42M48 12H72M30 48H90M38 40V56M82 40V56" },
  "all-rounders": { d: "M6 80A54 66 0 1 1 6 80.1M52 54H68V106H52Z" },
  bowlers: { d: "M18 34H102M36 20V48M84 20V48M60 34V150" },
  // Basketball
  guards: { d: "M6 -1V30A54 54 0 0 0 114 30V-1" },
  centres: { d: "M40 -1V52H80V-1M48 8A12 12 0 0 0 72 8", dots: [[60, 8]] },
  // Volleyball
  setters: { d: "M0 10H120M0 52H120M60 10V52" },
  "outside-opposite-hitters": { d: "M0 10H120M0 52H120M24 96L96 24" },
  "middle-blockers": { d: "M0 10H120M0 14H120M0 52H120" },
  liberos: { d: "M0 52H120M0 150H120M40 52V150M80 52V150" },
  "defensive-specialists": { d: "M0 52H120M0 150H120M60 52V150" },
};
// Basketball forwards share the key "forwards" with football; the board passes "court-forwards".
MOTIFS["court-forwards"] = { d: "M40 -1V44H80V-1M40 44A20 20 0 0 0 80 44" };
const FALLBACK: Motif = { d: "M0 70H120M60 44A26 26 0 1 1 59.9 44" };

function Motif({ kind }: { kind: string }) {
  const m = MOTIFS[kind] ?? FALLBACK;
  return (
    <svg viewBox="0 0 120 160" preserveAspectRatio="xMidYMid slice" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full text-[#f5f1e8]/10">
      <path d={m.d} fill="none" stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      {m.dots?.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.6} fill="currentColor" />)}
    </svg>
  );
}

/** The last name's size: 18px; a single very long name shrinks (15px at the least) before it breaks. */
const lastSize = (last: string) => (last.length <= 13 ? 18 : Math.max(15, Math.floor((18 * 13) / last.length)));

/**
 * "The kit card": one player like the back of their shirt. The big number in emerald outline
 * behind the cut-out, the position's pitch markings, and the name printed in a bar along the
 * bottom (first name over last name, the role beside it). Captain: an emerald border, a "C"
 * armband and a slow sheen across the number; vice-captain: "VC". Hover or focus tilts it
 * toward the pointer, lifts it and fills the number; click or Enter opens the profile.
 */
export function KitCard({ person, motif }: { person: SheetPerson; motif: string }) {
  const { open } = useRoster();
  const rich = useRichPointer(); // a real mouse and motion allowed: never on touch screens
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 220, damping: 20 });
  const sry = useSpring(ry, { stiffness: 220, damping: 20 });
  const tilt = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!rich || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - box.left) / box.width - 0.5) * 2 * TILT);
    rx.set(-((e.clientY - box.top) / box.height - 0.5) * 2 * TILT);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  const { first, last } = splitName(person.name);
  const shirt = person.number ?? person.mark;
  const captain = person.captain === "C";

  return (
    <div className="[perspective:800px]">
      <motion.button
        type="button"
        data-player={person.slug}
        onClick={(e) => open(person.slug, "card", e.currentTarget)}
        onPointerMove={tilt}
        onPointerLeave={reset}
        whileHover={{ y: -4 }}
        whileFocus={{ y: -4 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        style={rich ? { rotateX: srx, rotateY: sry } : undefined}
        className={cn(
          // Only the shadow eases in CSS: the tilt and lift are Framer's (a CSS transition on transform would make them lag).
          "group relative block aspect-[3/4] w-full rounded-[14px] text-left shadow-[0_10px_22px_-16px_rgba(0,0,0,0.9)] ![transition:box-shadow_200ms_ease] hover:shadow-[0_22px_34px_-14px_rgba(0,0,0,0.95)] focus-visible:shadow-[0_22px_34px_-14px_rgba(0,0,0,0.95)]",
          styles.card,
        )}
      >
        <span className="sr-only">{playerLabel(person)}</span>
        <span aria-hidden className="absolute inset-0 block overflow-hidden rounded-[14px] bg-[#13312d]">
          <Motif kind={motif} />

          {/* The shirt number, cropped by the card's edge. */}
          {shirt && (
            <span
              className={cn(ANTON, "pointer-events-none absolute -right-[7%] -top-[8%] select-none leading-[0.84]", styles.number, !person.photo && styles.numberFilled)}
              style={{ fontSize: `calc(var(--card-w) * ${shirt.length > 2 ? 0.6 : 0.9})` }}
            >
              {shirt}
            </span>
          )}
          {captain && shirt && (
            <span className={cn(ANTON, "pointer-events-none absolute -right-[7%] -top-[8%] select-none leading-[0.84]", styles.sheen)} style={{ fontSize: `calc(var(--card-w) * ${shirt.length > 2 ? 0.6 : 0.9})` }}>
              {shirt}
            </span>
          )}

          {/* The player, standing on the card's bottom edge; flies into the profile when it opens. */}
          <motion.span layoutId={`card-${person.slug}`} className="absolute inset-0 block" transition={{ duration: 0.5 }}>
            {person.photo ? <Cutout person={person} boxRatio={3 / 4} fill={0.9} sizes="(min-width: 768px) 380px, 320px" /> : <Silhouette className="h-[78%]" />}
          </motion.span>

          {/* The name bar, printed like a shirt back. Names wrap rather than cut off. */}
          <span className="absolute inset-x-0 bottom-0 flex min-h-[44px] flex-col justify-end bg-[#0b1a18]/[0.92] px-2.5 pb-[5px] pt-[5px]">
            {/* First name and role share a line when both fit; otherwise the role drops under it, right-aligned. */}
            <span className="flex flex-wrap items-baseline justify-between gap-x-2">
              {first && <span className="max-w-full break-words text-[11px] leading-[1.2] text-[#f5f1e8]/70">{first}</span>}
              {person.role && <span className="ml-auto max-w-full text-right font-mono text-[10px] font-semibold uppercase leading-[1.2] tracking-[0.06em] text-[#3fcfca]">{person.role}</span>}
            </span>
            <span className={cn(ANTON, "block leading-[1.04] text-[#f5f1e8] [overflow-wrap:anywhere]")} style={{ fontSize: lastSize(last) }}>
              {last}
            </span>
          </span>
        </span>

        {/* Border on top of everything: 2px emerald for the captain. */}
        <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-[14px] ring-inset", captain ? "ring-2 ring-[#3fcfca]" : "ring-1 ring-white/[0.07] group-hover:ring-[#3fcfca]/40")} />

        {person.captain && (
          <span aria-hidden className="absolute left-2 top-2 rounded-[3px] border border-[#3fcfca] bg-[#0b1a18]/85 px-[5px] py-px font-mono text-[10px] font-bold leading-[14px] tracking-[0.06em] text-[#3fcfca]">
            {person.captain}
          </span>
        )}
      </motion.button>
    </div>
  );
}
