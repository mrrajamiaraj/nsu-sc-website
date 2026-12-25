"use client";

import { memo } from "react";
import Link from "@/components/ui/WarmLink";
import { AnimatePresence, m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowLeft, ArrowRight, Trophy } from "lucide-react";
import { askForUpdate } from "@/components/alumni/relay/shared";
import { ALBUM_CARD, CardFront, type CardPerson } from "@/components/members/album/Card";
import type { RelayPanel, RelayPerson } from "@/lib/alumni-relay";
import { cn } from "@/lib/utils";

export type OpenPerson = (person: RelayPerson, el: HTMLElement | null) => void;

// An alumnus on the Members page's card: executives get the leadership finish, sub-executives
// theirs, and a role that only repeats the committee is left off.
function cardPerson(p: RelayPerson): CardPerson {
  const executive = p.committee === "Executive";
  return {
    name: p.name,
    tier: executive ? "executive" : "sub-executive",
    page: executive ? "leadership" : "sub-executive",
    role: /^(sub-)?executive$/i.test(p.role) ? null : p.role,
    captain: /^president$/i.test(p.role),
    squads: [],
    photo: p.photo,
    frame: p.frame,
    head: p.head,
    focus: null,
  };
}

/** The card's face. Fills a 3:4 box; the admin's live card shows it on its own. */
export function AlumniCardFace({ person, priority = false }: { person: RelayPerson; priority?: boolean }) {
  return <CardFront person={cardPerson(person)} sizes={ALBUM_CARD} priority={priority} ribbon="Alumni" />;
}

// The Members page's card sizes: five executives in a row (max 240px), four sub-executives
// (max 220px), two per row on phones. Percentages, like there: older phones don't know container units.
const SIZES = {
  executive: { li: "w-[calc((100%-1rem)/2)] min-w-[min(100%,6rem)] md:w-[min(240px,calc((100%-3rem)/3))] lg:w-[min(240px,calc((100%-6rem)/5))]", ul: "" },
  sub: {
    li: "w-[calc((100%-1rem)/2)] min-w-[min(100%,6rem)] md:w-[min(220px,calc((100%-3rem)/3*0.92))] lg:w-[min(220px,calc((100%-4.5rem)/4-0.1px))]",
    ul: "lg:max-w-[calc(4*min(220px,calc((100%-6rem)/5*0.92))+4.5rem)]",
  },
};

/** One committee: a framed section with its cards in rank order, all the same size. */
function Committee({ title, people, size, onOpen }: { title: string; people: RelayPerson[]; size: keyof typeof SIZES; onOpen: OpenPerson }) {
  return (
    <section aria-label={title} className="rounded-[20px] border border-ink/10 bg-surface px-4 pb-10 pt-8 shadow-[inset_0_0_0_6px_rgba(245,241,232,0.025)] sm:px-6 lg:px-5">
      <h3 className="font-display text-[28px] !font-extrabold uppercase !leading-none text-ink md:text-[36px]">{title}</h3>
      <div className="mt-8">
        <ul className={cn("mx-auto flex flex-wrap justify-center gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10", SIZES[size].ul)}>
          {people.map((p, i) => (
            <motion.li
              key={p.id}
              variants={{ in: { opacity: 0, y: 12 }, shown: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.3, delay: Math.min(i, 12) * 0.03 }}
              className={cn("shrink-0", SIZES[size].li)}
            >
              <button
                type="button"
                data-cursor="view"
                onClick={(e) => onOpen(p, e.currentTarget)}
                className="group/card relative block aspect-[3/4] w-full rounded-[14px] text-left focus-visible:outline-none"
              >
                <span className="sr-only">{`${p.name}, ${p.role}${p.now ? `. Now: ${p.now}` : ""}. Open profile`} </span>
                <span aria-hidden>
                  <AlumniCardFace person={p} priority={size === "executive" && i === 0} />
                </span>
                {/* A 2px teal edge on hover or focus, exactly on the card's edge. */}
                <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[14px] ring-2 ring-inset ring-transparent transition-[box-shadow] duration-200 group-hover/card:ring-accent group-focus-visible/card:ring-accent" />
              </button>
              {p.now && (
                <p aria-hidden className="mt-2.5 line-clamp-2 px-1 text-center text-[13px] leading-snug text-ink/65" title={p.now}>
                  <span className="font-semibold text-accent">Now:</span> {p.now}
                </p>
              )}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Memoised: opening a profile draws the drawer, not every card on the panel again. */
export const PanelView = memo(function PanelView({
  panel,
  newer,
  older,
  dir,
  onPanel,
  onOpen,
}: {
  panel: RelayPanel;
  newer: RelayPanel | null;
  older: RelayPanel | null;
  dir: number;
  onPanel: (slug: string) => void;
  onOpen: OpenPerson;
}) {
  const reduce = Boolean(useReducedMotion());

  return (
    <AnimatePresence mode="wait" custom={dir} initial={false}>
      <motion.section
        key={panel.slug}
        custom={dir}
        aria-labelledby="panel-heading"
        initial="in"
        animate="shown"
        exit={reduce ? { opacity: 0, transition: { duration: 0.15 } } : { opacity: 0, x: -60 * dir, transition: { duration: 0.25 } }}
        className="mx-auto max-w-[1280px] px-4 pt-12 sm:px-6 lg:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 id="panel-heading" className="text-[44px] !font-extrabold leading-none text-ink md:text-[64px]">
            Panel {panel.label}
          </h2>
          {panel.wins.length > 0 && (
            <ul className="flex max-w-xl flex-wrap justify-end gap-x-4 gap-y-1 text-[14px]">
              <li className="text-ink/50">During this term:</li>
              {panel.wins.map((w) => (
                <li key={w.id}>
                  <Link href={w.href} className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-ink underline decoration-accent/40 underline-offset-4 hover:text-accent">
                    <Trophy aria-hidden className="h-3.5 w-3.5 text-accent" />
                    {w.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-8 space-y-8">
          {panel.executives.length > 0 && <Committee title="Executive committee" people={panel.executives} size="executive" onOpen={onOpen} />}
          {panel.subExecutives.length > 0 && <Committee title="Sub-executive committee" people={panel.subExecutives} size="sub" onOpen={onOpen} />}
        </div>

        {/* The handover: links move the baton along the relay. */}
        <nav aria-label="Neighbouring panels" className="mt-14 flex flex-wrap justify-between gap-4 border-t border-hi/10 pt-6">
          {older ? (
            <button type="button" onClick={() => onPanel(older.slug)} className="group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-ink/80 hover:text-accent">
              <ArrowLeft aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Took over from Panel {older.label}
            </button>
          ) : (
            <span />
          )}
          {newer && (
            <button type="button" onClick={() => onPanel(newer.slug)} className="group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-ink/80 hover:text-accent">
              Handed over to Panel {newer.label}
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          )}
        </nav>
        <p className="mt-2 text-[13px] text-ink/45">
          On this panel and something&rsquo;s wrong?{" "}
          <button type="button" onClick={() => askForUpdate({ name: "", role: "", panel: panel.slug })} className="tap-44 font-semibold text-accent underline-offset-4 hover:underline">
            Tell us
          </button>
        </p>
      </motion.section>
    </AnimatePresence>
  );
});
