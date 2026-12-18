"use client";

import Image from "next/image";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/lib/motion";
import { ANTON } from "@/components/achievements/report/shared";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import type { HeadFrame } from "@/lib/data/cutouts";
import { playerLabel, squadPhotoLayout, type PhotoVariant, type SheetPerson } from "@/lib/team-sheet";
import { cn } from "@/lib/utils";
import styles from "./squad.module.css";

// The photo's geometry. A slot (--S) is one player's share of the width; every size below is
// in slots or in head heights (--H = 0.54 slots in squad.module.css: the front row's head, top of
// the hair to the chin).
// The crop: mid-chest, this many head heights below the chin; less when a cut-out in the squad
// ends sooner, so every player is cut on the same line and none shows the image's bottom edge.
const CHEST = 1.25;
const CHEST_MIN = 0.7;
const HEADROOM = 0.1; // above the top of the head, in head heights
const BOX = 1.1; // a figure's width in slots: neighbours overlap by at most 10% of a slot
const STEP: Record<number, number> = { 1: 0, 2: 0.34, 3: 0.46 }; // rise per row, in head heights
const SCALE: Record<number, number[]> = { 1: [1], 2: [1, 0.86], 3: [1, 0.92, 0.86] }; // head size per row, front first
// Behind the front row a player answers the pointer only on their head and shoulders, so the
// faces showing between two heads belong to the row behind: 26%–74% across is the head, and the
// shoulders start a quarter of a head height under the chin.
const hitArea = (chest: number) => {
  const y = `${n(((HEADROOM + 1.25) / (HEADROOM + 1 + chest)) * 100)}%`;
  return `polygon(26% 0, 74% 0, 74% ${y}, 100% ${y}, 100% 100%, 0 100%, 0 ${y}, 26% ${y})`;
};
// A silhouette's "head frame": the head of the drawing in Silhouette below.
const SILHOUETTE: HeadFrame = { ratio: 1, top: 0.16, chin: 0.5, cx: 0.5, measured: true };

const VARIANTS: { key: PhotoVariant; tag: "p" | "m" | "w" }[] = [
  { key: "phone", tag: "p" },
  { key: "mid", tag: "m" },
  { key: "wide", tag: "w" },
];

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Spot = { x: number; t: number; k: number; z: number; d: number; hit: string };
type Riser = { row: number; x: number; w: number; y: number };

/** One screen size's arrangement, as numbers for CSS custom properties. */
function arrange(players: SheetPerson[], variant: PhotoVariant, chest: number) {
  const layout = squadPhotoLayout(players, variant);
  const rows = layout.counts.length;
  const step = STEP[rows] ?? STEP[3];
  const scale = SCALE[rows] ?? SCALE[3];
  const spots = new Map<string, Spot>();
  for (const s of layout.spots) {
    spots.set(s.person.id, {
      x: s.x,
      t: -s.row * step,
      k: scale[s.row],
      // Front row on top; within a row, the middle on top.
      z: (3 - s.row) * 100 - Math.round(Math.abs(s.x) * 4),
      d: rows > 1 ? s.row / (rows - 1) : 0,
      hit: s.row < rows - 1 ? hitArea(chest) : "none",
    });
  }
  const risers: Riser[] = layout.counts.map((count, r) => {
    const xs = layout.spots.filter((s) => s.row === r).map((s) => s.x);
    return { row: r, x: (Math.min(...xs) + Math.max(...xs)) / 2, w: count + 0.1, y: -r * step + scale[r] * (1 + chest) };
  });
  // From the top of the content to the front row's head, and the content's full height.
  const top = (rows - 1) * step + HEADROOM;
  return { layout, spots, risers, top, height: top + 1 + chest };
}

const n = (v: number) => Number(v.toFixed(4));

/** Where the person's head is in their image, so every head can be drawn the same size. */
function headOf(p: SheetPerson, heads: Record<string, HeadFrame>): HeadFrame | null {
  if (!p.photo) return SILHOUETTE;
  if (!p.frame) return null; // a regular photo: drawn as an arch
  const head = heads[p.photo];
  if (head) return head;
  // No head measured: the top third of the person in the cut-out.
  const f = p.frame;
  return { ratio: f.ratio, top: f.y, chin: f.y + f.h * 0.3, cx: f.x + f.w / 2, measured: false };
}

