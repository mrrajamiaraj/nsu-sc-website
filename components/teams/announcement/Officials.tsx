"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { CardDialog } from "@/components/members/album/CardDialog";
import { Cutout, initials } from "@/components/teams/announcement/Cutout";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import type { PanelPerson } from "@/lib/members-sheet";
import { portraitStyle } from "@/lib/portrait";
import type { SheetPerson } from "@/lib/team-sheet";

/**
 * A round head-and-shoulders portrait: the Members page's crop for panel members (head frame
 * or the admin's focus point), else the cut-out framed from the top, else the photo's upper
 * middle, else initials.
 */
function Portrait({ person, card }: { person: SheetPerson; card: PanelPerson | undefined }) {
  const src = card?.photo ?? person.photo;
  const crop = card && src ? portraitStyle(card.head, card.focus ? { ...card.focus, zoom: Math.min(1, card.focus.zoom) } : null, 1) : null;
  if (crop && src) {
    return (
      <span className="absolute block" style={crop.box}>
        <Image src={src} alt="" fill sizes="160px" loading="lazy" draggable={false} className="select-none" style={crop.img} />
      </span>
    );
  }
  if (person.photo && person.frame) return <Cutout person={person} boxRatio={1} fill={1.6} align="top" sizes="160px" />;
  if (person.photo) return <Image src={person.photo} alt="" fill sizes="64px" loading="lazy" draggable={false} className="select-none object-cover" style={{ objectPosition: "50% 20%" }} />;
  return <span className="flex h-full w-full items-center justify-center text-[18px] font-bold text-ink/70">{initials(person.name)}</span>;
}

/**
 * "The dugout": the officials who run the squad, as a bench strip under the formation board.
 * Small horizontal cards (portrait, name, role) in role order (Team Manager, Coach, Team
 * In-Charge, the rest), centred. A panel member opens their members album card; anyone else
 * opens the squad's profile drawer.
 */
export function Dugout({ officials, cards }: { officials: SheetPerson[]; cards: Record<string, PanelPerson> }) {
  const { open } = useRoster();
  const [card, setCard] = useState<PanelPerson | null>(null);
  const scope = officials.flatMap((o) => (cards[o.id] ? [cards[o.id]] : []));
  const openOne = (o: SheetPerson, el: HTMLElement) => (cards[o.id] ? setCard(cards[o.id]) : open(o.slug, "officials", el));

  return (
    <section id="dugout" aria-labelledby="dugout-heading" className="mt-16 scroll-mt-32 lg:mt-20">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="dugout-heading" className="text-[32px] !font-extrabold leading-none text-ink md:text-[40px]">
          The dugout
        </h2>
        <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/60">
          Officials · {officials.length}
        </p>
      </div>

      {/* The bench: one strip, the officials sat along it. */}
      <div data-cursor="native" className="mt-5 rounded-[20px] border border-hi/10 bg-surface px-3 py-4 sm:px-5 sm:py-5">
        <ul className="flex flex-wrap justify-center gap-3">
          {officials.map((o) => (
            <li key={o.id} className="w-[240px] max-w-full">
              <button
                type="button"
                onClick={(e) => openOne(o, e.currentTarget)}
                className="group flex min-h-[88px] w-full items-center gap-3 rounded-[14px] bg-surface-2 p-3 pr-4 text-left ring-1 ring-inset ring-hi/[0.07] hover:-translate-y-0.5 hover:ring-accent/40 focus-visible:ring-accent/60"
              >
                <span aria-hidden className="relative block h-16 w-16 shrink-0 overflow-hidden rounded-full bg-raised ring-1 ring-hi/10">
                  <Portrait person={o} card={cards[o.id]} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold leading-snug text-ink [overflow-wrap:anywhere] group-hover:text-accent">{o.name}</span>
                  <span className="mt-1 block font-mono text-[10px] font-bold uppercase leading-snug tracking-[0.14em] text-accent">{o.role ?? "Official"}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {card && <CardDialog key="official-card" person={card} scope={scope} fromAlbum={false} onGo={(next) => setCard(next)} onClose={() => setCard(null)} />}
      </AnimatePresence>
    </section>
  );
}
