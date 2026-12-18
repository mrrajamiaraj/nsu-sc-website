"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { m as motion, useScroll, useSpring, useMotionValue } from "framer-motion";
import { useRichPointer } from "@/components/contact/interaction/hooks";
import { useReveal } from "@/lib/use-reveal";
import { SportIcon } from "@/components/home/SportIcon";
import { cn } from "@/lib/utils";

type CursorMode = "default" | "link" | "text" | "view" | "drag" | "flip" | "read" | "native" | "tip";

const INTERACTIVE = "a, button, select, summary, label, [role='button'], [role='tab'], [role='option'], [role='switch']";
const TEXT_FIELD = "textarea, input:not([type='checkbox']):not([type='radio']):not([type='range']):not([type='button']):not([type='submit'])";

function modeFor(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return "default";
  const tagged = target.closest<HTMLElement>("[data-cursor]");
  if (tagged?.dataset.cursor === "native") return "native";
  // "tip": a small ring at the pointer and no dot, for small targets the big ring would cover (faces).
  if (tagged?.dataset.cursor === "tip") return "tip";
  if (tagged?.dataset.cursor === "view" || tagged?.dataset.cursor === "drag" || tagged?.dataset.cursor === "flip" || tagged?.dataset.cursor === "read") return tagged.dataset.cursor;
  if (target.closest(TEXT_FIELD)) return "text";
  if (target.closest(INTERACTIVE)) return "link";
  return "default";
}

// Desktop cursor: a 10px teal dot plus a 36px ring that follows with lag (lerp 0.18). The
// ring grows over links and buttons, reads VIEW over photos, DRAG over the map, FLIP over album cards, READ over
// Gazette stories, and
// turns into a thin I-beam over text fields. Off on touch screens and with reduced motion.
export function CustomCursor({ ring: ringMode = "all" }: { ring?: "all" | "photos" }) {
  const on = useRichPointer();
  const [mode, setMode] = useState<CursorMode>("default");
  // Over an event tagged with data-cursor-sport, the ring shows that sport's icon.
  const [sport, setSport] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!on) return;
    document.documentElement.classList.add("custom-cursor");
    const target = { x: -100, y: -100 };
    const lag = { x: -100, y: -100 };
    let raf = 0;
    // Runs only until the ring has caught up with the pointer: a loop that never ends makes the
    // browser redraw the page all the time.
    const loop = () => {
      lag.x += (target.x - lag.x) * 0.18;
      lag.y += (target.y - lag.y) * 0.18;
      const there = Math.abs(target.x - lag.x) < 0.1 && Math.abs(target.y - lag.y) < 0.1;
      if (there) Object.assign(lag, target);
      if (ring.current) ring.current.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0)`;
      raf = there ? 0 : requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
      if (dot.current) dot.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      const next = modeFor(e.target);
      setVisible(next !== "native");
      setMode(next);
      setSport(e.target instanceof Element ? (e.target.closest<HTMLElement>("[data-cursor-sport]")?.dataset.cursorSport ?? null) : null);
    };
    const onLeave = () => setVisible(false);
    window.addEventListener("pointermove", onMove, { passive: true });
    // Scrolling moves the page under a still pointer without a pointermove, only a pointerover.
    window.addEventListener("pointerover", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      document.documentElement.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [on]);

  if (!on || typeof document === "undefined") return null;
  const label = mode === "view" ? "View" : mode === "drag" ? "Drag" : mode === "flip" ? "Flip" : mode === "read" ? "Read" : null;
  const ringScale = mode === "tip" ? 16 / 56 : ringMode === "photos" ? (mode === "view" ? 1 : 0) : mode === "link" || label || sport ? 1 : mode === "text" ? 0 : 36 / 56;

  return createPortal(
    <div aria-hidden className={cn("pointer-events-none fixed inset-0 z-[200] transition-opacity duration-150", visible ? "opacity-100" : "opacity-0")}>
      <div ref={ring} className="absolute left-0 top-0">
        <div
          className={cn(
            "-ml-7 -mt-7 flex h-14 w-14 items-center justify-center rounded-full border border-ink/30 transition-[transform,background-color] duration-200 ease-out",
            (label || sport) && "bg-page/70",
          )}
          style={{ transform: `scale(${ringScale})` }}
        >
          {label && !sport && <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink">{label}</span>}
          {sport && <SportIcon sport={sport} strokeWidth={1.75} className="h-6 w-6 text-accent" />}
        </div>
      </div>
      <div ref={dot} className="absolute left-0 top-0">
        {mode === "text" ? (
          <div className="-ml-px -mt-[11px] h-[22px] w-[2px] rounded-full bg-[#3fcfca]" />
        ) : (
          <div
            className={cn("-ml-[5px] -mt-[5px] h-[10px] w-[10px] rounded-full bg-[#3fcfca] transition-transform duration-150", (mode === "link" || mode === "tip" || label) && "scale-0")}
          />
        )}
      </div>
    </div>,
    document.body,
  );
}

// 2px teal line across the top of the viewport that fills as the page scrolls.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <motion.div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[150] h-[2px] origin-left bg-[#3fcfca]" style={{ scaleX }} />,
    document.body,
  );
}

// Primary buttons lean toward the cursor within 80px (max 8px), then spring back.
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const on = useRichPointer();
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 16 });
  const sy = useSpring(y, { stiffness: 260, damping: 16 });

  useEffect(() => {
    if (!on) return;
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const inside =
        e.clientX > box.left - 80 && e.clientX < box.right + 80 && e.clientY > box.top - 80 && e.clientY < box.bottom + 80;
      if (!inside) {
        x.set(0);
        y.set(0);
        return;
      }
      const clamp = (v: number) => Math.max(-8, Math.min(8, v));
      x.set(clamp((e.clientX - (box.left + box.width / 2)) * 0.15));
      y.set(clamp((e.clientY - (box.top + box.height / 2)) * 0.25));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [on, x, y]);

  return (
    <motion.span ref={ref} className={cn("inline-flex", className)} style={on ? { x: sx, y: sy } : undefined}>
      {children}
    </motion.span>
  );
}

// Each section fades and rises 24px when a fifth of it scrolls into view. The server HTML is
// always visible: only a section that is still below the fold once the page has loaded is
// hidden, then shown by a plain CSS transition (no animation library, nothing with reduced
// motion). Sections already on screen paint at once.
export function Reveal({ children, className, as = "div" }: { children: ReactNode; className?: string; as?: "div" | "section" }) {
  const ref = useReveal<HTMLDivElement>();
  const Tag = as as "div";
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

// Kept for older callers: the whole section now reveals as one.
export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
