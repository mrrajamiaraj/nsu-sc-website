"use client";

import Link from "@/components/ui/WarmLink";
import { Fragment, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal, flushSync } from "react-dom";
import { AnimatePresence, m as motion, useDragControls, useIsPresent } from "framer-motion";
import { ArrowDown, ArrowUp, ArrowUpDown, Check, LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import { useMedia } from "@/components/contact/interaction/hooks";
import { SportIcon } from "@/components/home/SportIcon";
import { eventHref, resultLine } from "@/components/events/hub/shared";
import { SPORTS, TYPES, dateRange, sportLabel, typeLabel, type HubEvent, type SportKey, type TypeKey } from "@/lib/events-hub";
import { monoFont } from "@/lib/mono-font";
import { cn } from "@/lib/utils";
import { useBackCloses, useLockPage } from "@/lib/popup";
import { PosterWall } from "@/components/events/hub/wall/PosterWall";
import rail from "@/components/events/hub/rail.module.css";

type Sort = "newest" | "oldest" | "az";
type View = "grid" | "list";
export type ArchiveState = { sport: SportKey | ""; type: TypeKey | ""; q: string; sort: Sort; view: View };
type YearCount = { year: number; count: number };
// A ref to the search field (this shape fits both React 18's and React 19's ref types).
type InputRef = { current: HTMLInputElement | null };

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="bg-transparent text-accent">
            {p}
          </mark>
        ) : (
          p
        ),
      )}
    </>
  );
}

// ---- List view: a sortable results table.

