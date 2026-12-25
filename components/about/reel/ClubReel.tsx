"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { m as motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ANTON } from "@/components/achievements/report/shared";
import { anton } from "@/components/achievements/report/fonts";
import { Dialog } from "@/components/contact/interaction/Dialog";
import type { ReelFrame } from "@/lib/reel";
import { cn } from "@/lib/utils";

const MONO = "font-mono";
const GAP = 48; // film between two frames
const pad = (n: number) => String(n + 1).padStart(2, "0");

// ---- One film frame: the photo in sepia until the projector lights it, then in colour.

function FrameShot({ frame, index, lit, sizes, priority }: { frame: ReelFrame; index: number; lit: boolean; sizes: string; priority?: boolean }) {
  return (
    <span className="group/frame relative block h-full w-full overflow-hidden rounded-[3px] bg-[#0a0f0e]">
      {frame.photo ? (
        frame.crest ? (
          // The crest: whole, on dark film, in the projector's glow.
          <>
            <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(245,241,232,0.22),transparent_62%)]" />
            <Image src={frame.photo} alt="" fill sizes={sizes} priority={priority} className={cn("object-contain p-[14%] transition-[filter,transform] duration-700 group-hover/frame:scale-[1.03]", lit ? "reel-lit" : "reel-sepia")} />
          </>
        ) : (
          <Image src={frame.photo} alt="" fill sizes={sizes} priority={priority} loading={priority ? undefined : "lazy"} className={cn("object-cover transition-[filter,transform] duration-700 group-hover/frame:scale-[1.03]", lit ? "reel-lit" : "reel-sepia")} />
        )
      ) : null}
      {/* Old film: grain and a vignette, and a short flicker as the frame arrives in the beam. */}
      <span aria-hidden className="reel-grain pointer-events-none absolute inset-0" />
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_55%,rgba(0,0,0,0.55)_100%)]" />
      {lit && <span key={`f-${index}`} aria-hidden className="reel-flicker pointer-events-none absolute inset-0 bg-black" />}
      <span className={cn(MONO, "absolute right-2.5 top-2 text-[11px] font-semibold tracking-[0.14em] transition-colors", lit ? "text-ink/70" : "text-ink/50", "group-hover/frame:text-accent")}>FRAME {pad(index)}</span>
      <span className="sr-only">
        , {frame.year}: {frame.title}. Open the projection
      </span>
    </span>
  );
}

function FrameText({ frame, lit, big }: { frame: ReelFrame; lit: boolean; big: boolean }) {
  return (
    <>
      <span
        className={cn(ANTON, "block leading-none transition-colors duration-500", big ? "text-[96px]" : "text-[64px]", lit ? "text-accent" : "text-transparent")}
        style={lit ? undefined : { WebkitTextStroke: "1.5px rgb(var(--c-ink) / 0.4)" }}
      >
        {frame.year}
      </span>
      <span className="mt-2 block text-[22px] font-semibold leading-snug text-ink">{frame.title}</span>
      <span className="mt-1 line-clamp-3 block text-[16px] leading-relaxed text-ink/70">{frame.text}</span>
    </>
  );
}

