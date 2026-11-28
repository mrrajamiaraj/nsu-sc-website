"use client";

import { motion, useReducedMotion } from "framer-motion";
import { DISPLAY } from "@/components/members/album/Card";
import { Deck } from "@/components/members/album/Deck";
import type { PanelPerson } from "@/lib/members-sheet";
import { cn } from "@/lib/utils";

/** The album cover: the shuffling deck of the Leadership cards, then the crest and the title with a foil sweep. */
export function Cover({ year, people, onOpen }: { year: string | null; people: PanelPerson[]; onOpen: (person: PanelPerson) => void }) {
  const reduce = Boolean(useReducedMotion());
  return (
    <div className="pb-6 pt-10 md:pt-14">
      <motion.section
        aria-labelledby="album-title"
        initial={reduce ? false : { y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 170, damping: 16 }}
        className="album-linen relative overflow-hidden rounded-[20px] border border-[#f5f1e8]/10 shadow-[0_40px_70px_-30px_rgba(0,0,0,0.85)]"
      >
        {/* Stitched spine. */}
        <span aria-hidden className="absolute bottom-5 left-5 top-5 border-l-2 border-dashed border-[#f5f1e8]/25" />
        <span aria-hidden className="absolute bottom-0 left-0 top-0 w-10 bg-gradient-to-r from-black/25 to-transparent" />

        <div className="relative grid items-center gap-8 px-8 pb-10 pt-9 sm:pl-14 md:px-14 md:pt-12 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-14">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden className="album-crest h-9 w-9 shrink-0 text-[#f5f1e8]" />
              <p className="text-[12px] font-bold uppercase tracking-[0.22em] text-[#f5f1e8]/70">Official panel album{year && ` · ${year}`}</p>
            </div>
            <h1 id="album-title" className={cn(DISPLAY, "album-foil-text mt-5 !text-[64px] !font-extrabold uppercase !leading-[0.85] sm:!text-[96px] xl:!text-[140px]")}>
              The panel
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-[#f5f1e8]/70 md:text-[18px]">The advisor, executives and members running NSU SC this year.</p>
          </div>

          {/* The Leadership cards, shuffling: left of the title on desktop, under it on phones and tablets. */}
          <Deck people={people.filter((p) => p.page === "leadership")} onOpen={onOpen} className="[--deck-w:54vw] sm:[--deck-w:240px] lg:order-first lg:[--deck-w:220px]" />
        </div>
      </motion.section>
    </div>
  );
}
