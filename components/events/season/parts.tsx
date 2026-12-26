"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowLeft, ArrowRight, Download, Minus, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { copyText } from "@/lib/clipboard";
import { monoFont } from "@/lib/mono-font";
import { giveFocusBack, openedBy, useBackCloses, useLockPage } from "@/lib/popup";

import { ANTON } from "@/components/achievements/report/shared";
export { ANTON };
/** JetBrains Mono (lib/mono-font.ts, set on the season page wrapper) for labels. */
export const MONO = "[font-family:var(--font-type),GazetteMono,ui-monospace,monospace]";
export const LABEL = cn(MONO, "text-[11px] font-bold uppercase tracking-[0.18em] text-ink/55");
export const BTN = "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] px-5 text-[14px] font-semibold transition active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-deep disabled:cursor-not-allowed disabled:opacity-40";
export const BTN_GHOST = cn(BTN, "border border-hi/20 text-ink hover:border-hi/45 hover:bg-hi/[0.05]");
export const BTN_PRIMARY = cn(BTN, "bg-[#3fcfca] text-[#002e2c] hover:bg-[#6fe0dc]");
/** Hairline: 1px chalk at 10%. */
export const RULE = "border-hi/10";
/** The page's content measure. */
export const WRAP = "mx-auto w-full max-w-[1180px] px-4 sm:px-6 lg:px-8";

/** Medal colours: only ever for 1st, 2nd and 3rd. */
export const MEDAL = { 1: "#F5C451", 2: "#E2E8F0", 3: "#E0A36A" } as const;

/**
 * The pending stamp: "TBA" (or another word) inked on at an angle. One component everywhere a
 * value isn't on record yet. Amber for the demo-photo mark.
 */