/** The film edge as a progress bar, with a tick per year (click to jump). */
function Ticks({ frames, active, progress, onJump, className }: { frames: ReelFrame[]; active: number; progress: number; onJump: (i: number) => void; className?: string }) {
  const n = frames.length;
  return (
    <div className={cn("relative", className)}>
      <div className="relative h-[3px] rounded-full bg-hi/10">
        <span className="absolute inset-y-0 left-0 rounded-full bg-[#3fcfca]" style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }} />
      </div>
      <ol className="relative mt-1 h-7">
        {frames.map((f, i) => (
          // The end ticks sit inside the bar rather than half outside it.
          <li key={f.id} className={cn("absolute", i === 0 ? "translate-x-0" : i === n - 1 ? "-translate-x-full" : "-translate-x-1/2")} style={{ left: `${n > 1 ? (i / (n - 1)) * 100 : 0}%` }}>
            <button type="button" onClick={() => onJump(i)} aria-label={`Frame ${pad(i)}: ${f.year}, ${f.title}`} className={cn(MONO, "tap-44 flex min-h-[28px] items-center px-1 text-[11px] font-semibold tracking-[0.08em] transition-colors", i === active ? "text-accent" : "text-ink/50 hover:text-ink")}>
              {f.year}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ---- Desktop: pinned. Scrolling moves the film left, one frame per step, under a projector beam.

function PinnedReel({ frames, onOpen }: { frames: ReelFrame[]; onOpen: (i: number) => void }) {
  const outer = useRef<HTMLDivElement>(null);
  const n = frames.length;
  const [box, setBox] = useState({ w: 1280, fh: 420 });
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const fw = Math.round((box.fh * 4) / 3);
  const step = fw + GAP;

  useEffect(() => {
    const measure = () => setBox({ w: document.documentElement.clientWidth, fh: Math.max(240, Math.min(420, window.innerHeight - 400)) });
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  const pos = useTransform(scrollYProgress, (p) => p * (n - 1));
  // The centred frame sits in the beam, in the middle of the screen.
  const x = useTransform(pos, (v) => box.w / 2 - fw / 2 - GAP / 2 - v * step);
  useMotionValueEvent(pos, "change", (v) => {
    setActive(Math.max(0, Math.min(n - 1, Math.round(v))));
    setProgress(n > 1 ? v / (n - 1) : 1);
  });

  const scrollToFrame = useCallback(
    (i: number, smooth = true) => {
      const el = outer.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const travel = el.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + (n > 1 ? (i / (n - 1)) * travel : 0), behavior: smooth ? "smooth" : "auto" });
    },
    [n],
  );

  // Gentle snap: when scrolling stops inside the reel, settle on the nearest frame.
  useEffect(() => {
    let t = 0;
    const onScroll = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        const el = outer.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top > 0 || r.bottom < window.innerHeight) return; // not pinned
        const travel = el.offsetHeight - window.innerHeight;
        const p = -r.top / travel;
        const nearest = Math.round(p * (n - 1));
        const target = n > 1 ? (nearest / (n - 1)) * travel : 0;
        if (Math.abs(target + r.top) > 6) scrollToFrame(nearest);
      }, 160);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(t);
    };
  }, [n, scrollToFrame]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      scrollToFrame(Math.max(0, Math.min(n - 1, active + (e.key === "ArrowRight" ? 1 : -1))));
    } else if (e.key === "Enter") {
      e.preventDefault();
      onOpen(active);
    }
  };

  const beamW = Math.max(0, box.w / 2 - fw / 2);

  return (
    <div ref={outer} className="relative" style={{ height: `${100 + Math.max(0, n - 1) * 55}vh` }}>
      {/* The cinema stays dark in both themes. */}
      <div
        data-theme="dark"
        tabIndex={0}
        role="region"
        aria-roledescription="film reel"
        aria-label={`The club reel, frame ${active + 1} of ${n}: ${frames[active]?.year}. Use the arrow keys to move, Enter to open.`}
        onKeyDown={onKey}
        className="sticky top-0 h-screen overflow-hidden bg-deep pt-[92px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
      >
        {/* Projector beam from the left, landing on the centred frame; dust in the light. */}
        <div aria-hidden className="pointer-events-none absolute left-0 top-[92px]" style={{ width: beamW, height: box.fh + 56 }}>
          <span className="reel-beam absolute inset-0" />
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="reel-dust" style={{ left: `${(i * 37) % 100}%`, top: `${30 + ((i * 53) % 40)}%`, animationDelay: `${-i * 0.9}s` } as CSSProperties} />
          ))}
        </div>

        <motion.ol style={{ x }} className="relative flex w-max items-start">
          {frames.map((f, i) => {
            const lit = i === active;
            return (
              <li key={f.id} className="shrink-0" style={{ width: step }}>
                {/* The film: sprocket holes and edge markings above and below the frame. */}
                <div className="reel-film reel-film-h px-6" style={{ height: box.fh + 56 }}>
                  <span aria-hidden className={cn(MONO, "absolute left-6 top-[20px] text-[8px] font-semibold tracking-[0.22em] text-ink/35")}>
                    NSU SC · {f.year} · {pad(i)}
                  </span>
                  <button type="button" onClick={() => onOpen(i)} className="relative mt-[28px] block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" style={{ width: fw, height: box.fh }} data-cursor="view">
                    <FrameShot frame={f} index={i} lit={lit} sizes="560px" priority={i === 0} />
                  </button>
                </div>
                <div className="px-6 pt-6" style={{ width: fw + GAP }}>
                  <FrameText frame={f} lit={lit} big />
                </div>
              </li>
            );
          })}
        </motion.ol>

        <div className="absolute inset-x-0 bottom-6 mx-auto w-full max-w-[1280px] px-[clamp(16px,4vw,32px)]">
          <Ticks frames={frames} active={active} progress={progress} onJump={scrollToFrame} />
        </div>
      </div>
    </div>
  );
}

// ---- Phones, tablets and reduced motion: the film runs down the page.