/** Where to crop: as low as mid-chest, but above the bottom edge of every cut-out in the squad. */
function cropLine(players: SheetPerson[], heads: Record<string, HeadFrame>) {
  let chest = CHEST;
  for (const p of players) {
    const head = p.photo && p.frame ? headOf(p, heads) : null;
    if (!head) continue;
    // The image's bottom edge, in head heights below the chin (less a little for the fade).
    chest = Math.min(chest, (1 - head.top) / Math.max(0.08, head.chin - head.top) - 1 - 0.04);
  }
  return Math.max(CHEST_MIN, chest);
}

/** The person, drawn so their head is one head height tall with its top at the box's headroom line. */
function Figure({ p, head, priority }: { p: SheetPerson; head: HeadFrame | null; priority: boolean }) {
  if (!head) {
    // A regular photo (no transparent cut-out yet): an arch around head and shoulders.
    return (
      <span
        className="absolute bottom-0 block overflow-hidden rounded-t-full border border-white/10 bg-[#13312d]"
        style={{ left: "calc(50% - var(--H) * var(--k) * 0.85)", width: "calc(var(--H) * var(--k) * 1.7)", top: `calc(var(--H) * var(--k) * ${HEADROOM / 2})` }}
      >
        {p.photo && <Image src={p.photo} alt="" fill sizes="180px" priority={priority} loading={priority ? undefined : "lazy"} className="select-none object-cover" style={{ objectPosition: "50% 20%" }} draggable={false} />}
      </span>
    );
  }
  const a = 1 / Math.max(0.08, head.chin - head.top); // image heights per head height
  const style = {
    height: `calc(var(--H) * var(--k) * ${n(a)})`,
    width: `calc(var(--H) * var(--k) * ${n(a * head.ratio)})`,
    top: `calc(var(--H) * var(--k) * ${n(HEADROOM - head.top * a)})`,
    left: `calc(50% - var(--H) * var(--k) * ${n(a * head.ratio * head.cx)})`,
  } as CSSProperties;
  if (!p.photo) {
    return (
      <span className="absolute block" style={style}>
        <Silhouette />
      </span>
    );
  }
  // Drawn at most about 100px of head: the image is a·ratio head heights wide.
  return (
    <span className="absolute block" style={style}>
      <Image src={p.photo} alt="" fill sizes={`${Math.ceil(100 * a * head.ratio)}px`} priority={priority} loading={priority ? undefined : "lazy"} draggable={false} className="select-none object-contain" />
    </span>
  );
}

function Silhouette() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 h-full w-full">
      <circle cx="50" cy="33" r="17" fill="#1b4540" />
      <path d="M12 100 C12 72 28 56 50 56 C72 56 88 72 88 100 Z" fill="#1b4540" />
    </svg>
  );
}

