"use client";

import Image from "next/image";
import { memo, useState, type PointerEvent as ReactPointerEvent } from "react";
import { m as motion, useMotionValue, useSpring } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { Cutout, initials } from "@/components/teams/announcement/Cutout";
import { SportIcon } from "@/components/home/SportIcon";
import { useRichPointer } from "@/components/contact/interaction/hooks";
import type { PanelPerson } from "@/lib/members-sheet";
import { cropSizes, portraitStyle, type CardWidth } from "@/lib/portrait";
import { cutoutStyle } from "@/lib/team-sheet";
import { useReveal } from "@/lib/use-reveal";
import { cn } from "@/lib/utils";

export const DISPLAY = "font-display";

// An album card as laid out by PanelAlbum and the alumni panels: two to a row on phones (82px
// of page edges and gap), at most 240px wide above that.
export const ALBUM_CARD: CardWidth = { phone: "(100vw - 82px) / 2", wide: 240 };

/** What a card's front needs; the Alumni page draws past panels on the same card. */
export type CardPerson = Pick<PanelPerson, "name" | "tier" | "page" | "role" | "captain" | "squads" | "photo" | "frame" | "head" | "focus">;

const tabLabel = (p: CardPerson) => (p.tier === "advisor" ? "Faculty Advisor" : p.role);

// The armband the president's card wears.
function Armband({ big }: { big?: boolean }) {
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center rounded-full border-2 border-accent bg-page font-extrabold leading-none text-accent", big ? "h-8 w-8 text-[15px]" : "h-6 w-6 text-[12px]")}>
      C
    </span>
  );
}

// An empty sticker space: dashed slot, "paste here" corner marks, initials.
export function EmptySlot({ name, label = "No photo yet", className }: { name?: string; label?: string; className?: string }) {
  const corner = "absolute h-3 w-3 border-ink/40";
  return (
    <span className={cn("absolute inset-[10px] flex flex-col items-center justify-center rounded-[10px] border-2 border-dashed border-ink/25 text-center", className)}>
      <span aria-hidden className={cn(corner, "left-2 top-2 border-l-2 border-t-2")} />
      <span aria-hidden className={cn(corner, "right-2 top-2 border-r-2 border-t-2")} />
      <span aria-hidden className={cn(corner, "bottom-2 left-2 border-b-2 border-l-2")} />
      <span aria-hidden className={cn(corner, "bottom-2 right-2 border-b-2 border-r-2")} />
      {name && <span className={cn(DISPLAY, "text-[44px] font-extrabold leading-none text-ink/45")}>{initials(name)}</span>}
      {label && <span className="mt-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/50">{label}</span>}
    </span>
  );
}

/** How many card widths wide the photo is drawn under its crop. */
function cropOf(person: CardPerson, style: ReturnType<typeof portraitStyle>): number {
  if (person.focus) return Math.max(1, (person.head?.ratio ?? person.frame?.ratio ?? 1.6) / 0.75) * person.focus.zoom;
  return parseFloat(String(style ? style.box.width : cutoutStyle(person.frame, 0.75, 1.08, 1.25, "top").width)) / 100;
}

/**
 * The portrait, cropped by the album's one rule (lib/portrait.ts): head top 12% down, neck
 * at 47%, head centred, or the admin's hand-set focus. Falls back to the plain cut-out frame.
 */
function Portrait({ person, sizes: drawn, priority }: { person: CardPerson; sizes: string | CardWidth; priority?: boolean }) {
  const style = portraitStyle(person.head, person.focus);
  if (!person.photo) return null;
  const sizes = typeof drawn === "string" ? drawn : cropSizes(drawn, cropOf(person, style));
  if (!style) return <Cutout person={person} boxRatio={0.75} fill={1.08} align="top" sizes={sizes} priority={priority} />;
  return (
    <span className="absolute block" style={style.box}>
      <Image src={person.photo} alt="" fill sizes={sizes} priority={priority} fetchPriority={priority ? "high" : undefined} decoding={priority ? "sync" : "async"} loading={priority ? undefined : "lazy"} draggable={false} className="select-none" style={style.img} />
    </span>
  );
}

