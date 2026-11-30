"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type PointerEvent as ReactPointerEvent } from "react";
import { m as motion, useMotionValue, useSpring } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowLeft } from "lucide-react";
import { Lightbox } from "@/components/achievements/report/Lightbox";
import { useRichPointer } from "@/components/contact/interaction/hooks";
import { SportIcon } from "@/components/home/SportIcon";
import { CourtLines } from "@/components/teams/squad-select/CourtLines";
import { BLUR, EASE } from "@/components/teams/squad-select/shared";
import type { SquadHonour } from "@/lib/squads";

export type HeroInfo = {
  sportSlug: string;
  sport: string; // "Cricket"
  side: string; // "Men"
  secondLine: string; // "Men's squad"
  backHref: string;
  players: number;
  captain: string | null;
  /** The Team Manager(s), by name. */
  manager: string | null;
  lastResult: SquadHonour | null;
  teamPhoto: string | null;
};

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-3">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/50">{label}</dt>
      <dd className="mt-1 text-[15px] font-medium leading-snug text-ink">{children}</dd>
    </div>
  );
}

/** The group photo: 16:10, a slight tilt toward the cursor, opens full size. */
function TeamPhoto({ src, alt, onOpen }: { src: string; alt: string; onOpen: () => void }) {
  const rich = useRichPointer();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 20 });
  const sry = useSpring(ry, { stiffness: 180, damping: 20 });
  const tilt = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!rich || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - box.left) / box.width - 0.5) * 6);
    rx.set(-((e.clientY - box.top) / box.height - 0.5) * 6);
  };
  return (
    <div className="[perspective:1200px]">
      <motion.button
        type="button"
        data-cursor="view"
        onClick={onOpen}
        onPointerMove={tilt}
        onPointerLeave={() => (rx.set(0), ry.set(0))}
        style={rich ? { rotateX: srx, rotateY: sry } : undefined}
        aria-label={`${alt}: open full size`}
        className="relative block aspect-[16/10] w-full overflow-hidden rounded-[14px] bg-raised shadow-[0_24px_48px_-24px_rgba(0,0,0,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {/* Faces sit in the upper middle of a group photo: crop from just above centre. */}
        <Image src={src} alt="" fill sizes="(min-width: 1024px) 620px, 100vw" priority placeholder="blur" blurDataURL={BLUR} className="object-cover" style={{ objectPosition: "50% 35%" }} />
      </motion.button>
    </div>
  );
}

/**
 * The squad's hero: label, title, stats, and the team photo (or the sport's field lines when
 * there isn't one). Players appear only in their position groups below.
 */
export function LineupHero({ info }: { info: HeroInfo }) {
  const reduce = Boolean(useReducedMotion());
  const [open, setOpen] = useState(false);
  const tba = <span className="text-ink/55">To be announced</span>;
  const alt = `NSU ${info.sport.toLowerCase()} ${info.side.toLowerCase()} squad photo`;

  return (
    <section aria-labelledby="squad-title" className="relative overflow-hidden bg-well">
      <div className="relative mx-auto max-w-[1280px] px-4 pb-10 pt-8 sm:px-6 lg:max-h-[520px] lg:px-8 lg:pb-12 lg:pt-10">
        <Link href={info.backHref} className="inline-flex min-h-[40px] items-center gap-2 text-[14px] font-medium text-ink/70 hover:text-ink">
          <ArrowLeft aria-hidden className="h-4 w-4 transition-transform hover:-translate-x-0.5" />
          All squads
        </Link>

        <div className="mt-4 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.2em] text-accent">
              <SportIcon sport={info.sport} aria-hidden strokeWidth={1.75} className="h-4 w-4" />
              {info.sport} · {info.side}
            </p>
            <motion.h1
              id="squad-title"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="mt-3 text-[52px] !font-extrabold leading-[0.88] text-ink md:text-[76px] lg:text-[88px]"
            >
              NSU {info.sport}
              {/* Second line in outline: the site's two-tone title. */}
              <span className="block text-transparent [-webkit-text-stroke:2px_rgb(var(--c-accent))]">{info.secondLine}</span>
            </motion.h1>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 border-t border-hi/10 sm:grid-cols-4">
              <Stat label="Players">{info.players}</Stat>
              <Stat label="Captain">{info.captain ?? <span className="text-ink/50">Named after trials</span>}</Stat>
              <Stat label="Team Manager">{info.manager ?? tba}</Stat>
              <Stat label="Last result">
                {info.lastResult ? (
                  <>
                    {/* The result's own sport, since it can come from a related competition (futsal for football). */}
                    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-accent/80">{info.lastResult.sport}</span>
                    <Link href={info.lastResult.href} className="line-clamp-3 underline decoration-accent/50 underline-offset-4 hover:text-accent">
                      {info.lastResult.title}
                    </Link>
                  </>
                ) : (
                  <span className="text-ink/55">No results yet</span>
                )}
              </Stat>
            </dl>
          </div>

          <div className="lg:col-span-6">
            {info.teamPhoto ? (
              <TeamPhoto src={info.teamPhoto} alt={alt} onOpen={() => setOpen(true)} />
            ) : (
              // No group photo yet: the sport's field, drawn in faint lines.
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-hi/10">
                <CourtLines sport={info.sportSlug} strength={0.1} className="absolute inset-0" />
              </div>
            )}
          </div>
        </div>
      </div>

      {info.teamPhoto && <Lightbox open={open} photos={[info.teamPhoto]} index={0} title={alt} onIndex={() => undefined} onClose={() => setOpen(false)} />}
    </section>
  );
}