/** "C" / "VC" worn like an armband on the player's left shoulder (the viewer's right). */
function Armband({ p }: { p: SheetPerson }) {
  if (!p.captain) return null;
  return (
    <span
      aria-hidden
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2 -rotate-[8deg] rounded-[3px] border border-[#3fcfca] bg-[#0b1a18]/85 px-[5px] py-px font-mono text-[10px] font-bold leading-[14px] tracking-[0.06em] text-[#3fcfca] shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
      style={{ left: "calc(50% + var(--H) * var(--k) * 0.78)", top: `calc(var(--H) * var(--k) * ${HEADROOM + 1.6})` }}
    >
      {p.captain}
    </span>
  );
}

/**
 * "The squad photo": every player together, like the official team photograph, on a dark
 * stadium stage. One row up to 7 players, two from 8 (6 + 7 for 13), three from 15, the front
 * row largest with the captain in its centre. Every row stands half a slot off the row in front,
 * so each face shows between two heads; heads are one size per row (front 100%, middle 92%,
 * back 86%), on one eye line, cropped at mid-chest. Rows further back are a little darker and
 * softer, each on its own riser.
 *
 * Hover (or focus) lifts a player 6px, dims the rest and shows one name plate under the front
 * row. Tab goes front row left to right, then the rows behind. When the slots would be under
 * 120px (phones, narrow tablets) the photo scrolls sideways, opening on the captain.
 */
export function SquadPhoto({ players, heads }: { players: SheetPerson[]; heads: Record<string, HeadFrame> }) {
  const { open } = useRoster();
  const reduce = Boolean(useReducedMotion());
  const chest = useMemo(() => cropLine(players, heads), [players, heads]);
  const all = useMemo(() => VARIANTS.map((v) => ({ ...v, ...arrange(players, v.key, chest) })), [players, chest]);
  const wide = all[2];
  // Tab and reading order: the wide layout's, front row left to right, then the rows behind.
  const order = wide.layout.spots;
  const captain = order.find((s) => s.person.captain === "C")?.person ?? null;
  // The rise-in, from the centre outward, front row first at each distance; the three front-row
  // players nearest the centre load first.
  const rise = useMemo(() => {
    const sorted = [...order].sort((a, b) => Math.abs(a.x) - Math.abs(b.x) || a.row - b.row);
    return new Map(sorted.map((s, i) => [s.person.id, i]));
  }, [order]);
  const lead = useMemo(() => new Set(order.filter((s) => s.row === 0).sort((a, b) => Math.abs(a.x) - Math.abs(b.x)).slice(0, 3).map((s) => s.person.id)), [order]);

  const scroller = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const leaveTimer = useRef<number | undefined>(undefined);

  // `active`: hovered or focused (dims the rest). `centred`: when the photo scrolls, the front-row player in the middle.
  const [active, setActive] = useState<string | null>(null);
  const [centred, setCentred] = useState<string | null>(null);
  const [scrolls, setScrolls] = useState(false);
  const [plateX, setPlateX] = useState<number | null>(null);
  const plateFor = active ?? (scrolls ? centred : null);
  const plated = players.find((p) => p.id === plateFor) ?? null;

  const activate = (id: string) => {
    window.clearTimeout(leaveTimer.current);
    setActive(id);
  };
  // A short grace period, so moving from one figure to the next doesn't blink.
  const deactivate = (id: string) => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setActive((a) => (a === id ? null : a)), 70);
  };
  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  // Does the photo scroll at this width? If it does, open with the captain in the middle.
  useIsoLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let was = false;
    const check = () => {
      const now = el.scrollWidth > el.clientWidth + 1;
      setScrolls(now);
      if (now && !was) {
        const target = (captain && buttons.current.get(captain.id)) || null;
        if (target) {
          const b = target.getBoundingClientRect();
          const box = el.getBoundingClientRect();
          el.scrollLeft += b.left + b.width / 2 - (box.left + box.width / 2);
        } else el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      }
      was = now;
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [captain]);

  // While the photo scrolls, the plate names the front-row player nearest the middle.
  useEffect(() => {
    const el = scroller.current;
    if (!el || !scrolls) return setCentred(null);
    let raf = 0;
    const measure = () => {
      raf = 0;
      const box = el.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      let best: { id: string; d: number } | null = null;
      for (const s of order) {
        const b = buttons.current.get(s.person.id)?.getBoundingClientRect();
        // Front row only: the li's z-index says which row it's in at this width.
        const li = buttons.current.get(s.person.id)?.parentElement;
        if (!b || !li || Number(getComputedStyle(li).zIndex) < 250) continue;
        const d = Math.abs(b.left + b.width / 2 - mid);
        if (!best || d < best.d) best = { id: s.person.id, d };
      }
      setCentred(best?.id ?? null);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
    };
  }, [order, scrolls]);

  // The plate sits under the front row, below the named player, kept inside the stage.
  useIsoLayoutEffect(() => {
    if (!plated) return;
    const btn = buttons.current.get(plated.id);
    const box = stage.current?.getBoundingClientRect();
    if (!btn || !box) return;
    const b = btn.getBoundingClientRect();
    const half = (plateRef.current?.offsetWidth ?? 0) / 2;
    const x = b.left + b.width / 2 - box.left;
    setPlateX(Math.max(half + 8, Math.min(box.width - half - 8, x)));
  }, [plated]);

  // Per screen size: the stage's numbers, and every player's place, as custom properties.
  const stageVars: Record<string, string> = { "--chest": String(n(chest)) };
  for (const v of all) {
    stageVars[`--span-${v.tag}`] = String(n(v.layout.span + BOX - 1));
    stageVars[`--top-${v.tag}`] = String(n(v.top));
    stageVars[`--ch-${v.tag}`] = String(n(v.height));
  }
  const spotVars = (id: string) => {
    const out: Record<string, string | number> = {};
    for (const v of all) {
      const s = v.spots.get(id);
      if (!s) continue;
      out[`--x-${v.tag}`] = n(s.x);
      out[`--t-${v.tag}`] = n(s.t);
      out[`--k-${v.tag}`] = n(s.k);
      out[`--z-${v.tag}`] = s.z;
      out[`--d-${v.tag}`] = n(s.d);
      out[`--hit-${v.tag}`] = s.hit;
    }
    return out;
  };

  return (
    <div className="mx-auto max-w-[1180px]">
      <div
        role="group"
        aria-label={`Squad photo: ${players.length} player${players.length === 1 ? "" : "s"}`}
        data-theme="dark"
        // No custom cursor ring or "View" bubble over the faces: the normal pointer.
        data-cursor="native"
        className={cn("relative overflow-hidden rounded-[20px] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)]", styles.stage, styles.photo)}
        style={stageVars as CSSProperties}
      >
        <div ref={scroller} className={cn("no-scrollbar overflow-x-auto overflow-y-hidden", scrolls && cn("snap-x snap-mandatory", styles.edges))}>
          <div ref={stage} className={cn("relative", styles.stageBox)} onPointerLeave={() => setActive(null)}>
            {/* Each row's riser: a faint chalk edge with a soft dark band under it. The front row's floor shadow. */}
            {all.map((v) => (
              <div key={v.tag} aria-hidden className={styles[`only-${v.tag}`]}>
                {v.risers.map((r) => (
                  <span key={r.row} className={styles.riser} style={{ "--rx": n(r.x - r.w / 2), "--rw": n(r.w), "--ry": n(r.y), zIndex: (3 - r.row) * 100 + 50 } as CSSProperties} />
                ))}
                {v.risers[0] && <span className={styles.floorShadow} style={{ "--rx": n(v.risers[0].x - v.risers[0].w / 2), "--rw": n(v.risers[0].w), "--ry": n(v.risers[0].y) } as CSSProperties} />}
              </div>
            ))}

            <ul aria-label="Front row first, left to right" className="absolute inset-0">
              {order.map((s) => {
                const p = s.person;
                const on = active === p.id;
                const dim = active !== null && !on;
                return (
                  <li
                    key={p.id}
                    data-player={p.slug}
                    className={cn("pointer-events-none transition-transform duration-200 ease-out", styles.fig)}
                    style={{ ...spotVars(p.id), ...(on ? { zIndex: 400 } : null), "--dim": dim ? 0.6 : 1, transform: on && !reduce ? "translateY(-6px)" : undefined } as CSSProperties}
                  >
                    <button
                      ref={(el) => {
                        if (el) buttons.current.set(p.id, el);
                        else buttons.current.delete(p.id);
                      }}
                      type="button"
                      aria-label={playerLabel(p)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && activate(p.id)}
                      onPointerLeave={(e) => e.pointerType === "mouse" && deactivate(p.id)}
                      onFocus={() => activate(p.id)}
                      onBlur={() => deactivate(p.id)}
                      onClick={(e) => open(p.slug, "hero", e.currentTarget)}
                      // The pointer goes through the box; only the hit area below takes it (keyboard focus is unaffected).
                      // Snap points for the scrolling photo: every player (a zero-size li can't be one).
                      className={cn("pointer-events-none absolute block snap-center rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3fcfca]", styles.box)}
                    >
                      <span aria-hidden className={cn("pointer-events-auto absolute inset-0 block", styles.hit)} />
                      <span aria-hidden className={cn("absolute inset-0 block overflow-hidden", styles.clip)}>
                        {/* The rise-in is CSS, so it plays from the server HTML; reduced motion turns it off there too. */}
                        <span className={cn("absolute inset-0 block", styles.rise)} style={{ "--i": rise.get(p.id) ?? 0 } as CSSProperties}>
                          <Figure p={p} head={headOf(p, heads)} priority={lead.has(p.id)} />
                        </span>
                      </span>
                      <Armband p={p} />
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* One name plate, under the front row. */}
            <div
              ref={plateRef}
              aria-hidden
              className={cn(
                "pointer-events-none absolute z-[500] flex w-max max-w-[min(92%,30rem)] -translate-x-1/2 items-baseline justify-center gap-x-2 whitespace-nowrap rounded-[10px] border border-[#3fcfca]/35 bg-[#0b1a18]/95 px-3 py-1 text-center shadow-[0_10px_24px_-12px_rgba(0,0,0,0.9)] transition-opacity duration-150",
                styles.plate,
                plated && plateX !== null ? "opacity-100" : "opacity-0",
              )}
              style={{ left: plateX ?? "50%" }}
            >
              {plated && (
                <>
                  <span className={cn(ANTON, "text-[15px] uppercase leading-[22px] tracking-[0.02em] text-[#f5f1e8]")}>
                    {plated.number && <span className="text-[#3fcfca]">#{plated.number} </span>}
                    {plated.name}
                  </span>
                  {plated.role && <span className="truncate text-[12px] text-[#f5f1e8]/70">· {plated.role}</span>}
                  {plated.captain && <span className="font-mono text-[10px] font-bold text-[#3fcfca]">({plated.captain === "C" ? "c" : "vc"})</span>}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* The caption names the rows shown at this width (the others are display: none). */}
      {all.map((v) => (
        <div key={v.tag} className={styles[`only-${v.tag}`]}>
          <Caption counts={v.layout.counts} spots={v.layout.spots} onOpen={(p, el) => open(p.slug, "hero", el)} />
        </div>
      ))}
    </div>
  );
}

const ROW_NAMES: Record<number, string[]> = { 1: ["Left to right"], 2: ["Front row (l–r)", "Back row (l–r)"], 3: ["Front row (l–r)", "Middle row (l–r)", "Back row (l–r)"] };

/** Like a newspaper's team-photo caption: "Back row (l–r): #10 …, … Front row (l–r): … (c) …". */
function Caption({ counts, spots, onOpen }: { counts: number[]; spots: { person: SheetPerson; row: number }[]; onOpen: (p: SheetPerson, el: HTMLElement) => void }) {
  const names = (row: number) =>
    spots
      .filter((s) => s.row === row)
      .map(({ person: p }, i) => (
        <Fragment key={p.id}>
          {i > 0 && ", "}
          {/* Out of the tab order: the photo above is the keyboard way in, and holds the same people. */}
          <button type="button" tabIndex={-1} onClick={(e) => onOpen(p, e.currentTarget)} className="text-left text-ink/80 underline-offset-[3px] hover:text-accent hover:underline">
            {p.number ? `#${p.number} ` : ""}
            {p.name}
          </button>
          {p.captain === "C" ? " (c)" : p.captain === "VC" ? " (vc)" : ""}
        </Fragment>
      ));
  const labels = ROW_NAMES[counts.length] ?? ROW_NAMES[3];
  // Read back to front, as a team photo's caption does.
  const rows = counts.map((_, r) => r).reverse();
  return (
    <p className="mt-4 font-mono text-[12px] leading-[1.75] text-ink/60">
      {rows.map((r, i) => (
        <Fragment key={r}>
          {i > 0 && " "}
          <span className="text-ink/80">{labels[r]}:</span> {names(r)}.
        </Fragment>
      ))}
    </p>
  );
}
