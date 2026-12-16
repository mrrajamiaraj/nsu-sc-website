"use client";

import Link from "@/components/ui/WarmLink";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { m as motion, useInView, useSpring, type Variants } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { useMedia } from "@/components/contact/interaction/hooks";
import { cn } from "@/lib/utils";

export { PrintedPhoto, Scribble, stamp } from "@/components/blog/gazette/print";

// The Gazette's print kit: the paper sheet (lands, tilts, turns like a page), ink rules that
// draw themselves, story links that turn the page, and the highlighter for search matches.
// Paper #f5f1e8, ink #0b2524, one spot colour #006663 (the club's deep teal).

export const EASE = [0.25, 0.7, 0.25, 1] as const;
export const MONO = "gz-mono";
export const SPOT = "text-[#006663]";
export const INK = "text-[#0b2524]";
const TURN_KEY = "gazette-turn";

// ---- Page turn

const TurnCtx = createContext<(href: string) => void>(() => {});

/** A link to a story or sheet that turns the page (sheet slides off left) before navigating. */
export function TurnLink({ href, children, className, story, edition, ...rest }: { href: string; children: ReactNode; className?: string; story?: boolean; edition?: "older" | "newer"; tabIndex?: number; "aria-hidden"?: boolean; "aria-label"?: string }) {
  const turn = useContext(TurnCtx);
  const onClick = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    turn(href);
  };
  return (
    <Link href={href} onClick={onClick} data-cursor="read" data-story={story ? "" : undefined} data-edition={edition} className={className} {...rest}>
      {children}
    </Link>
  );
}

// ---- The sheet

/**
 * One sheet of newsprint on the dark site. Lands by sliding up and settling (−2° → −0.3°), or
 * slides in from the right when the reader turned to it; tilts up to 1° toward the cursor;
 * slides off to the left when a story link turns the page. Flat and still below 1024px.
 */
export function Sheet({ children, className, rotate = -0.3, onView = false, id, ...aria }: { children: ReactNode; className?: string; rotate?: number; onView?: boolean; id?: string; "aria-label"?: string; "aria-labelledby"?: string }) {
  const reduce = Boolean(useReducedMotion());
  // Phones and tablets: the sheet lies flat (no rotation or tilt).
  const phone = useMedia("(max-width: 1023px)");
  const fine = useMedia("(hover: hover) and (pointer: fine)");
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.05 });
  // Arrived by turning the page? (Set by the sheet the reader left.)
  const [enter] = useState<"rise" | "turn">(() => {
    try {
      return typeof window !== "undefined" && window.sessionStorage.getItem(TURN_KEY) ? "turn" : "rise";
    } catch {
      return "rise";
    }
  });
  useEffect(() => {
    try {
      window.sessionStorage.removeItem(TURN_KEY);
    } catch {
      /* storage blocked */
    }
  }, []);
  const [leaving, setLeaving] = useState(false);
  const tiltX = useSpring(0, { stiffness: 120, damping: 20 });
  const tiltY = useSpring(0, { stiffness: 120, damping: 20 });
  const resting = phone ? 0 : rotate;
  const tilt = fine && !phone && !reduce;
  // The usual arrival is a CSS animation (.gz-land) on a sheet that is already visible in the
  // HTML. Left to framer, the headline stayed hidden until its code had loaded (5s on a phone).
  const landing = enter === "rise" && !onView;

  const turn = useCallback(
    (href: string) => {
      if (reduce) {
        router.push(href);
        return;
      }
      try {
        window.sessionStorage.setItem(TURN_KEY, "1");
      } catch {
        /* storage blocked */
      }
      setLeaving(true);
      window.setTimeout(() => router.push(href), 460);
    },
    [reduce, router],
  );

  const variants: Variants = {
    hidden: reduce ? { opacity: 0, rotate: resting } : enter === "turn" ? { x: "38%", rotateY: -14, rotate: resting, opacity: 0 } : { y: 110, rotate: phone ? 0 : -2, opacity: 0 },
    shown: {
      x: 0,
      y: 0,
      rotateY: 0,
      rotate: resting,
      opacity: 1,
      transition: reduce
        ? { duration: 0.15 }
        : enter === "turn"
          ? { duration: 0.5, ease: EASE }
          : { y: { type: "spring", stiffness: 110, damping: 15 }, rotate: { type: "spring", stiffness: 90, damping: 14 }, opacity: { duration: 0.2 } },
    },
    leaving: reduce ? { opacity: 0, transition: { duration: 0.15 } } : { x: "-42%", rotateY: 16, rotate: resting - 1.5, opacity: 0, transition: { duration: 0.46, ease: [0.55, 0, 0.75, 0.25] } },
  };

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!tilt) return;
    const box = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - box.left) / box.width - 0.5) * 2);
    tiltX.set(-((e.clientY - box.top) / box.height - 0.5) * 2);
  };

  return (
    <TurnCtx.Provider value={turn}>
      <div ref={ref} id={id} className={cn("mx-auto max-w-[1320px] px-2 sm:px-6", landing && "gz-land")} style={{ perspective: 1600 }} onPointerMove={onMove} onPointerLeave={() => (tiltX.set(0), tiltY.set(0))}>
        <motion.div style={{ rotateX: tiltX, rotateY: tiltY }}>
          <motion.div
            initial={landing ? false : "hidden"}
            animate={leaving ? "leaving" : !onView || seen ? "shown" : "hidden"}
            variants={variants}
            className={cn("gz-paper px-5 py-6 md:px-10 md:py-10 xl:px-14 xl:py-12", INK, landing && !leaving && "max-lg:!transform-none", className)}
            {...aria}
            suppressHydrationWarning
          >
            {children}
          </motion.div>
        </motion.div>
      </div>
    </TurnCtx.Provider>
  );
}

