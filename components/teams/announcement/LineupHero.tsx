"use client";

import Link from "@/components/ui/WarmLink";
import { useState } from "react";
import { m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowLeft, Camera } from "lucide-react";
import { Lightbox } from "@/components/achievements/report/Lightbox";
import { SportIcon } from "@/components/home/SportIcon";
import { SquadPhoto } from "@/components/teams/announcement/SquadPhoto";
import { CourtLines } from "@/components/teams/squad-select/CourtLines";
import { EASE } from "@/components/teams/squad-select/shared";
import type { HeadFrame } from "@/lib/data/cutouts";
import type { SheetPerson } from "@/lib/team-sheet";

export type HeroInfo = {
  sportSlug: string;
  sport: string; // "Football"
  side: string; // "Men"
  /** The title's outlined second line: "Football Men 2025–26". */
  teamLine: string;
  backHref: string;
  /** Every player, in team-sheet order (officials are never in the photo). */
  players: SheetPerson[];
  captain: SheetPerson | null;
  /** The club's own group photo, when there is one: opens full size. */
  teamPhoto: string | null;
  /** Where each player's head sits in their cut-out, by photo URL. */
  heads: Record<string, HeadFrame>;
};

const MONO = "font-mono text-[12px] font-semibold uppercase tracking-[0.16em]";

/**
 * The squad's hero: "The squad" over the team's name and season, one line of facts, then the
 * squad photo: every player together, like the official team photograph.
 */
export function LineupHero({ info }: { info: HeroInfo }) {
  const reduce = Boolean(useReducedMotion());
  const [open, setOpen] = useState(false);
  const alt = `NSU ${info.sport.toLowerCase()} ${info.side.toLowerCase()} squad photo`;
  const count = info.players.length;
  const captain = info.captain;

  return (
    // With a squad photo, the whole section keeps the normal pointer: from the space beside the
    // photo, the custom cursor's ring would reach over the players at its edge.
    <section aria-labelledby="squad-title" data-cursor={count > 0 ? "native" : undefined} className="relative bg-well">
      <div className="relative mx-auto max-w-[1280px] px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-10">
        <Link href={info.backHref} className="inline-flex min-h-[40px] items-center gap-2 text-[14px] font-medium text-ink/70 hover:text-ink">
          <ArrowLeft aria-hidden className="h-4 w-4 transition-transform hover:-translate-x-0.5" />
          All squads
        </Link>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.2em] text-accent">
              <SportIcon sport={info.sport} aria-hidden strokeWidth={1.75} className="h-4 w-4" />
              {info.sport} · {info.side}
            </p>
            <motion.h1
              id="squad-title"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="mt-3 text-[48px] !font-extrabold leading-[0.88] text-ink md:text-[64px] lg:text-[76px]"
            >
              The squad
              {/* Second line in outline: the site's two-tone title. */}
              <span className="block text-transparent [-webkit-text-stroke:2px_rgb(var(--c-accent))]">{info.teamLine}</span>
            </motion.h1>
          </div>

          <div className="flex flex-col items-start gap-2 lg:items-end lg:pb-2">
            <p className={`${MONO} text-ink/75`}>
              {count} player{count === 1 ? "" : "s"}
              {count > 0 && (
                <>
                  {" · "}
                  {captain ? `Captain ${captain.number ? `#${captain.number} ` : ""}${captain.name}` : "Captain announced after trials"}
                </>
              )}
            </p>
            {info.teamPhoto && (
              <button type="button" onClick={() => setOpen(true)} className={`${MONO} inline-flex min-h-[36px] items-center gap-1.5 text-accent hover:text-accent-strong`}>
                <Camera aria-hidden className="h-3.5 w-3.5" />
                Team photo
              </button>
            )}
          </div>
        </div>

        <div className="mt-8">
          {count > 0 ? (
            <SquadPhoto players={info.players} heads={info.heads} />
          ) : (
            // No players on record yet: the sport's field, drawn in faint lines.
            <div className="relative aspect-[16/7] w-full overflow-hidden rounded-[20px] border border-hi/10">
              <CourtLines sport={info.sportSlug} strength={0.1} className="absolute inset-0">
                <p className={`${MONO} text-ink/70`}>Squad announced after trials</p>
              </CourtLines>
            </div>
          )}
        </div>
      </div>

      {info.teamPhoto && <Lightbox open={open} photos={[info.teamPhoto]} index={0} title={alt} onIndex={() => undefined} onClose={() => setOpen(false)} />}
    </section>
  );
}
