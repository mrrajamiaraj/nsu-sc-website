"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { AnimatePresence } from "framer-motion";
import { ANTON } from "@/components/achievements/report/shared";
import { CardDialog } from "@/components/members/album/CardDialog";
import { initials } from "@/components/teams/announcement/Cutout";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import type { PanelPerson } from "@/lib/members-sheet";
import { portraitStyle } from "@/lib/portrait";
import type { SheetPerson } from "@/lib/team-sheet";
import { cn } from "@/lib/utils";

const isManager = (p: SheetPerson) => /manager/i.test(p.role ?? "");
// Card size by distance from the centre: the manager, then 90%, 82%, 75%.
const STEP = (d: number) => (d === 0 ? 1 : d === 1 ? 0.9 : d === 2 ? 0.82 : 0.75);
const BASE = 220; // the manager's card on a wide screen, px
const GAP = 16;
const PHOTO_RATIO = 1.6; // club photos are 1920 x 1200 unless measured otherwise

/**
 * The row: the manager in the centre (or the first official when there's no manager), then
 * the rest alternately right, left, right… outward. Coach comes before the in-charges, so
 * the coach stands next to the manager. `d` is each card's distance from the centre.
 */
function arrange(officials: SheetPerson[]) {
  const [centre, ...rest] = officials;
  const left: { p: SheetPerson; d: number }[] = [];
  const right: { p: SheetPerson; d: number }[] = [];
  rest.forEach((p, i) => (i % 2 === 0 ? right : left).push({ p, d: Math.floor(i / 2) + 1 }));
  return centre ? [...left.reverse(), { p: centre, d: 0 }, ...right] : [];
}

/**
 * The photo, cropped like the Members page (head frame or the admin's focus point; else
 * centre 20%). `factor` is how many card widths the drawn image spans, so the browser asks for
 * a file wide enough for the visible part: a 220px card over a 1920 x 1200 photo draws the
 * image about 470px wide. The image itself is never scaled up by CSS.
 */
function crop(person: SheetPerson, card: PanelPerson | undefined) {
  const style = card ? portraitStyle(card.head, card.focus ? { ...card.focus, zoom: Math.min(1, card.focus.zoom) } : null) : null;
  const ratio = card?.head?.ratio ?? PHOTO_RATIO;
  const cover = (ratio * 4) / 3; // object-fit: cover of a landscape photo in a 3:4 card
  if (style && "width" in style.box) {
    return { box: style.box, img: style.img, factor: parseFloat(String(style.box.width)) / 100 };
  }
  return {
    box: { inset: 0 } as CSSProperties,
    img: { objectFit: "cover", objectPosition: style ? style.img.objectPosition : "50% 20%" } as CSSProperties,
    factor: Math.max(1, cover),
  };
}