function VerticalReel({ frames, onOpen, still }: { frames: ReelFrame[]; onOpen: (i: number) => void; still: boolean }) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  // A frame turns to colour as it crosses the middle of the screen.
  useEffect(() => {
    if (still) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(Number((hit.target as HTMLElement).dataset.index));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [still]);

  const jump = (i: number) => items.current[i]?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });

  return (
    <div>
      <div className="sticky top-[4.75rem] z-20 bg-page/92 px-[clamp(16px,4vw,32px)] pt-3 backdrop-blur-md md:top-[5.25rem]">
        <Ticks frames={frames} active={active} progress={frames.length > 1 ? active / (frames.length - 1) : 1} onJump={jump} />
      </div>
      <ol className="mx-auto mt-4 max-w-[640px] space-y-10 px-[clamp(16px,4vw,32px)]">
        {frames.map((f, i) => {
          const lit = still || i === active;
          return (
            <li
              key={f.id}
              data-index={i}
              ref={(el) => {
                items.current[i] = el;
              }}
            >
              <div data-theme="dark" className="reel-film reel-film-v rounded-[6px] px-[30px] py-3">
                <span aria-hidden className={cn(MONO, "mb-1.5 block text-[8px] font-semibold tracking-[0.22em] text-ink/35")}>
                  NSU SC · {f.year} · {pad(i)}
                </span>
                <button type="button" onClick={() => onOpen(i)} className="relative block aspect-[4/3] w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                  <FrameShot frame={f} index={i} lit={lit} sizes="(min-width: 640px) 530px, calc(92vw - 60px)" priority={i === 0} />
                </button>
              </div>
              <div className="mt-4">
                <FrameText frame={f} lit={lit} big={false} />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ---- The projection: the frame large, in colour, with its full story.

function Projection({ frames, index, onIndex, onClose }: { frames: ReelFrame[]; index: number | null; onIndex: (i: number) => void; onClose: () => void }) {
  const f = index !== null ? frames[index] : null;
  const go = (d: number) => index !== null && onIndex(Math.max(0, Math.min(frames.length - 1, index + d)));
  return (
    <Dialog
      open={Boolean(f)}
      onClose={onClose}
      labelledBy="reel-projection-title"
      variant="slideover"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        else if (e.key === "ArrowLeft") go(-1);
      }}
    >
      {f && index !== null && (
        <div data-theme="dark" className={cn("-m-6 min-h-[calc(100%+3rem)] bg-deep p-6", anton.variable)}>
          {f.photo && (
            <span className="relative block aspect-[4/3] overflow-hidden rounded-[4px] bg-[#0a0f0e]">
              <Image src={f.photo} alt="" fill sizes="(min-width: 640px) 520px, 100vw" className={f.crest ? "object-contain p-[14%]" : "object-cover"} />
            </span>
          )}
          <p className={cn(MONO, "mt-4 text-[11px] font-semibold tracking-[0.14em] text-ink/50")}>FRAME {pad(index)}</p>
          <p className={cn(ANTON, "mt-1 text-[64px] leading-none text-accent")}>{f.year}</p>
          <h3 id="reel-projection-title" className="mt-2 pr-14 text-[24px] font-semibold text-ink">
            {f.title}
          </h3>
          <div className="mt-4 space-y-3 text-[16px] leading-relaxed text-ink/80">
            {f.story.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {f.href && (
            <Link href={f.href} className="group mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-accent underline-offset-4 hover:underline">
              Related: {f.linkLabel}
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          )}
          <div className="mt-6 flex items-center justify-between border-t border-hi/10 pt-4">
            <button type="button" disabled={index === 0} onClick={() => go(-1)} className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-semibold text-ink/80 hover:text-accent disabled:opacity-30">
              <ArrowLeft aria-hidden className="h-4 w-4" />
              Previous frame
            </button>
            <button type="button" disabled={index === frames.length - 1} onClick={() => go(1)} className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-semibold text-ink/80 hover:text-accent disabled:opacity-30">
              Next frame
              <ArrowRight aria-hidden className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </Dialog>
  );
}

/**
 * "The club reel": the club's history as a strip of old film through a projector. Desktop: the
 * section pins and the film moves left as you scroll, the centred frame lit by the beam (sepia
 * to colour, a flicker as it arrives). Phones, tablets and reduced motion: the film runs down
 * the page. Click a frame for the projection.
 */
export function ClubReel({ frames }: { frames: ReelFrame[] }) {
  const reduce = Boolean(useReducedMotion());
  const [open, setOpen] = useState<number | null>(null);
  if (frames.length === 0) return null;
  return (
    // anton.variable: the reel brings its own display face (Anton) wherever it's placed.
    <section aria-labelledby="seasons-heading" className={cn("pt-24", anton.variable)}>
      <div className="mx-auto max-w-[1280px] px-[clamp(16px,4vw,32px)]">
        <h2 id="seasons-heading" className={cn(ANTON, "text-[44px] leading-none text-ink md:text-[56px]")}>
          The club reel
        </h2>
        <p className="mt-3 max-w-2xl text-[16px] text-ink/60">From 1995 to today, one frame at a time.</p>
      </div>
      <div className="mt-10">
        {!reduce && (
          <div className="hidden lg:block">
            <PinnedReel frames={frames} onOpen={setOpen} />
          </div>
        )}
        <div className={reduce ? "" : "lg:hidden"}>
          <VerticalReel frames={frames} onOpen={setOpen} still={reduce} />
        </div>
      </div>
      <Projection frames={frames} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </section>
  );
}
