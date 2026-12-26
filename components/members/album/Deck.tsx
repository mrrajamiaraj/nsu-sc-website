"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLive } from "@/lib/use-live";
import { AnimatePresence, m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CardFront, DISPLAY } from "@/components/members/album/Card";
import type { PanelPerson } from "@/lib/members-sheet";
import { useMedia } from "@/components/contact/interaction/hooks";
import { cn } from "@/lib/utils";

const CYCLE = 2800; // ms between shuffles
const PAUSE_AFTER_ARROW = 6000;
const MAX_BEHIND = 5;
// Angles for the cards behind the front one, spread evenly from −10° to 10°.
const fanAngles = (n: number) => (n <= 1 ? [0] : Array.from({ length: n }, (_, i) => -10 + (20 * i) / (n - 1)));

/** "General Secretary & Acting Treasurer", or the tier for members without a title. */
export const designation = (p: PanelPerson) =>
  p.tier === "advisor" ? "Faculty Advisor" : (p.role ?? (p.page === "sub-executive" ? "Sub-Executive" : p.page === "general" ? "General Member" : "Executive"));

// Everyone once: the cards already on screen stay as they are (swapping them would load a second
// set of photos), and the ones still to come are in a new random order each visit.
function shuffled(order: PanelPerson[], onScreen: number) {
  const rest = order.slice(onScreen);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [...order.slice(0, onScreen), ...rest];
}

/**
 * The hero deck: a front card over a fan of up to five, shuffling every 2.8s. The front card tucks
 * away to the left and the next one rises; every eighth shuffle the fan riffles. Hover
 * pauses it, the arrows step through by hand (and pause it for 6s), a click on the front
 * card opens that member. Phones and reduced motion: the card changes only on the arrows.
 */
