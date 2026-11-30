"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ANTON } from "@/components/achievements/report/shared";
import { CardDialog } from "@/components/members/album/CardDialog";
import { initials } from "@/components/teams/announcement/Cutout";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import type { PanelPerson } from "@/lib/members-sheet";
import type { SheetPerson } from "@/lib/team-sheet";
import { cn } from "@/lib/utils";

const isManager = (p: SheetPerson) => /manager/i.test(p.role ?? "");
const FACE = { objectPosition: "center 20%" } as const;

function OfficialCard({ person, lead, onOpen }: { person: SheetPerson; lead: boolean; onOpen: (el: HTMLElement) => void }) {
  return (
    <button
      type="button"
      data-cursor="view"
      onClick={(e) => onOpen(e.currentTarget)}
      className={cn(
        "group relative block aspect-[3/4] w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#0f302e] to-[#13312d] text-left shadow-[0_14px_28px_-16px_rgba(0,0,0,0.8)] ring-1 ring-inset ring-white/[0.06] transition-[box-shadow] duration-200 hover:ring-2 hover:ring-[#3fcfca] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3fcfca]",
        lead && "mx-auto max-w-[320px] sm:max-w-none",
      )}
    >
      <span className="sr-only">{`${person.name}, ${person.role ?? "Official"}`}</span>
      <span aria-hidden className="absolute inset-0 block overflow-hidden rounded-xl">
        {person.photo ? (
          <Image
            src={person.photo}
            alt=""
            fill
            sizes={lead ? "(min-width: 640px) 240px, 320px" : "(min-width: 640px) 200px, 50vw"}
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
            style={FACE}
          />
        ) : (
          <span className={cn(ANTON, "absolute inset-x-0 top-[38%] text-center text-[40px] text-[#f5f1e8]/45")}>{initials(person.name)}</span>
        )}
        <span className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_45%,#0b1a18_92%)]" />
      </span>
      {lead && (
        <span aria-hidden className="absolute left-0 top-3 rounded-r-[4px] bg-[#3fcfca] px-2.5 py-[3px] text-[10px] font-bold uppercase tracking-[0.14em] text-[#002e2c]">
          Team Manager
        </span>
      )}
      <span aria-hidden className="absolute inset-x-0 bottom-0 block px-3.5 pb-3.5">
        <span className={cn(ANTON, "block text-[20px] uppercase leading-[1.02] text-[#f5f1e8]")}>{person.name}</span>
        {person.role && (
          <span className="mt-1 block truncate text-[12px] font-semibold uppercase tracking-[0.12em] text-[#3fcfca]/80 [font-family:var(--font-home),system-ui,sans-serif]">{person.role}</span>
        )}
      </span>
    </button>
  );
}

/**
 * "Officials": the people who run the squad, above the players. Team Manager first (larger,
 * with a tab), then Coach, Team In-Charge and anyone else. A panel member opens their members
 * album card; anyone else opens the squad's profile drawer.
 */
export function OfficialsSection({ officials, cards }: { officials: SheetPerson[]; cards: Record<string, PanelPerson> }) {
  const { open } = useRoster();
  const [card, setCard] = useState<PanelPerson | null>(null);
  const scope = officials.flatMap((o) => (cards[o.id] ? [cards[o.id]] : []));

  return (
    <section id="officials" aria-labelledby="officials-heading" data-spy="officials" className="scroll-mt-44">
      <h2 id="officials-heading" className={cn(ANTON, "text-[40px] uppercase leading-none text-[#f5f1e8]")}>
        Officials
      </h2>
      <p className="mt-2 text-[15px] text-[#f5f1e8]/60">The people who run the squad.</p>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:justify-center sm:gap-4">
        {officials.map((o) => {
          const lead = isManager(o);
          return (
            <li key={o.id} className={cn(lead ? "col-span-2 sm:w-[240px]" : "sm:w-[200px]", "sm:self-end")}>
              <OfficialCard
                person={o}
                lead={lead}
                onOpen={(el) => (cards[o.id] ? setCard(cards[o.id]) : open(o.slug, "officials", el))}
              />
            </li>
          );
        })}
      </ul>

      <AnimatePresence>
        {card && <CardDialog key="official-card" person={card} scope={scope} fromAlbum={false} onGo={(next) => setCard(next)} onClose={() => setCard(null)} />}
      </AnimatePresence>
    </section>
  );
}
