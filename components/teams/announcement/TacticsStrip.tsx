"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { SportIcon } from "@/components/home/SportIcon";
import { initials } from "@/components/teams/announcement/Cutout";
import type { SheetGroup, SheetPerson } from "@/lib/team-sheet";
import { cn } from "@/lib/utils";

// ---- The field under the zones: each sport's markings, drawn with borders so circles stay
// round at any width. Lines use the ink token (off-white in dark, ink in light).

const LINE = "pointer-events-none absolute border-ink/[0.14]";

function Markings({ sport }: { sport: string }) {
  switch (sport) {
    case "football":
    case "futsal":
      return (
        <>
          <span className={cn(LINE, "inset-[6px] border")} />
          <span className={cn(LINE, "inset-y-[6px] left-1/2 border-l")} />
          <span className={cn(LINE, "left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border")} />
          <span className={cn(LINE, "inset-y-[26%] left-[6px] w-[11%] border border-l-0")} />
          <span className={cn(LINE, "inset-y-[38%] left-[6px] w-[4%] border border-l-0")} />
          <span className={cn(LINE, "inset-y-[26%] right-[6px] w-[11%] border border-r-0")} />
          <span className={cn(LINE, "inset-y-[38%] right-[6px] w-[4%] border border-r-0")} />
        </>
      );
    case "cricket":
      return (
        <>
          <span className={cn(LINE, "inset-[4px] rounded-[50%] border")} />
          <span className={cn(LINE, "inset-x-[24%] inset-y-[18%] rounded-[50%] border")} />
          <span className={cn(LINE, "left-1/2 top-1/2 h-[22%] w-[26%] -translate-x-1/2 -translate-y-1/2 border")} />
        </>
      );
    case "volleyball":
      return (
        <>
          <span className={cn(LINE, "inset-[6px] border")} />
          <span className={cn(LINE, "inset-y-[2px] left-1/2 border-l-2")} />
          <span className={cn(LINE, "inset-y-[6px] left-[40%] border-l")} />
          <span className={cn(LINE, "inset-y-[6px] left-[60%] border-l")} />
        </>
      );
    case "basketball":
      return (
        <>
          <span className={cn(LINE, "inset-[6px] border")} />
          <span className={cn(LINE, "inset-y-[30%] left-[6px] w-[18%] border border-l-0")} />
          <span className={cn(LINE, "inset-y-[10%] left-[6px] w-[34%] rounded-r-full border border-l-0")} />
          <span className={cn(LINE, "left-[6%] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border")} />
        </>
      );
    case "table-tennis":
      return (
        <>
          <span className={cn(LINE, "inset-x-[12%] inset-y-[16%] border")} />
          <span className={cn(LINE, "inset-y-[8%] left-1/2 border-l-2")} />
          <span className={cn(LINE, "inset-x-[12%] top-1/2 border-t")} />
        </>
      );
    case "badminton":
      return (
        <>
          <span className={cn(LINE, "inset-[6px] border")} />
          <span className={cn(LINE, "inset-y-[2px] left-1/2 border-l-2")} />
          <span className={cn(LINE, "inset-y-[6px] left-[38%] border-l")} />
          <span className={cn(LINE, "inset-y-[6px] left-[62%] border-l")} />
          <span className={cn(LINE, "inset-x-[6px] top-1/2 border-t")} />
        </>
      );
    default:
      return <span className={cn(LINE, "inset-[6px] border")} />;
  }
}

// Narrow zones for the specialists who stand in one spot (keepers, liberos).
const WEIGHT: Record<string, number> = { goalkeepers: 0.7, liberos: 0.8 };
const PER_COLUMN = 5;

/** One dot per player, in columns of five, like a formation sheet. */
function Dots({ people, on, onDot }: { people: SheetPerson[]; on: boolean; onDot: (p: SheetPerson) => void }) {
  const columns: SheetPerson[][] = [];
  people.forEach((p, i) => (i % PER_COLUMN === 0 ? columns.push([p]) : columns[columns.length - 1].push(p)));
  return (
    <span aria-hidden className="tactics-dots pointer-events-none absolute inset-x-0 bottom-2 top-7 flex items-center justify-center gap-[5px]">
      {columns.map((col, c) => (
        <span key={c} className="flex flex-col gap-[3px]">
          {col.map((p) => (
            <button
              key={p.id}
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onDot(p);
              }}
              className={cn("group/dot pointer-events-auto relative block h-2 w-2 rounded-full transition-colors duration-200", on ? "bg-accent" : "bg-ink/45 hover:bg-ink")}
            >
              <span className="pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-deep px-2 py-1 text-[12px] font-semibold text-ink shadow-panel group-hover/dot:block group-focus/dot:block">
                {p.name}
                {p.number ? ` · #${p.number}` : ""}
              </span>
            </button>
          ))}
        </span>
      ))}
    </span>
  );
}

/**
 * "The tactics strip": the squad's position groups as zones on a top-down field (pitch,
 * oval, court or table), one dot per player; the officials sit in the dugout on the left.
 * Sticks under the header (compact: labels only) and follows the scroll; a ball rolls to the
 * active zone. The zones are a list of links (←/→ move between them).
 */
