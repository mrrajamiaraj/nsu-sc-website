"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { BLUR } from "@/components/events/hub/shared";
import { MONO, Stamp } from "@/components/events/season/parts";
import type { HubEvent } from "@/lib/events-hub";
import { cn } from "@/lib/utils";

// G. Gallery as a contact sheet: one large frame in the viewer, the roll underneath as a film strip
// with sprocket holes. Clicking the large frame opens the full-screen viewer.

/** A caption starting "Demo" / "[demo]" marks a stand-in photo: the amber stamp shows, the tag doesn't. */
export function demoCaption(caption: string | undefined): { demo: boolean; text: string } {
  const raw = (caption ?? "").trim();
  const m = /^\[?demo(?: photo)?\]?\s*[:·–-]?\s*/i.exec(raw);
  return m ? { demo: true, text: raw.slice(m[0].length) } : { demo: false, text: raw };
}

const SPROCKETS = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='18' height='6'><rect width='9' height='6' rx='1.5' fill='rgba(245,241,232,0.22)'/></svg>")}") repeat-x`;

export function ContactSheet({ e, onOpen }: { e: HubEvent; onOpen: (i: number) => void }) {
  const [at, setAt] = useState(0);
  const strip = useRef<HTMLUListElement>(null);
  const n = e.gallery.length;
  const src = e.gallery[at];
  const cap = demoCaption(e.captions[src]);

  // Keep the chosen frame in view on the strip.
  useEffect(() => {
    const list = strip.current;
    const el = list?.children[at] as HTMLElement | undefined;
    if (list && el) list.scrollTo({ left: el.offsetLeft - list.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" });
  }, [at]);

  const onKey = (ev: ReactKeyboardEvent) => {
    if (ev.key === "ArrowRight") {
      ev.preventDefault();
      ev.stopPropagation();
      setAt((i) => Math.min(n - 1, i + 1));
    } else if (ev.key === "ArrowLeft") {
      ev.preventDefault();
      ev.stopPropagation();
      setAt((i) => Math.max(0, i - 1));
    }
  };

  return (
    <div>
      <button
        type="button"
        data-cursor="view"
        onClick={() => onOpen(at)}
        aria-label={`Open photo ${at + 1} of ${n} full screen`}
        className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[6px] border border-hi/10 bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:aspect-[16/9]"
      >
        <Image key={src} src={src} alt={cap.text} fill sizes="(min-width: 1180px) 1140px, 100vw" placeholder="blur" blurDataURL={BLUR} className="object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none" />
        {cap.demo && (
          <span className="absolute left-4 top-4 bg-[#0b1a18]/80 px-1 py-1">
            <Stamp tone="amber">Demo photo</Stamp>
          </span>
        )}
      </button>
      <p className={cn(MONO, "mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[11px] font-bold uppercase tracking-[0.16em] text-ink/70")}>
        <span className="tabular-nums text-accent">
          Frame {String(at + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
        {cap.text && <span className="normal-case tracking-normal text-ink/80 [font-family:var(--font-home),system-ui,sans-serif] text-[14px] font-normal">{cap.text}</span>}
      </p>

      {n > 1 && (
        <div data-theme="dark" className="relative mt-5 rounded-[4px] bg-[#0b1a18] py-[14px]">
          <span aria-hidden className="absolute inset-x-2 top-[4px] h-[6px]" style={{ background: SPROCKETS }} />
          <span aria-hidden className="absolute inset-x-2 bottom-[4px] h-[6px]" style={{ background: SPROCKETS }} />
          <ul ref={strip} aria-label="Photos" onKeyDown={onKey} className="no-scrollbar flex snap-x gap-1.5 overflow-x-auto px-2">
            {e.gallery.map((p, i) => {
              const on = i === at;
              const c = demoCaption(e.captions[p]);
              return (
                <li key={p} className="shrink-0 snap-start">
                  <button
                    type="button"
                    aria-current={on ? "true" : undefined}
                    aria-label={`Show photo ${i + 1}${c.text ? `: ${c.text}` : ""}`}
                    onClick={() => setAt(i)}
                    className={cn("relative block h-[64px] w-[96px] overflow-hidden rounded-[2px] outline-none ring-offset-2 ring-offset-[#0b1a18] transition md:h-[78px] md:w-[116px]", on ? "ring-2 ring-[#3fcfca]" : "opacity-60 hover:opacity-100 focus-visible:ring-2 focus-visible:ring-[#3fcfca]")}
                  >
                    <Image src={p} alt="" fill sizes="116px" loading="lazy" className="object-cover" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