export function Deck({ people, onOpen, className }: { people: PanelPerson[]; onOpen: (person: PanelPerson) => void; className?: string }) {
  const reduce = Boolean(useReducedMotion());
  // Phones: a tighter fan, so no card reaches past the cover's edge.
  const fanX = useMedia("(min-width: 640px)") ? 5 : 1.5;
  const phone = useMedia("(max-width: 767px)");
  // The server and the first paint use album order (president first); the cards still to come are
  // shuffled after mount, so hydration matches.
  const initial = useMemo(() => {
    const president = people.find((p) => p.captain);
    return president ? [president, ...people.filter((p) => p !== president)] : people;
  }, [people]);
  const [order, setOrder] = useState(initial);
  const [pos, setPos] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [hover, setHover] = useState(false);
  const [riffle, setRiffle] = useState(false);
  const pausedUntil = useRef(0);
  const cycles = useRef(0);
  // The deck stays still until the page is idle, and only shuffles while it's on screen.
  const [box, live] = useLive<HTMLDivElement>();
  const dealt = useRef(false);
  // Phones: the cards only move on a tap, so nothing more is loaded until the first touch.
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    const on = () => setTouched(true);
    window.addEventListener("pointerdown", on, { once: true, passive: true });
    return () => window.removeEventListener("pointerdown", on);
  }, []);

  useEffect(() => {
    if (!live || dealt.current) return;
    dealt.current = true;
    setOrder((o) => shuffled(o, 1 + MAX_BEHIND));
  }, [live]);

  const step = (d: 1 | -1) => {
    setDir(d);
    setPos((p) => (p + d + order.length) % order.length);
  };

  // The shuffle loop (not on phones, where it kept the processor busy).
  useEffect(() => {
    if (!live || reduce || phone || hover || order.length < 2) return;
    const t = window.setInterval(() => {
      if (document.hidden || Date.now() < pausedUntil.current) return;
      cycles.current += 1;
      step(1);
      if (cycles.current % 8 === 0) {
        window.setTimeout(() => setRiffle(true), 500);
        window.setTimeout(() => setRiffle(false), 1100);
      }
    }, CYCLE);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- step only reads state setters
  }, [live, reduce, phone, hover, order.length]);

  if (order.length === 0) return null;
  const front = order[pos];
  const shown = Math.min(1 + MAX_BEHIND, order.length);
  const fan = fanAngles(shown - 1);
  const visible = Array.from({ length: shown }, (_, k) => ({ person: order[(pos + k) % order.length], slot: k }));
  const spread = riffle ? 2 : hover ? 1.3 : 1;
  const manual = (d: 1 | -1) => {
    pausedUntil.current = Date.now() + PAUSE_AFTER_ARROW;
    step(d);
  };

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div
        ref={box}
        className="relative [height:calc(var(--deck-w)*4/3*1.12+56px)] w-[calc(var(--deck-w)+60px)] sm:w-[calc(var(--deck-w)+150px)]"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => setHover(false)}
      >
        {/* The key: the server draws the phone's tight fan, and a wide screen starts again with its own.
            Without it the cards stay bunched up until the first shuffle. */}
        <AnimatePresence key={fanX} initial={false} custom={dir}>
          {visible
            .slice()
            .reverse()
            .map(({ person, slot }) => {
              const isFront = slot === 0;
              const rot = isFront ? 0 : fan[slot - 1];
              return (
                <motion.div
                  key={person.id}
                  custom={dir}
                  className="absolute left-1/2 top-1/2 aspect-[3/4] w-[var(--deck-w)]"
                  style={{ marginLeft: "calc(var(--deck-w) / -2)", marginTop: "calc(var(--deck-w) * -2 / 3)", zIndex: shown - slot }}
                  initial={reduce ? false : dir === 1 ? { opacity: 0, x: rot * fanX, rotate: rot, y: 6, scale: 0.96 } : { opacity: 0, x: -60, rotate: -12, scale: 1.12 }}
                  animate={{
                    opacity: 1,
                    x: isFront ? 0 : rot * fanX * spread,
                    y: isFront ? (reduce ? 0 : [-16, 0]) : 6,
                    rotate: isFront ? 0 : rot * spread,
                    scale: isFront ? 1.12 : 1,
                  }}
                  variants={{ gone: (d: 1 | -1) => (d === 1 ? { opacity: 0, x: -60, rotate: -12, scale: 1, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } } : { opacity: 0, transition: { duration: 0.25 } }) }}
                  exit="gone"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 24 }}
                >
                  {isFront ? (
                    <button type="button" data-cursor="flip" onClick={() => onOpen(person)} className="group/card absolute inset-0 block rounded-[14px] text-left"><span className="sr-only">{`Open ${person.name}'s card`} </span>
                      {/* The first front card (the president) is the page's main image. */}
                      <CardFront person={person} sizes="384px" priority={pos === 0 && !dealt.current} />
                    </button>
                  ) : (
                    <span aria-hidden className="pointer-events-none absolute inset-0 block">
                      {/* Only the edges show, so small photos; the next card's sharp one is loaded
                          in time for it to come to the front. */}
                      <CardFront person={person} sizes={slot === 1 && (phone ? touched : live) ? "384px" : "160px"} />
                    </span>
                  )}
                  {/* Cards behind the front one sit at 70% brightness: a dark layer (opacity animates
                      on the compositor) instead of an animated filter, which repaints every frame. */}
                  <motion.span aria-hidden className="pointer-events-none absolute inset-0 rounded-[14px] bg-black" initial={false} animate={{ opacity: isFront ? 0 : 0.3 }} transition={{ duration: 0.3 }} />
                </motion.div>
              );
            })}
        </AnimatePresence>
      </div>

      {/* Caption: who's on the front card. */}
      <div aria-live="polite" className="relative mt-3 flex h-[72px] w-full max-w-[22rem] items-start justify-center overflow-hidden text-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={front.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14 }}
            transition={{ duration: 0.22 }}
          >
            <p className={cn(DISPLAY, "line-clamp-1 text-[32px] font-extrabold uppercase leading-none text-ink")}>{front.name}</p>
            <p className="mt-1.5 line-clamp-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-accent">{designation(front)}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <button type="button" onClick={() => manual(-1)} aria-label="Previous card" className="flex h-11 w-11 items-center justify-center rounded-full border border-hi/20 text-ink transition hover:-translate-y-0.5 hover:border-accent hover:text-accent">
          <ArrowLeft aria-hidden className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => manual(1)} aria-label="Next card" className="flex h-11 w-11 items-center justify-center rounded-full border border-hi/20 text-ink transition hover:-translate-y-0.5 hover:border-accent hover:text-accent">
          <ArrowRight aria-hidden className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