function OfficialCard({
  person,
  card,
  lead,
  widths,
  onOpen,
}: {
  person: SheetPerson;
  card: PanelPerson | undefined;
  lead: boolean;
  /** Drawn card width: CSS px on wide screens, vw on phones. */
  widths: { px: number; vw: number };
  onOpen: (el: HTMLElement) => void;
}) {
  const shot = person.photo ? crop(person, card) : null;
  const sizes = shot ? `(max-width: 767px) ${Math.ceil(widths.vw * shot.factor)}vw, ${Math.ceil(widths.px * shot.factor)}px` : "";
  return (
    <button
      type="button"
      data-cursor="view"
      onClick={(e) => onOpen(e.currentTarget)}
      className={cn(
        "group relative block aspect-[3/4] w-full origin-bottom overflow-hidden rounded-xl bg-gradient-to-b from-[#0f302e] to-[#13312d] text-left shadow-[0_14px_28px_-16px_rgba(0,0,0,0.8)] transition-transform duration-200 ease-out hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline-none motion-reduce:transition-none",
        lead ? "ring-2 ring-inset ring-[#3fcfca]" : "ring-1 ring-inset ring-white/[0.06] focus-visible:ring-2 focus-visible:ring-[#3fcfca]",
      )}
    >
      <span className="sr-only">{`${person.name}, ${person.role ?? "Official"}`}</span>
      <span aria-hidden className="absolute inset-0 block overflow-hidden rounded-xl">
        {shot && person.photo ? (
          <span className="absolute block" style={shot.box}>
            <Image src={person.photo} alt="" fill sizes={sizes} quality={85} loading={lead ? undefined : "lazy"} priority={lead} draggable={false} className="select-none" style={shot.img} />
          </span>
        ) : (
          <span className={cn(ANTON, "absolute inset-x-0 top-[34%] text-center text-[40px] text-[#f5f1e8]/45")}>{initials(person.name)}</span>
        )}
        <span className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_45%,rgba(11,26,24,0.85)_75%,#0b1a18_95%)]" />
      </span>
      {/* Two lines of name at most sit inside the card, so a long name never changes its height. */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 block px-2.5 pb-3">
        <span className={cn(ANTON, "line-clamp-2 block uppercase leading-[1.02] text-[#f5f1e8] transition-colors duration-200 group-hover:text-[#3fcfca] group-focus-visible:text-[#3fcfca]", lead ? "text-[24px]" : "text-[20px]")}>
          {person.name}
        </span>
        {person.role && (
          <span className="mt-1 block truncate text-[12px] font-semibold uppercase tracking-[0.05em] text-[#3fcfca]/80 [font-family:var(--font-home),system-ui,sans-serif]">{person.role}</span>
        )}
      </span>
    </button>
  );
}

/**
 * "Officials": the people who run the squad, above the players. On wide screens one row with
 * the Team Manager in the centre and largest, the rest stepping down outward on both sides,
 * all on one baseline; narrower screens shrink the whole row. Phones: the manager on top,
 * then two per row. A panel member opens their members album card; anyone else opens the
 * squad's profile drawer.
 */
export function OfficialsSection({ officials, cards }: { officials: SheetPerson[]; cards: Record<string, PanelPerson> }) {
  const { open } = useRoster();
  const [card, setCard] = useState<PanelPerson | null>(null);
  const scope = officials.flatMap((o) => (cards[o.id] ? [cards[o.id]] : []));
  const row = arrange(officials);
  const units = row.reduce((sum, s) => sum + STEP(s.d), 0);
  // The manager's width: 220px, or less so the whole row fits the section.
  const vars = { "--u": `min(${BASE}px, calc((100cqw - ${(row.length - 1) * GAP}px) / ${units.toFixed(3)}))` } as CSSProperties;
  const openOne = (o: SheetPerson, el: HTMLElement) => (cards[o.id] ? setCard(cards[o.id]) : open(o.slug, "officials", el));
  const [centre, ...others] = officials;

  return (
    <section id="officials" aria-labelledby="officials-heading" data-spy="officials" className="scroll-mt-44">
      <h2 id="officials-heading" className={cn(ANTON, "text-[40px] uppercase leading-none text-[#f5f1e8]")}>
        Officials
      </h2>
      <p className="mt-2 text-[15px] text-[#f5f1e8]/60">The people who run the squad.</p>

      {/* Tablet and desktop: one row on a shared baseline. */}
      <div className="mt-6 hidden [container-type:inline-size] md:block">
        <ul className="flex items-end justify-center" style={{ ...vars, gap: GAP }}>
          {row.map(({ p, d }) => (
            <li key={p.id} className="shrink-0" style={{ width: `calc(var(--u) * ${STEP(d)})` }}>
              <OfficialCard person={p} card={cards[p.id]} lead={d === 0 && isManager(p)} widths={{ px: Math.round(BASE * STEP(d)), vw: 46 }} onOpen={(el) => openOne(p, el)} />
            </li>
          ))}
        </ul>
      </div>

      {/* Phones: the manager on top (60vw), then two per row. */}
      <div className="mt-6 md:hidden">
        {centre && (
          <div className="mx-auto w-[60vw]">
            <OfficialCard person={centre} card={cards[centre.id]} lead={isManager(centre)} widths={{ px: BASE, vw: 60 }} onOpen={(el) => openOne(centre, el)} />
          </div>
        )}
        {others.length > 0 && (
          <ul className="mt-3 grid grid-cols-2 gap-3">
            {others.map((p) => (
              <li key={p.id}>
                <OfficialCard person={p} card={cards[p.id]} lead={false} widths={{ px: BASE, vw: 46 }} onOpen={(el) => openOne(p, el)} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <AnimatePresence>
        {card && <CardDialog key="official-card" person={card} scope={scope} fromAlbum={false} onGo={(next) => setCard(next)} onClose={() => setCard(null)} />}
      </AnimatePresence>
    </section>
  );
}
