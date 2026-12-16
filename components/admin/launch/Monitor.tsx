"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { AdminButton, Card } from "@/components/admin/ui/Backstage";
import { cn } from "@/lib/utils";

const VIEWS = {
  desktop: { label: "Desktop", w: 1440, h: 810, query: "?monitor=1" },
  mobile: { label: "Mobile", w: 390, h: 780, query: "?monitor=1" },
  stage: { label: "Stage", w: 1920, h: 1080, query: "?stage=1&monitor=1" },
} as const;
type View = keyof typeof VIEWS;

/** The real countdown page, scaled into the panel. It isn't counted as a screen and stays silent. */
export function Monitor({ canRehearse, number }: { canRehearse: boolean; number: string }) {
  const [view, setView] = useState<View>("desktop");
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!box.current) return;
    const watch = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const { w, h, query } = VIEWS[view];
  // A phone fills the height of the panel, the others its width.
  const tall = Math.min(width * (9 / 16), 560);
  const scale = width ? (view === "mobile" ? tall / h : width / w) : 0;

  return (
    <Card
      number={number}
      label="Monitor"
      title="What visitors see"
      actions={
        <div role="group" aria-label="Screen size" className="flex rounded-[10px] border border-hi/10 p-0.5">
          {(Object.keys(VIEWS) as View[]).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn("min-h-[36px] rounded-[8px] px-3 text-[13px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent", view === v ? "bg-accent/15 text-hi" : "text-ink/60 hover:text-hi")}
            >
              {VIEWS[v].label}
            </button>
          ))}
        </div>
      }
    >
      <div ref={box} className="relative aspect-video w-full overflow-hidden rounded-[10px] border border-hi/10 bg-[#050d0c]">
        {scale > 0 && (
          <iframe
            key={view}
            ref={frame}
            src={`/launch${query}`}
            title={`The countdown page, ${VIEWS[view].label.toLowerCase()} size`}
            tabIndex={-1}
            className="absolute left-1/2 top-0 origin-top-left border-0"
            style={{ maxWidth: "none", width: w, height: h, transform: `scale(${scale}) translateX(-50%)` }}
          />
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-md text-[13px] leading-snug text-ink/60">Rehearsing here plays the full countdown in this frame only. Visitors notice nothing.</p>
        <AdminButton variant="secondary" size="sm" icon={Play} disabled={!canRehearse} onClick={() => frame.current?.contentWindow?.postMessage("nsusc-launch:rehearse", window.location.origin)}>
          Rehearse on this screen
        </AdminButton>
      </div>
    </Card>
  );
}