/**
 * The front of a card. `lifted` pops the portrait out over the top border (hover). `sizes`
 * is the card's drawn width (ALBUM_CARD), or a plain next/image sizes string. The name plate
 * has a fixed height (two lines at most) and the role tab sits on it, so every card in a row
 * is identical however long the title.
 */
export function CardFront({
  person,
  lifted = false,
  sizes,
  priority = false,
  big = false,
  mini = false,
  ribbon,
}: {
  person: CardPerson;
  lifted?: boolean;
  sizes: string | CardWidth;
  priority?: boolean;
  /** The opened card: larger type. */
  big?: boolean;
  /** Small fan cards: name only. */
  mini?: boolean;
  /** A tag on the top right edge ("Alumni"); the crest moves to the left for it. */
  ribbon?: string;
}) {
  const tab = tabLabel(person);
  const plate = big ? "h-[96px] px-5" : mini ? "h-[34px] px-2" : "h-[64px] px-3";
  return (
    <span className="absolute inset-0 block rounded-[14px] [transform-style:preserve-3d]">
      {/* Background: the page's finish, and the foil on Leadership. Isolated, so the foil blends with
          the finish only: without it Firefox stops drawing the photo and name above the foil. */}
      <span className={cn("absolute inset-0 isolate overflow-hidden rounded-[14px] shadow-[0_14px_28px_-14px_rgba(0,0,0,0.8)]", `album-finish-${person.page}`)}>
        {person.page === "leadership" && <span aria-hidden className="album-holo absolute inset-0" />}
      </span>

      {/* Portrait on its own layer: it comes forward and over the top border when lifted. */}
      {person.photo ? (
        <span
          className="album-photo absolute inset-0 block transition-[clip-path,transform] duration-300 ease-out"
          style={{
            clipPath: lifted ? "inset(-14% 0 0 0 round 14px)" : "inset(0 round 14px)",
            transform: lifted ? "translateZ(30px)" : "translateZ(0)",
            filter: "drop-shadow(0 10px 12px rgba(0,0,0,0.45))",
          }}
        >
          <Portrait person={person} sizes={sizes} priority={priority} />
        </span>
      ) : (
        <EmptySlot name={person.name} className={big ? "bottom-[108px]" : "bottom-[76px]"} />
      )}

      {/* 6px off-white inner border. */}
      <span aria-hidden className="pointer-events-none absolute inset-[6px] rounded-[10px] border border-ink/60" />

      {/* Crest stamp (or the ribbon) and sport. */}
      <span aria-hidden className={cn("album-crest absolute text-ink/80", big ? "right-3 top-3 h-10 w-10" : mini ? "right-2 top-2 h-4 w-4" : "right-3 top-3 h-7 w-7", ribbon && "left-3 right-auto")} />
      {ribbon && (
        <span aria-hidden className="absolute right-0 top-3.5 rounded-l-[4px] bg-[#3fcfca] px-2 py-[3px] text-[10px] font-bold uppercase leading-[1.5] tracking-[0.14em] text-[#002e2c]">
          {ribbon}
        </span>
      )}
      {person.squads[0] && !mini && (
        <span className={cn("absolute left-3 top-3 flex items-center justify-center rounded-full bg-page/80 text-accent", big ? "h-10 w-10" : "h-7 w-7")} title={person.squads[0].sport}>
          <SportIcon sport={person.squads[0].sport} className={big ? "h-5 w-5" : "h-4 w-4"} aria-hidden />
          <span className="sr-only">Plays {person.squads.map((s) => s.sport).join(" and ")}</span>
        </span>
      )}

      {/* Name plate (fixed height), with the role on a teal tab sitting on top of it. */}
      <span className={cn("absolute inset-x-[6px] bottom-[6px] flex items-center rounded-b-[10px] bg-[#f5f1e8]", plate)} style={{ transform: "translateZ(12px)" }}>
        {(tab || person.captain) && !mini && (
          <span className="absolute bottom-[calc(100%-8px)] left-2.5 right-2.5 flex items-end gap-1.5">
            {tab && (
              <span className={cn("rounded-[4px] bg-[#3fcfca] px-1.5 py-[3px] font-bold uppercase tracking-[0.1em] text-[#002e2c]", big ? "text-[12px]" : "text-[10px]", "leading-[1.15]")}>{tab}</span>
            )}
            {person.captain && <Armband big={big} />}
          </span>
        )}
        <span
          className={cn(
            DISPLAY,
            "line-clamp-2 w-full font-extrabold uppercase text-[#0b1a18]",
            big ? "text-[30px] md:text-[34px]" : mini ? "text-[12px] lg:text-[15px]" : "text-[17px] sm:text-[20px]",
            // Last, so the font sizes above don't reset it.
            "leading-[0.95] sm:leading-[0.95] md:leading-[0.95] lg:leading-[0.95]",
          )}
        >
          {person.name}
        </span>
      </span>

      {/* Light glare that follows the pointer. */}
      <span aria-hidden className="album-glare pointer-events-none absolute inset-0 rounded-[14px] opacity-0 transition-opacity duration-200 group-hover/card:opacity-100" />
    </span>
  );
}