export function Stamp({ children = "TBA", tone = "accent", className }: { children?: ReactNode; tone?: "accent" | "amber"; className?: string }) {
  return (
    <span
      className={cn(
        MONO,
        "inline-block -rotate-3 select-none whitespace-nowrap rounded-[3px] border border-dashed px-2 py-0.5 text-[11px] font-bold uppercase leading-[1.4] tracking-[0.22em]",
        tone === "amber" ? "border-[#F5C451]/70 text-[#F5C451]/90" : "border-accent/70 text-accent/70",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** "D · PRIZE PURSE ——— P. 04", then a two-line Anton title: solid, then accent outline. */
export function SectionHead({ id, letter, kicker, title, page, aside }: { id: string; letter: string; kicker: string; title: [string, string]; page: number; aside?: ReactNode }) {
  return (
    <div>
      <p className={cn(MONO, "flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-accent")}>
        <span className="shrink-0">
          {letter} · {kicker}
        </span>
        <span aria-hidden className="h-px flex-1 bg-accent/30" />
        <span className="shrink-0">P. {String(page).padStart(2, "0")}</span>
      </p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <h2 id={`${id}-heading`} className={cn(ANTON, "text-[36px] !leading-[0.95] text-ink md:text-[44px]")}>
          <span className="block">{title[0]}</span>
          <span className="block text-transparent [-webkit-text-stroke:1px_rgb(var(--c-accent))]">{title[1]}</span>
        </h2>
        {aside}
      </div>
    </div>
  );
}

/** A lettered page section: 120px apart on desktop, 80px on phones; 32px from head to content. */
export function Section({ id, letter, kicker, title, page, children, className, aside }: { id: string; letter: string; kicker: string; title: [string, string]; page: number; children: ReactNode; className?: string; aside?: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} data-section={id} className={cn("scroll-mt-40 pt-20 md:pt-[120px]", className)}>
      <SectionHead id={id} letter={letter} kicker={kicker} title={title} page={page} aside={aside} />
      <div className="mt-8">{children}</div>
    </section>
  );
}

/** Copy a text (a result line, a link) with a "Copied ✓" morph. */
export function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(async (text: string) => {
    try {
      if (!(await copyText(text))) throw new Error("copy failed");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  }, []);
  return { copied, copy };
}

// ---- Full-screen photos: swipe, arrows, pinch or +/- zoom, download, credit, "1 / 24".

export function Lightbox({ photos, index, captions, name, onIndex, onClose }: { photos: string[]; index: number; captions: Record<string, string>; name: string; onIndex: (i: number) => void; onClose: () => void }) {
  const reduce = Boolean(useReducedMotion());
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipe = useRef<number | null>(null);
  const pinch = useRef<{ d: number; z: number } | null>(null);
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const [zoom, setZoom] = useState(1);
  const src = photos[index];
  const go = useCallback(
    (by: number) => {
      setZoom(1);
      onIndex((index + by + photos.length) % photos.length);
    },
    [index, photos.length, onIndex],
  );
  useLockPage(true);
  useBackCloses(true, onClose);
  useEffect(() => {
    const from = openedBy();
    closeRef.current?.focus();
    return () => giveFocusBack(from);
  }, []);
  const onKey = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(3, z + 0.5));
    else if (e.key === "-") setZoom((z) => Math.max(1, z - 0.5));
    else if (e.key === "Tab") {
      e.preventDefault();
      closeRef.current?.focus();
    }
  };
  const down = (e: ReactPointerEvent) => {
    if (e.pointerType !== "touch") return;
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.current.size === 2) {
      const [a, b] = Array.from(touches.current.values());
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom };
      swipe.current = null;
    } else swipe.current = e.clientX;
  };
  const move = (e: ReactPointerEvent) => {
    if (!touches.current.has(e.pointerId)) return;
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && touches.current.size === 2) {
      const [a, b] = Array.from(touches.current.values());
      setZoom(Math.min(3, Math.max(1, (pinch.current.z * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.d)));
    }
  };
  const up = (e: ReactPointerEvent) => {
    touches.current.delete(e.pointerId);
    if (touches.current.size < 2) pinch.current = null;
    if (swipe.current === null || zoom > 1) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${name}: photos`} onKeyDown={onKey} className={`${monoFont.variable} contact-page fixed inset-0 z-[170] flex flex-col bg-[#050f0e]/95 text-ink [font-family:var(--font-home),system-ui,sans-serif]`}>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className={cn(MONO, "text-[13px] tabular-nums text-ink/75")}>
          {index + 1} / {photos.length}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} disabled={zoom <= 1} aria-label="Zoom out" className="flex h-10 w-10 items-center justify-center rounded-full border border-hi/20 hover:bg-hi/10 disabled:opacity-30">
            <Minus aria-hidden className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setZoom((z) => Math.min(3, z + 0.5))} disabled={zoom >= 3} aria-label="Zoom in" className="flex h-10 w-10 items-center justify-center rounded-full border border-hi/20 hover:bg-hi/10 disabled:opacity-30">
            <Plus aria-hidden className="h-4 w-4" />
          </button>
          <a href={src} download target="_blank" rel="noopener noreferrer" aria-label="Download photo" className="flex h-10 w-10 items-center justify-center rounded-full border border-hi/20 hover:bg-hi/10">
            <Download aria-hidden className="h-4 w-4" />
          </a>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close photos" className="flex h-10 w-10 items-center justify-center rounded-full bg-hi/10 hover:bg-hi/20">
            <X aria-hidden className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="relative min-h-0 flex-1 touch-none overflow-hidden" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={src} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1, scale: zoom }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0.1 : 0.2 }}>
            <Image src={src} alt={captions[src] ?? `${name}, photo ${index + 1}`} fill sizes="100vw" className="object-contain" />
          </motion.div>
        </AnimatePresence>
        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 hover:bg-black/60">
              <ArrowLeft aria-hidden className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 hover:bg-black/60">
              <ArrowRight aria-hidden className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
      <p className="px-4 py-3 text-center text-[14px] text-ink/75">
        {captions[src] && <span>{captions[src]} · </span>}
        <span className={cn(MONO, "text-[11px] uppercase tracking-[0.14em] text-ink/55")}>Photo: NSU Games &amp; Sports Club</span>
      </p>
    </div>,
    document.body,
  );
}