type Col = "date" | "event" | "sport" | "type";
function ResultsTable({ events, q }: { events: HubEvent[]; q: string }) {
  const [sort, setSort] = useState<{ col: Col; desc: boolean }>({ col: "date", desc: true });
  const rows = useMemo(() => {
    const val = (e: HubEvent) => (sort.col === "date" ? e.start ?? "0" : sort.col === "event" ? e.name : sort.col === "sport" ? sportLabel(e.sport) ?? "~" : typeLabel(e.type) ?? "~");
    const list = [...events].sort((a, b) => val(a).localeCompare(val(b)));
    return sort.desc ? list.reverse() : list;
  }, [events, sort]);
  const th = (col: Col, text: string) => {
    const on = sort.col === col;
    const Icon = !on ? ArrowUpDown : sort.desc ? ArrowDown : ArrowUp;
    return (
      <th scope="col" aria-sort={on ? (sort.desc ? "descending" : "ascending") : "none"} className="px-3 py-2">
        <button type="button" onClick={() => setSort((s) => (s.col === col ? { col, desc: !s.desc } : { col, desc: col === "date" }))} className={cn("inline-flex min-h-[36px] items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] hover:text-ink", on ? "text-accent" : "text-ink/55")}>
          {text}
          <Icon aria-hidden className="h-3.5 w-3.5" />
        </button>
      </th>
    );
  };
  return (
    <div className="no-scrollbar overflow-x-auto">
      <table className="w-full min-w-[820px] border-collapse text-left">
        <caption className="sr-only">Every tournament with its champion and runner-up. Column headers sort the table.</caption>
        <thead>
          <tr className="border-b border-hi/15">
            {th("date", "Date")}
            {th("event", "Event")}
            {th("sport", "Sport")}
            {th("type", "Type")}
            <th scope="col" className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">
              Champion
            </th>
            <th scope="col" className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">
              Runner-up
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id} className="group border-b border-hi/10 hover:bg-hi/[0.04]">
              <td className="whitespace-nowrap px-3 py-3 text-[14px] tabular-nums text-ink/70">{dateRange(e) ?? ""}</td>
              <th scope="row" className="px-3 py-3 font-normal">
                <Link href={eventHref(e)} className="text-[15px] font-semibold text-ink hover:text-accent">
                  <span className="mr-2 font-display text-[16px] font-extrabold uppercase text-accent">
                    <Highlight text={e.code} q={q} />
                  </span>
                  <Highlight text={e.name} q={q} />
                </Link>
              </th>
              <td className="px-3 py-3 text-[14px] text-ink/75">{sportLabel(e.sport) ?? ""}</td>
              <td className="px-3 py-3 text-[14px] text-ink/75">{typeLabel(e.type) ?? ""}</td>
              <td className="px-3 py-3 text-[14px] text-ink">{resultLine(e) ?? ""}</td>
              <td className="px-3 py-3 text-[14px] text-ink/75">{e.runnersUp.map((r) => r.names).join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---- Filter strip ("ticker rail"): see rail.module.css for the layout at each size.

// One timing for every slide in the strip: the type underline and the view thumb (framer), the
// chip opening out and the condense (CSS).
const SLIDE = { duration: 0.22, ease: [0.22, 1, 0.36, 1] } as const;
const SORTS: { key: Sort; label: string; short: string }[] = [
  { key: "newest", label: "Newest", short: "NEW" },
  { key: "oldest", label: "Oldest", short: "OLD" },
  { key: "az", label: "A to Z", short: "A–Z" },
];
// Short names in the strip; the full name stays the button's accessible name.
const TYPE_SHORT: Partial<Record<TypeKey, string>> = { "inter-university": "Inter-uni" };
const ALL_TYPES = { key: "" as const, label: "All types" };

// Ruler labels: the full year at both ends and on every fifth year, else two digits.
const yearText = (year: number, i: number, n: number) => (i === 0 || i === n - 1 || year % 5 === 0 ? String(year) : String(year).slice(2));

// Whether a row is wider than its box (then it scrolls sideways under a fade).
function useClipped() {
  const box = useRef<HTMLDivElement>(null);
  const [clipped, setClipped] = useState(false);
  useEffect(() => {
    const outer = box.current;
    const inner = outer?.firstElementChild as HTMLElement | null;
    if (!outer || !inner) return;
    const check = () => setClipped(inner.offsetWidth > outer.clientWidth + 1);
    const ro = new ResizeObserver(check);
    ro.observe(outer);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);
  return [box, clipped] as const;
}

function SportChips({ sports, value, onPick }: { sports: typeof SPORTS; value: SportKey | ""; onPick: (k: SportKey | "") => void }) {
  const [box, clipped] = useClipped();
  return (
    <div ref={box} className={rail.scroller} data-clip={clipped || undefined}>
      <div role="radiogroup" aria-label="Sport" className={rail.chips}>
        {sports.map((s) => {
          const on = value === s.key;
          return (
            <span key={s.key} className={rail.tipHost}>
              <button type="button" role="radio" aria-checked={on} aria-label={s.label} onClick={() => onPick(on ? "" : s.key)} className={cn("tap-44", rail.chip)}>
                <SportIcon aria-hidden sport={s.icon} strokeWidth={1.5} className={rail.chipIcon} />
                <span aria-hidden className={rail.chipName}>
                  <span>{s.label}</span>
                </span>
              </button>
              {!on && (
                <span aria-hidden className={cn(rail.tip, rail.mono)}>
                  {s.label}
                </span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function TypeRow({ types, value, onPick }: { types: typeof TYPES; value: TypeKey | ""; onPick: (k: TypeKey | "") => void }) {
  const [box, clipped] = useClipped();
  return (
    <div ref={box} className={rail.scroller} data-clip={clipped || undefined}>
      <div role="radiogroup" aria-label="Type" className={rail.typeRow}>
        {[ALL_TYPES, ...types].map((t, i) => {
          const on = value === t.key;
          return (
            <Fragment key={t.key || "all"}>
              {i > 0 && <span aria-hidden className={rail.dot} />}
              <button type="button" role="radio" aria-checked={on} aria-label={t.label} onClick={() => onPick(t.key)} className={cn("tap-44", rail.typeBtn)}>
                {t.key ? TYPE_SHORT[t.key] ?? t.label : "All"}
                {on && <motion.span layoutId="type-underline" transition={SLIDE} aria-hidden className={rail.underline} />}
              </button>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

// Opens the search field and puts the cursor in it. The field is hidden until it opens, so it
// is shown first (flushSync) and then focused.
function openSearch(setOpen: (open: boolean) => void, input: InputRef) {
  flushSync(() => setOpen(true));
  input.current?.focus();
}

// Search: an icon that opens into a field. "/" or Ctrl/⌘ K opens it too (see Archive). Esc, or
// leaving it empty, closes it; a search in force keeps it open with its clear button.
function SearchBox({ inputRef, value, onChange, open, setOpen }: { inputRef: InputRef; value: string; onChange: (q: string) => void; open: boolean; setOpen: (open: boolean) => void }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);

  // After Esc, focus goes back to the icon.
  useEffect(() => {
    if (!open && refocus.current) button.current?.focus();
    refocus.current = false;
  }, [open]);
  // Cleared from elsewhere (e.g. "Clear filters") while not being typed in: fold away.
  useEffect(() => {
    if (!value && document.activeElement !== inputRef.current) setOpen(false);
  }, [value, inputRef, setOpen]);

  return (
    <div className={rail.search} data-open={open || undefined}>
      {open ? (
        <Search aria-hidden className={rail.searchIcon} />
      ) : (
        <button ref={button} type="button" aria-label="Search events" aria-expanded={false} aria-controls={id} onClick={() => openSearch(setOpen, inputRef)} className={cn(rail.iconBtn, rail.hit)}>
          <Search aria-hidden className="h-4 w-4" />
        </button>
      )}
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={value}
        aria-label="Search events"
        placeholder="Event name or code"
        enterKeyHint="search"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          if (value) return e.currentTarget.blur();
          refocus.current = true;
          setOpen(false);
        }}
        onBlur={() => !value.trim() && setOpen(false)}
        className={rail.searchInput}
      />
      {open && value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          className={cn(rail.searchClear, rail.hit)}
        >
          <X aria-hidden className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

// Sort: an icon button with a small menu (Newest, Oldest, A to Z) and the order as a caption.
function SortMenu({ value, onPick }: { value: Sort; onPick: (s: Sort) => void }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = SORTS.find((o) => o.key === value) ?? SORTS[0];

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  useBackCloses(open, close);
  const onMenuKey = (e: React.KeyboardEvent) => {
    const items = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    const to = e.key === "ArrowDown" ? (i + 1) % items.length : e.key === "ArrowUp" ? (i - 1 + items.length) % items.length : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : -1;
    if (to >= 0) {
      e.preventDefault();
      items[to]?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div className={rail.sort}>
      <button
          ref={button}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          aria-label={`Sort: ${current.label}`}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            e.preventDefault();
            setOpen(true);
          }}
          className={cn("tap-44", rail.iconBtn, rail.sortBtn)}
        >
          <ArrowUpDown aria-hidden strokeWidth={1.75} className="h-3.5 w-3.5" />
        </button>
      {/* The caption sits over the button's lower half but outside it, so the button's name
          ("Sort: Newest") doesn't have to contain "NEW". Clicks pass through to the button. */}
      <span aria-hidden className={cn(rail.sortCap, rail.mono)}>
        {current.short}
      </span>
      {open && (
        <div ref={menu} id={id} role="menu" aria-label="Sort" onKeyDown={onMenuKey} className={rail.menu}>
          {SORTS.map((o) => (
            <button
              key={o.key}
              type="button"
              role="menuitemradio"
              aria-checked={o.key === value}
              tabIndex={-1}
              onClick={() => {
                onPick(o.key);
                close();
              }}
              className={rail.menuItem}
            >
              <Check aria-hidden className={cn("h-4 w-4 shrink-0 text-accent", o.key === value ? "opacity-100" : "opacity-0")} />
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ViewToggle({ value, onPick }: { value: View; onPick: (v: View) => void }) {
  return (
    <div role="radiogroup" aria-label="View" className={rail.view}>
      {(
        [
          ["grid", "Grid", LayoutGrid],
          ["list", "List", List],
        ] as const
      ).map(([v, text, Icon]) => {
        const on = value === v;
        return (
          <span key={v} className={rail.tipHost}>
            <button type="button" role="radio" aria-checked={on} aria-label={text} onClick={() => onPick(v)} className={cn("tap-44", rail.viewBtn)}>
              {on && <motion.span layoutId="archive-view" transition={SLIDE} aria-hidden className={rail.thumb} />}
              <Icon aria-hidden strokeWidth={1.75} className="relative h-4 w-4" />
            </button>
            <span aria-hidden className={cn(rail.tip, rail.mono)}>
              {text}
            </span>
          </span>
        );
      })}
    </div>
  );
}

// Year ruler: a bar per year, as tall as its number of tournaments; a tick for a year with none.
// The year in view is teal with a marker. Desktop: the years share the width. Phones: a strip
// that scrolls sideways, 44px a year, starting at the newest years.
function YearRuler({ years, current, onYear, startAtEnd }: { years: YearCount[]; current: number | null; onYear: (y: number) => void; startAtEnd: boolean }) {
  const strip = useRef<HTMLDivElement>(null);
  const max = Math.max(1, ...years.map((y) => y.count));

  useEffect(() => {
    const el = strip.current;
    if (el && startAtEnd && el.scrollWidth > el.clientWidth) el.scrollLeft = el.scrollWidth;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // On phones, keep the year in view inside the strip.
  useEffect(() => {
    const el = strip.current;
    if (!el || current === null || el.scrollWidth <= el.clientWidth) return;
    const cell = el.querySelector<HTMLElement>(`[data-year="${current}"]`);
    if (!cell) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: cell.offsetLeft - (el.clientWidth - cell.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
  }, [current]);

  return (
    <div ref={strip} role="group" aria-label="Jump to a year" className={cn(rail.ruler, rail.mono)} style={{ "--n": years.length } as CSSProperties}>
      {/* Each year: the drawing (marker, bar, label), with the button laid over the whole
          column. The label stays outside the button, so "13" needn't be part of its name. */}
      {years.map((y, i) => {
        const on = current === y.year;
        return (
          <div key={y.year} data-year={y.year} data-empty={y.count ? undefined : ""} data-current={on || undefined} className={rail.year}>
            <span aria-hidden className={rail.mark} />
            <span aria-hidden className={rail.barBox}>
              {y.count > 0 ? <span className={rail.bar} style={{ "--r": y.count / max } as CSSProperties} /> : <span className={rail.tick} />}
            </span>
            <span aria-hidden className={rail.yearText}>
              {yearText(y.year, i, years.length)}
            </span>
            {y.count > 0 ? (
              <button
                type="button"
                onClick={() => onYear(y.year)}
                aria-label={`${y.year}, ${y.count} event${y.count === 1 ? "" : "s"}`}
                aria-current={on ? "true" : undefined}
                className={cn(rail.yearHit, rail.hit)}
              />
            ) : (
              // No wall for an empty year: it stays on the ruler as a tick, with its note.
              <span role="img" aria-label={`${y.year}: no tournaments on record`} title="No tournaments on record" className={rail.yearHit} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---- Phones: the filters sheet

function FilterSheet({
  sports,
  types,
  state,
  set,
  count,
  onClear,
  onClose,
}: {
  sports: typeof SPORTS;
  types: typeof TYPES;
  state: ArchiveState;
  set: (patch: Partial<ArchiveState>) => void;
  count: number;
  onClear: () => void;
  onClose: () => void;
}) {
  const drag = useDragControls();
  const dialog = useRef<HTMLDivElement>(null);
  // Free as soon as the sheet starts to leave (turning a phone to landscape removes it too).
  const present = useIsPresent();
  useLockPage(present);
  useBackCloses(present, onClose);
  useEffect(() => {
    dialog.current?.focus({ preventScroll: true });
  }, []);
  const cap = cn(rail.cap, rail.mono, "mb-3 mt-6 block first:mt-2");

  // On <body>, so it covers everything fixed on the page (the sound button included).
  return createPortal(
    <motion.div className={cn("fixed inset-0 z-[160] md:hidden", monoFont.variable)} initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
      <motion.button type="button" aria-label="Close filters" onClick={onClose} className="absolute inset-0 h-full w-full bg-well/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label="Filters"
        tabIndex={-1}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.3, ease: SLIDE.ease }}
        drag="y"
        dragListener={false}
        dragControls={drag}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={(_, info) => (info.offset.y > 90 || info.velocity.y > 600) && onClose()}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        className="contact-page absolute inset-x-0 bottom-0 flex max-h-[calc(var(--dvh)*80)] flex-col rounded-t-[20px] border-t border-ink/10 bg-surface outline-none [font-family:var(--font-home),system-ui,sans-serif]"
      >
        {/* Drag the handle down to close. */}
        <div onPointerDown={(e) => drag.start(e)} className="flex h-7 shrink-0 cursor-grab touch-none items-center justify-center">
          <span aria-hidden className="h-1 w-10 rounded-full bg-ink/25" />
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-5">
          <span aria-hidden className={cap}>
            Sport
          </span>
          <div role="radiogroup" aria-label="Sport" className="grid grid-cols-4 gap-2">
            {sports.map((s) => {
              const on = state.sport === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set({ sport: on ? "" : s.key })}
                  className={cn("flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-xl border px-1 py-2 text-center transition-colors", on ? "border-transparent bg-[#3fcfca] text-[#002e2c]" : "border-ink/10 text-ink/75")}
                >
                  <SportIcon aria-hidden sport={s.icon} strokeWidth={1.5} className="h-5 w-5" />
                  <span className="text-[11px] font-semibold leading-tight">{s.label}</span>
                </button>
              );
            })}
          </div>
          <span aria-hidden className={cap}>
            Type
          </span>
          <div role="radiogroup" aria-label="Type" className="overflow-hidden rounded-xl border border-ink/10">
            {[ALL_TYPES, ...types].map((t, i) => {
              const on = state.type === t.key;
              return (
                <button
                  key={t.key || "all"}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set({ type: t.key })}
                  className={cn("flex min-h-[48px] w-full items-center justify-between px-4 text-left text-[15px] font-medium", i > 0 && "border-t border-ink/10", on ? "bg-ink/[0.06] text-ink" : "text-ink/70")}
                >
                  {t.label}
                  {on && <Check aria-hidden className="h-4 w-4 text-accent" />}
                </button>
              );
            })}
          </div>
          <span aria-hidden className={cap}>
            Sort
          </span>
          <div role="radiogroup" aria-label="Sort" className="overflow-hidden rounded-xl border border-ink/10">
            {SORTS.map((o, i) => {
              const on = state.sort === o.key;
              return (
                <button
                  key={o.key}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set({ sort: o.key })}
                  className={cn("flex min-h-[48px] w-full items-center justify-between px-4 text-left text-[15px] font-medium", i > 0 && "border-t border-ink/10", on ? "text-ink" : "text-ink/70")}
                >
                  {o.label}
                  <span aria-hidden className={cn("h-5 w-5 rounded-full border-2", on ? "border-accent bg-accent shadow-[inset_0_0_0_3px_rgb(var(--c-surface))]" : "border-ink/30")} />
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex shrink-0 gap-3 border-t border-ink/10 px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3">
          <button type="button" onClick={onClear} className="min-h-[48px] flex-1 rounded-full border border-ink/20 text-[15px] font-semibold">
            Clear
          </button>
          <button type="button" onClick={onClose} className="min-h-[48px] flex-[2] rounded-full bg-[#3fcfca] text-[15px] font-semibold text-[#002e2c]">
            Show {count} event{count === 1 ? "" : "s"}
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

// ---- Archive

export function Archive({ events, initial }: { events: HubEvent[]; initial: ArchiveState }) {
  const [state, setState] = useState<ArchiveState>(initial);
  const [sheet, setSheet] = useState(false);
  const [searchOpen, setSearchOpen] = useState(Boolean(initial.q));
  const [stuck, setStuck] = useState(false);
  const [peekFocus, setPeekFocus] = useState(false);
  const [peekHover, setPeekHover] = useState(false);
  const [current, setCurrent] = useState<number | null>(null);
  const touched = useRef(false);
  const search = useRef<HTMLInputElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const filtersButton = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef(0);
  const sheetWasOpen = useRef(false);
  const desktop = useMedia("(min-width: 768px)");
  const set = (patch: Partial<ArchiveState>) => {
    touched.current = true;
    setState((s) => ({ ...s, ...patch }));
  };

  // State in the URL so a filtered archive can be shared.
  useEffect(() => {
    if (!touched.current) return;
    const url = new URL(window.location.href);
    for (const k of ["sport", "type", "q", "sort", "view"] as const) url.searchParams.delete(k);
    if (state.sport) url.searchParams.set("sport", state.sport);
    if (state.type) url.searchParams.set("type", state.type);
    if (state.q.trim()) url.searchParams.set("q", state.q.trim());
    if (state.sort !== "newest") url.searchParams.set("sort", state.sort);
    if (state.view !== "grid") url.searchParams.set("view", state.view);
    window.history.replaceState(window.history.state, "", url);
  }, [state]);

  // "/" (outside a text field) or Ctrl/⌘ K jumps to search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      const slash = e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !(t instanceof Element && t.closest("input, textarea, select, [contenteditable]"));
      const cmdK = e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey;
      if (!slash && !cmdK) return;
      e.preventDefault();
      setSheet(false);
      openSearch(setSearchOpen, search);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Stuck under the site header: the browser reports when the line just above the strip passes
  // the strip's sticky top, so nothing runs on each scroll step.
  useEffect(() => {
    const line = sentinel.current;
    const bar = strip.current;
    if (!line || !bar) return;
    const top = Math.round(parseFloat(getComputedStyle(bar).top) || 0);
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < top), { rootMargin: `-${top}px 0px 0px 0px` });
    io.observe(line);
    return () => io.disconnect();
  }, []);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  // The filters sheet hands focus back to its button when it closes.
  useEffect(() => {
    if (!sheet && sheetWasOpen.current) filtersButton.current?.focus({ preventScroll: true });
    sheetWasOpen.current = sheet;
  }, [sheet]);

  const q = state.q.trim();
  const shown = events.filter(
    (e) => (!state.sport || e.sport === state.sport) && (!state.type || e.type === state.type) && (!q || `${e.name} ${e.code} ${e.year ?? ""}`.toLowerCase().includes(q.toLowerCase())),
  );
  const ordered = [...shown].sort((a, b) =>
    state.sort === "az" ? a.name.localeCompare(b.name) : state.sort === "oldest" ? (a.start ?? "9").localeCompare(b.start ?? "9") : (b.start ?? "0").localeCompare(a.start ?? "0"),
  );
  const shelves = useMemo(() => {
    if (state.sort === "az") return [{ key: "az", label: "A–Z", events: ordered }];
    const map = new Map<string, HubEvent[]>();
    for (const e of ordered) {
      const k = e.year ? String(e.year) : "Undated";
      map.set(k, [...(map.get(k) ?? []), e]);
    }
    return Array.from(map.entries()).map(([k, list]) => ({ key: k, label: k === "Undated" ? "Undated" : k, events: list }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ordered.map((e) => e.id).join(), state.sort]);
  const years = useMemo(() => {
    const map = new Map<number, number>();
    for (const e of shown) if (e.year) map.set(e.year, (map.get(e.year) ?? 0) + 1);
    // Every year from the first to the last: years with nothing on record stay on the ruler.
    const keys = Array.from(map.keys());
    if (keys.length === 0) return [];
    const out: YearCount[] = [];
    for (let y = Math.min(...keys); y <= Math.max(...keys); y++) out.push({ year: y, count: map.get(y) ?? 0 });
    return out;
  }, [shown]);
  const since = Math.min(...events.map((e) => e.year ?? 9999));
  const active = [state.sport, state.type, q].filter(Boolean).length;
  const what = [state.sport && sportLabel(state.sport as SportKey)?.toLowerCase(), state.type && typeLabel(state.type as TypeKey)?.toLowerCase()].filter(Boolean).join(" ");
  const sports = SPORTS.filter((s) => events.some((e) => e.sport === s.key));
  const types = TYPES.filter((t) => events.some((e) => e.type === t.key));
  const showRuler = years.length > 1 && state.sort !== "az" && state.view === "grid";
  const result = active ? `Showing ${shown.length} ${what ? `${what} ` : ""}event${shown.length === 1 ? "" : "s"}${q ? ` matching “${q}”` : ""}` : `Showing all ${events.length} events`;
  // Condensed while stuck, unless the ruler is being used: keyboard focus in it, or a mouse
  // resting on the strip.
  const condensed = stuck && !peekFocus && !peekHover;

  // The year in view: whichever wall crosses a band at 30-40% down the screen.
  const shelfKeys = shelves.map((s) => s.key).join();
  useEffect(() => {
    if (!showRuler) return;
    const walls = shelfKeys
      .split(",")
      .filter((k) => /^\d{4}$/.test(k))
      .map((k) => document.getElementById(`year-${k}`))
      .filter((el): el is HTMLElement => el !== null);
    const inBand = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inBand.add(e.target);
          else inBand.delete(e.target);
        }
        const wall = walls.find((el) => inBand.has(el));
        if (wall) setCurrent(Number(wall.id.slice(5)));
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    walls.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [showRuler, shelfKeys]);

  const clear = () => set({ sport: "", type: "", q: "" });
  const jumpYear = (y: number) => {
    setSheet(false);
    document.getElementById(`year-${y}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section aria-labelledby="archive-heading" className={cn("mx-auto mt-24 max-w-[1280px] px-4 sm:px-6 lg:mt-32 lg:px-8", monoFont.variable)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="archive-heading" className="text-[44px] !font-extrabold leading-none text-ink md:text-[64px]">
          Every tournament
        </h2>
        <p className="text-[15px] text-ink/60">
          {events.length} events since {since}
        </p>
      </div>

      {/* The filter strip sticks under the site header while browsing the archive. */}
      <div ref={sentinel} aria-hidden className="mt-6 h-px" />
      <div
        ref={strip}
        className={rail.rail}
        data-stuck={stuck || undefined}
        data-condensed={condensed || undefined}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          window.clearTimeout(hoverTimer.current);
          hoverTimer.current = window.setTimeout(() => setPeekHover(true), 300);
        }}
        onPointerLeave={() => {
          window.clearTimeout(hoverTimer.current);
          setPeekHover(false);
        }}
      >
        <div className={rail.row1}>
          <div className={rail.filters}>
            <button
              ref={filtersButton}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={sheet}
              aria-label={active ? `Filters, ${active} active` : "Filters"}
              onClick={() => setSheet(true)}
              data-compact={searchOpen || undefined}
              className={cn("tap-44", rail.filtersBtn)}
            >
              <SlidersHorizontal aria-hidden className="h-4 w-4" />
              <span className={rail.filtersText}>Filters</span>
              {active > 0 && <span className={rail.count}>{searchOpen ? active : `· ${active}`}</span>}
            </button>
          </div>
          <div className={rail.sport}>
            <span aria-hidden className={cn(rail.cap, rail.mono)}>
              Sport
            </span>
            <SportChips sports={sports} value={state.sport} onPick={(sport) => set({ sport })} />
          </div>
          <div className={rail.type}>
            <TypeRow types={types} value={state.type} onPick={(type) => set({ type })} />
          </div>
          <div className={rail.tools}>
            <SearchBox inputRef={search} value={state.q} onChange={(q) => set({ q })} open={searchOpen} setOpen={setSearchOpen} />
            <SortMenu value={state.sort} onPick={(sort) => set({ sort })} />
            <ViewToggle value={state.view} onPick={(view) => set({ view })} />
          </div>
        </div>
        <div
          className={rail.row2}
          data-noruler={!showRuler || undefined}
          onFocus={(e) => e.target.matches(":focus-visible") && setPeekFocus(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setPeekFocus(false)}
        >
          <div className={rail.row2Inner}>
            <div className={rail.row2Body}>
              {showRuler && <YearRuler years={years} current={current} onYear={jumpYear} startAtEnd={state.sort === "newest"} />}
              <p aria-live="polite" className={cn(rail.result, rail.mono)}>
                {result}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden className={rail.give} data-on={condensed || undefined} data-row2={showRuler || undefined} />
      {/* Phones: the result line sits under the strip. */}
      <p aria-live="polite" className={cn(rail.mono, "mt-3 text-[11px] text-ink/55 md:hidden")}>
        {result}
      </p>

      <AnimatePresence>
        {sheet && !desktop && <FilterSheet sports={sports} types={types} state={state} set={set} count={shown.length} onClear={clear} onClose={() => setSheet(false)} />}
      </AnimatePresence>

      {shown.length === 0 ? (
        <div className="mt-8 border-y border-hi/10 py-10">
          <p className="text-[18px] text-ink">Nothing matches that.</p>
          <p className="mt-1 text-[15px] text-ink/60">{q ? "Try a shorter search, or a code like NFL." : "Try another sport or type."}</p>
          <button type="button" onClick={clear} className="mt-4 min-h-[44px] text-[15px] font-semibold text-accent underline-offset-4 hover:underline">
            Clear filters
          </button>
        </div>
      ) : state.view === "list" ? (
        <div className="mt-6">
          <ResultsTable events={ordered} q={q} />
        </div>
      ) : (
        <div className="mt-4">
          {shelves.map((s) => (
            <PosterWall key={s.key} id={`year-${s.key}`} label={s.label} events={s.events} q={q} />
          ))}
        </div>
      )}
    </section>
  );
}