export function TacticsStrip({
  sport,
  groups,
  officials,
  current,
  onJump,
  onPlayer,
}: {
  sport: string;
  groups: SheetGroup[];
  officials: SheetPerson[];
  current: string;
  onJump: (id: string) => void;
  onPlayer: (p: SheetPerson) => void;
}) {
  const reduce = Boolean(useReducedMotion());
  const [compact, setCompact] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const zoneIds = [...(officials.length ? ["officials"] : []), ...groups.map((g) => g.key)];

  // Compact once the strip has stuck under the header.
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCompact(!e.isIntersecting), { rootMargin: "-92px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Phones: keep the active zone in the middle of the scrolling strip.
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>(`[data-zone="${current}"]`);
    const box = list.current;
    if (!el || !box || box.scrollWidth <= box.clientWidth) return;
    // Measured on screen: the zones sit inside the pitch, so offsetLeft isn't from the strip.
    const zone = el.getBoundingClientRect();
    const strip = box.getBoundingClientRect();
    const left = box.scrollLeft + zone.left - strip.left - box.clientWidth / 2 + zone.width / 2;
    box.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [current, reduce]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const i = zoneIds.indexOf((document.activeElement as HTMLElement)?.dataset.zoneLink ?? current);
    const next = zoneIds[Math.max(0, Math.min(zoneIds.length - 1, i + (e.key === "ArrowRight" ? 1 : -1)))];
    list.current?.querySelector<HTMLElement>(`[data-zone-link="${next}"]`)?.focus();
  };

  const zoneLink = (id: string, label: string, count: number | null, children: ReactNode, className?: string) => {
    const on = current === id;
    return (
      <a
        href={`#${id}`}
        data-zone-link={id}
        aria-current={on ? "true" : undefined}
        aria-label={count === null ? label : `${label}, ${count} player${count === 1 ? "" : "s"}`}
        tabIndex={on || (!zoneIds.includes(current) && id === zoneIds[0]) ? 0 : -1}
        onClick={(e) => {
          e.preventDefault();
          onJump(id);
        }}
        className={cn(
          "group/zone relative flex h-full w-full flex-col items-center justify-start gap-1.5 px-2 pt-2 transition-colors duration-200 focus-visible:outline-none",
          on ? "bg-accent/[0.18] shadow-[inset_0_0_0_1.5px_rgb(var(--c-accent))]" : "hover:bg-ink/[0.06] focus-visible:bg-ink/[0.06]",
          className,
        )}
      >
        {children}
        {count !== null && (
          <span aria-hidden className="pointer-events-none absolute left-1/2 top-[calc(100%+6px)] z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-deep px-2 py-1 text-[12px] font-semibold text-ink shadow-panel group-hover/zone:block group-focus-visible/zone:block">
            {count} player{count === 1 ? "" : "s"}
          </span>
        )}
        {on && !reduce && (
          <motion.span layoutId="tactics-ball" transition={{ duration: 0.4, ease: [0.3, 0.7, 0.3, 1] }} aria-hidden className="tactics-ball absolute bottom-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-page">
            <SportIcon sport={sport} strokeWidth={2} className="h-3 w-3" />
          </motion.span>
        )}
      </a>
    );
  };

  const label = (text: string, on: boolean) => (
    <span className={cn("block truncate text-[11px] font-semibold uppercase tracking-[0.12em] [font-family:var(--font-home),system-ui,sans-serif]", on ? "text-accent-strong" : "text-ink/70")}>{text}</span>
  );

  return (
    <>
      <div ref={sentinel} aria-hidden className="h-px" />
      <div data-compact={compact || undefined} className="tactics-strip sticky top-[84px] z-30 -mx-4 bg-page/92 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <nav aria-label="Team sheet">
          <ul ref={list} onKeyDown={onKey} className="no-scrollbar flex snap-x snap-mandatory items-stretch gap-2 overflow-x-auto">
            {officials.length > 0 && (
              // The dugout: a bench off the field with the officials' initials.
              <li data-zone="officials" className="tactics-h shrink-0 snap-center">
                {zoneLink(
                  "officials",
                  "Officials",
                  null,
                  <>
                    {label("Officials", current === "officials")}
                    <span aria-hidden className="tactics-dots flex -space-x-1">
                      {officials.slice(0, 3).map((o) => (
                        <span key={o.id} className="flex h-6 w-6 items-center justify-center rounded-full bg-chip text-[9px] font-bold tracking-tight text-ink ring-2 ring-surface-2">
                          {initials(o.name)}
                        </span>
                      ))}
                      {officials.length > 3 && <span className="flex h-6 items-center pl-2 text-[11px] font-semibold text-ink/70">+{officials.length - 3}</span>}
                    </span>
                  </>,
                  "w-[96px] rounded-xl border border-hi/10 bg-surface-2/60 md:w-[112px]",
                )}
              </li>
            )}
            {/* Phones: as wide as its zones (110px each) and scrolled sideways; wider screens: the rest of the row.
                overflow-clip, not hidden: hidden would make the pitch its own scroller and steal the zones' snap points. */}
            <li className="tactics-h tactics-pitch relative shrink-0 overflow-clip rounded-xl md:min-w-0 md:flex-1 md:shrink">
              <Markings sport={sport} />
              <ul className="relative flex h-full">
                {groups.map((g) => (
                  <li key={g.key} data-zone={g.key} className="relative w-[110px] shrink-0 snap-center md:w-auto md:min-w-0 md:[flex:var(--zone-w)_1_0%]" style={{ "--zone-w": WEIGHT[g.key] ?? 1 } as CSSProperties}>
                    {zoneLink(g.key, g.label, g.people.length, label(g.label, current === g.key))}
                    {/* The dots sit over the zone, outside its link (a button can't go inside a link). */}
                    <Dots people={g.people} on={current === g.key} onDot={onPlayer} />
                  </li>
                ))}
              </ul>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}