/**
 * A card on an album page. Hover tilts it toward the pointer (10° max) and pops the portrait
 * forward; a press dips it; a click opens it. While open, its slot stays empty.
 * Memoised: opening one card draws that card and the dialog, not all the others.
 */
export const AlbumCard = memo(function AlbumCard({ person, index, open, onOpen }: { person: PanelPerson; index: number; open: boolean; onOpen: (person: PanelPerson) => void }) {
  const reduce = Boolean(useReducedMotion());
  const rich = useRichPointer();
  const [hover, setHover] = useState(false);
  // The shared-layout id that lifts this card into the dialog is only attached once someone
  // reaches for the card (pointer, focus or touch): ninety tracked cards made the page slow to load.
  const [armed, setArmed] = useState(false);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 220, damping: 18 });
  const sry = useSpring(ry, { stiffness: 220, damping: 18 });
  const place = useReveal<HTMLDivElement>("place-wait", "place-in", 0.25);

  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!rich || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    e.currentTarget.style.setProperty("--mx", x.toFixed(3));
    e.currentTarget.style.setProperty("--my", y.toFixed(3));
    ry.set((x - 0.5) * 20);
    rx.set((0.5 - y) * 20);
  };
  const reset = () => {
    setHover(false);
    rx.set(0);
    ry.set(0);
  };

  return (
    // Placed onto the page as it scrolls into view (a CSS transition; cards already on screen
    // when the page loads are simply there).
    <div ref={place} className="relative aspect-[3/4] [perspective:900px]" style={{ transitionDelay: `${(index % 5) * 35}ms` }}>
      {!open && (
        <motion.button
          type="button"
          layoutId={armed ? `album-card-${person.slug}` : undefined}
          data-slug={person.slug}
          data-cursor="flip"
          onPointerDown={() => setArmed(true)}
          onPointerEnter={(e) => {
            setArmed(true);
            if (e.pointerType === "mouse") setHover(true);
          }}
          onPointerMove={onMove}
          onPointerLeave={reset}
          onFocus={() => {
            setArmed(true);
            setHover(true);
          }}
          onBlur={reset}
          onClick={() => onOpen(person)}
          whileTap={{ scale: 0.97 }}
          style={rich && !reduce ? { rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" } : undefined}
          className="group/card absolute inset-0 block rounded-[14px] text-left"
        ><span className="sr-only">{`Open ${person.name}'s card`} </span>
          <CardFront person={person} lifted={hover && rich && !reduce} sizes={ALBUM_CARD} />
        </motion.button>
      )}
    </div>
  );
});