// ---- Rules that draw themselves as they come into view

function useDrawn() {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -6% 0px" });
  const reduce = Boolean(useReducedMotion());
  return { ref, on: inView || reduce, reduce };
}

/** A horizontal ink rule, drawn left to right. */
export function HRule({ weight = 1, delay = 0, className }: { weight?: number; delay?: number; className?: string }) {
  const { ref, on, reduce } = useDrawn();
  return (
    <motion.span
      ref={ref}
      aria-hidden
      className={cn("block origin-left bg-current", className)}
      style={{ height: weight }}
      initial={{ scaleX: reduce ? 1 : 0 }}
      animate={on ? { scaleX: 1 } : undefined}
      transition={{ duration: 0.8, delay, ease: EASE }}
    />
  );
}

/** Two 1px rules, as under the masthead. */
export function DoubleRule({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <span aria-hidden className={cn("block", className)}>
      <HRule delay={delay} />
      <HRule delay={delay + 0.08} className="mt-[3px]" />
    </span>
  );
}

/** Thick over thin, as above a section title (flip for below). */
export function ThickThin({ className, flip = false, delay = 0 }: { className?: string; flip?: boolean; delay?: number }) {
  return (
    <span aria-hidden className={cn("block", className)}>
      {flip ? (
        <>
          <HRule delay={delay} />
          <HRule weight={3} delay={delay + 0.08} className="mt-[2px]" />
        </>
      ) : (
        <>
          <HRule weight={3} delay={delay} />
          <HRule delay={delay + 0.08} className="mt-[2px]" />
        </>
      )}
    </span>
  );
}

/** A 1px column rule on the left edge of its (relative) parent, drawn top to bottom. */
export function VRule({ className, delay = 0 }: { className?: string; delay?: number }) {
  const { ref, on, reduce } = useDrawn();
  return (
    <motion.span
      ref={ref}
      aria-hidden
      className={cn("absolute inset-y-0 left-0 w-px origin-top bg-[#0b2524]/30", className)}
      initial={{ scaleY: reduce ? 1 : 0 }}
      animate={on ? { scaleY: 1 } : undefined}
      transition={{ duration: 1, delay, ease: EASE }}
    />
  );
}

/** Mono section label between rules: "Inside today", "Scoreboard". */
export function Label({ children, id, as: Tag = "h2", className }: { children: ReactNode; id?: string; as?: "h2" | "h3" | "p"; className?: string }) {
  return (
    <Tag id={id} className={cn(MONO, "text-[12px]", className)}>
      {children}
    </Tag>
  );
}

/** Kicker in the spot colour: "Results · Chess & Carrom". */
export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn(MONO, SPOT, "text-[11px]", className)}>{children}</p>;
}

/** Search matches, marked like a highlighter stroke behind the words. */
export function Mark({ text, q }: { text: string; q: string }) {
  const needle = q.trim();
  if (!needle) return <>{text}</>;
  const parts = text.split(new RegExp(`(${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === needle.toLowerCase() ? (
          <mark key={i} className="gz-hl">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}
