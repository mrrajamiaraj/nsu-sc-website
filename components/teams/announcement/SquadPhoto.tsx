"use client";

import Image from "next/image";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useReducedMotion } from "@/lib/motion";
import { ANTON } from "@/components/achievements/report/shared";
import { Cutout, Silhouette } from "@/components/teams/announcement/Cutout";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import { playerLabel, shoulderPoint, squadPhotoRows, type SheetPerson } from "@/lib/team-sheet";
import { cn } from "@/lib/utils";
import styles from "./squad.module.css";

// Layout of the photo, in units of --pw (one standing player's width).
const OVERLAP = 0.16; // neighbours overlap by 16% of their width
const FRONT_SCALE = 1.08; // the front row, when there are two
const CAPTAIN_SCALE = 1.12;
const RAISE = 0.14; // the back row stands this much of a figure higher than the front row
const RATIO = 3 / 4; // figure box, width / height
const FILL = 0.95; // how much of its box a cut-out's height fills
// px from the stage's bottom edge to the floor line (the name plate sits below it). The stage
// is this, plus the tallest figure, plus 24px of headroom (.stageBox in squad.module.css).
const FLOOR = 72;
// Below this the photo scrolls sideways (matches .sizing in squad.module.css).
const PHONE = "(max-width: 767px)";
// Where a front-row player answers the pointer when there's a back row: their head and
// shoulders, not the whole box, so the back-row faces showing between two heads are theirs.
const FRONT_HIT = "polygon(31% 0, 69% 0, 69% 34%, 97% 34%, 97% 100%, 3% 100%, 3% 34%, 31% 34%)";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Placed = {
  p: SheetPerson;
  row: "back" | "front";
  /** Centre, from the stage's centre line. */
  x: number;
  w: number;
  /** Feet above the floor line. */
  base: number;
  z: number;
  /** Order of the rise-in: centre first, outward. */
  rise: number;
  priority: boolean;
};

/** Centres of a row of figures that overlap their neighbours, the first at 0. */
function centres(widths: number[]) {
  const xs = [0];
  for (let i = 1; i < widths.length; i++) xs.push(xs[i - 1] + ((widths[i - 1] + widths[i]) / 2) * (1 - OVERLAP));
  return xs;
}

/**
 * Places every player. The front row is centred on the captain (or on its middle when there's
 * no captain). The back row stands in the gaps between the front row's players, so every face
 * shows between two heads; with as many players as the front row, the last one stands past its
 * right end.
 */
function placePlayers(players: SheetPerson[]) {
  const { back, front } = squadPhotoRows(players);
  const two = back.length > 0;
  const fw = front.map((p) => (two ? FRONT_SCALE : 1) * (p.captain === "C" ? CAPTAIN_SCALE : 1));
  const raw = centres(fw);
  const c = front.findIndex((p) => p.captain === "C");
  const shift = c >= 0 ? raw[c] : (raw[0] + raw[raw.length - 1]) / 2;
  const fx = raw.map((x) => x - shift);

  const slots: number[] = [];
  for (let i = 0; i < fx.length - 1; i++) slots.push((fx[i] + fx[i + 1]) / 2);
  while (slots.length < back.length) {
    const last = slots[slots.length - 1] ?? fx[fx.length - 1];
    slots.push(last + FRONT_SCALE * (1 - OVERLAP));
  }
  // Fewer back-row players than gaps can't happen (front = ceil(n / 2)), but stay centred if so.
  const skip = Math.floor((slots.length - back.length) / 2);

  const placed: Omit<Placed, "rise" | "priority">[] = [
    ...back.map((p, i) => {
      const x = slots[i + skip];
      return { p, row: "back" as const, x, w: 1, base: RAISE / RATIO, z: 40 - Math.round(Math.abs(x) * 3) };
    }),
    ...front.map((p, i) => ({ p, row: "front" as const, x: fx[i], w: fw[i], base: 0, z: 90 - Math.round(Math.abs(fx[i]) * 3) })),
  ];
  // Rise-in order: nearest the centre first, the front row before the back row at each distance.
  const order = [...placed].sort((a, b) => Math.abs(a.x) - Math.abs(b.x) || (a.row === "front" ? -1 : 1));
  // Image priority: the three front-row players nearest the centre (the first thing on screen).
  const lead = new Set(order.filter((s) => s.row === "front").slice(0, 3).map((s) => s.p.id));
  const all: Placed[] = placed.map((s) => ({ ...s, rise: order.indexOf(s), priority: lead.has(s.p.id) }));

  const span = 2 * Math.max(...all.map((s) => Math.abs(s.x) + s.w / 2)) + 0.08;
  const tall = Math.max(...all.map((s) => s.base + s.w / RATIO));
  return { back: all.filter((s) => s.row === "back"), front: all.filter((s) => s.row === "front"), span, tall, two };
}

/** The person in their figure box: a cut-out standing on the floor, an arched photo, or a silhouette. */
function Figure({ s }: { s: Placed }) {
  const { p } = s;
  // The drawn image is about 2.3 figure widths wide (cut-outs are landscape files).
  const sizes = `(min-width: 768px) ${Math.ceil(s.w * 210 * 2.3)}px, ${Math.ceil(s.w * 116 * 2.3)}px`;
  if (!p.photo) return <Silhouette className="h-[86%]" />;
  if (!p.frame) {
    // A regular photo (no transparent cut-out yet): an arch the height of a figure.
    return (
      <span className="absolute inset-x-[10%] bottom-0 top-[8%] block overflow-hidden rounded-t-full border border-white/10 bg-[#13312d]">
        <Image src={p.photo} alt="" fill sizes={sizes} priority={s.priority} loading={s.priority ? undefined : "lazy"} className="select-none object-cover" style={{ objectPosition: "50% 20%" }} draggable={false} />
      </span>
    );
  }
  // The mask box reaches 40% past the figure on the top and sides (a raised arm) and fades at the floor.
  return (
    <span className={cn("absolute -left-[40%] -right-[40%] -top-[40%] bottom-0 block", styles.fade)}>
      <span className="absolute left-[22.22%] top-[28.57%] block h-[71.43%] w-[55.56%]">
        <Cutout person={p} boxRatio={RATIO} fill={FILL} sizes={sizes} priority={s.priority} />
      </span>
    </span>
  );
}

/** "C" / "VC" worn like an armband on the player's left shoulder. */
function Armband({ p }: { p: SheetPerson }) {
  if (!p.captain) return null;
  const at = !p.photo ? { x: 0.74, y: 0.62 } : !p.frame ? { x: 0.8, y: 0.4 } : shoulderPoint(p.frame, RATIO, FILL);
  return (
    <span
      aria-hidden
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2 -rotate-[8deg] rounded-[3px] border border-[#3fcfca] bg-[#0b1a18]/85 px-[5px] py-px font-mono text-[10px] font-bold leading-[14px] tracking-[0.06em] text-[#3fcfca] shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
      style={{ left: `${at.x * 100}%`, top: `${at.y * 100}%` }}
    >
      {p.captain}
    </span>
  );
}

/**
 * "The squad photo": every player of the squad together, like the official team photograph,
 * on a dark stadium stage. Up to 9 in one row; from 10, a back row standing in the gaps and a
 * slightly larger front row 14% lower, the captain (12% larger, with an armband) in its centre.
 * Hover (or focus) lifts a player, dims the rest and shows one name plate under the photo, at
 * their feet. Phones: the photo scrolls sideways, opening on the captain, and the plate names
 * whoever is in the middle. A newspaper-style caption lists everyone, row by row.
 *
 * The figures are one list per row, with one tab stop for the whole photo: arrow keys move
 * between players (↑/↓ change rows), Enter opens a profile.
 */
export function SquadPhoto({ players }: { players: SheetPerson[] }) {
  const { open } = useRoster();
  const reduce = Boolean(useReducedMotion());
  const { back, front, span, tall, two } = useMemo(() => placePlayers(players), [players]);
  const flat = useMemo(() => [...back, ...front], [back, front]);
  const captainAt = Math.max(0, flat.findIndex((s) => s.p.captain === "C"));

  const scroller = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const leaveTimer = useRef<number | undefined>(undefined);

  // `active`: hovered or focused (dims the rest). `centred`: phones, the player in the middle of the scroll.
  const [active, setActive] = useState<string | null>(null);
  const [centred, setCentred] = useState<string | null>(null);
  const [tab, setTab] = useState(captainAt);
  const [plateX, setPlateX] = useState<number | null>(null);
  const plateFor = active ?? centred;
  const plated = flat.find((s) => s.p.id === plateFor) ?? null;

  const activate = (id: string) => {
    window.clearTimeout(leaveTimer.current);
    setActive(id);
  };
  // A short grace period, so moving from one overlapping figure to the next doesn't blink.
  const deactivate = (id: string) => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setActive((a) => (a === id ? null : a)), 70);
  };
  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  // Phones: open with the captain in the middle (the captain stands at the photo's centre).
  // (Wider screens never scroll; there scrollWidth only counts the cut-outs' raised arms.)
  useIsoLayoutEffect(() => {
    const el = scroller.current;
    if (el && window.matchMedia(PHONE).matches) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, [span]);

  // Phones: the plate names the front-row player nearest the middle while the photo scrolls.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const phone = window.matchMedia(PHONE);
    let raf = 0;
    const measure = () => {
      raf = 0;
      if (!phone.matches) return setCentred(null);
      const box = el.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      let best: { id: string; d: number } | null = null;
      for (const s of front) {
        const b = buttons.current.get(s.p.id)?.getBoundingClientRect();
        if (!b) continue;
        const d = Math.abs(b.left + b.width / 2 - mid);
        if (!best || d < best.d) best = { id: s.p.id, d };
      }
      setCentred(best?.id ?? null);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    el.addEventListener("scroll", onScroll, { passive: true });
    phone.addEventListener("change", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      phone.removeEventListener("change", onScroll);
    };
  }, [front]);

  // The plate stands under the player's feet, kept inside the stage.
  useIsoLayoutEffect(() => {
    if (!plated) return;
    const btn = buttons.current.get(plated.p.id);
    const box = stage.current?.getBoundingClientRect();
    if (!btn || !box) return;
    const b = btn.getBoundingClientRect();
    const half = (plateRef.current?.offsetWidth ?? 0) / 2;
    const x = b.left + b.width / 2 - box.left;
    setPlateX(Math.max(half + 8, Math.min(box.width - half - 8, x)));
  }, [plated]);

  const move = (to: number) => {
    const next = flat[Math.max(0, Math.min(flat.length - 1, to))];
    if (!next) return;
    setTab(flat.indexOf(next));
    buttons.current.get(next.p.id)?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = flat.findIndex((s) => buttons.current.get(s.p.id) === document.activeElement);
    if (i < 0) return;
    const here = flat[i];
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") move(i + (e.key === "ArrowRight" ? 1 : -1));
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(flat.length - 1);
    else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && two) {
      // The nearest player in the other row.
      const other = here.row === "front" ? back : front;
      if ((e.key === "ArrowUp") !== (here.row === "front")) return;
      const near = other.reduce((a, b) => (Math.abs(b.x - here.x) < Math.abs(a.x - here.x) ? b : a));
      move(flat.indexOf(near));
    } else return;
    e.preventDefault();
  };

  const figure = (s: Placed) => {
    const i = flat.indexOf(s);
    const on = active === s.p.id;
    const dim = active !== null && !on;
    return (
      <li
        key={s.p.id}
        data-player={s.p.slug}
        // pointer-events-none: only each button's hit area takes the pointer (see FRONT_HIT).
        className={cn("pointer-events-none absolute transition-[opacity,transform] duration-200 ease-out", s.row === "front" && "snap-center")}
        style={{
          left: `calc(50% + var(--pw) * ${(s.x - s.w / 2).toFixed(4)})`,
          bottom: `calc(${FLOOR}px + var(--pw) * ${s.base.toFixed(4)})`,
          width: `calc(var(--pw) * ${s.w.toFixed(4)})`,
          zIndex: on ? 120 : s.z,
          opacity: dim ? 0.55 : 1,
          transform: on && !reduce ? "translateY(-6px)" : undefined,
        }}
      >
        {/* Soft shadow on the floor under the feet (the front row's is on the stage floor). */}
        {s.row === "front" && <span aria-hidden className={cn("pointer-events-none absolute bottom-0 left-1/2 h-[16%] w-[92%] -translate-x-1/2 translate-y-1/2", styles.floorShadow)} />}
        <button
          ref={(el) => {
            if (el) buttons.current.set(s.p.id, el);
            else buttons.current.delete(s.p.id);
          }}
          type="button"
          tabIndex={i === tab ? 0 : -1}
          aria-label={playerLabel(s.p)}
          onPointerEnter={(e) => e.pointerType === "mouse" && activate(s.p.id)}
          onPointerLeave={(e) => e.pointerType === "mouse" && deactivate(s.p.id)}
          onFocus={() => {
            setTab(i);
            activate(s.p.id);
          }}
          onBlur={() => deactivate(s.p.id)}
          onClick={(e) => open(s.p.slug, "hero", e.currentTarget)}
          // The pointer goes through the box; only the hit area below takes it (keyboard focus is unaffected).
          className="pointer-events-none relative block aspect-[3/4] w-full"
        >
          <span aria-hidden className={cn("pointer-events-auto absolute inset-0 block", styles.hit)} style={s.row === "front" && two ? { clipPath: FRONT_HIT } : undefined} />
          <span aria-hidden className={cn("absolute inset-0 block", styles.floorClip)}>
            {/* The rise-in is CSS, so it plays from the server HTML; reduced motion turns it off there too. */}
            <span className={cn("absolute inset-0 block", styles.rise)} style={{ "--i": s.rise } as CSSProperties}>
              <Figure s={s} />
              <Armband p={s.p} />
            </span>
          </span>
        </button>
      </li>
    );
  };

  return (
    <div>
      <div
        role="group"
        aria-label={`Squad photo: ${players.length} player${players.length === 1 ? "" : "s"}`}
        aria-describedby="squad-photo-keys"
        onKeyDown={onKeyDown}
        data-theme="dark"
        // No custom cursor ring or "View" bubble over the faces: the normal pointer.
        data-cursor="native"
        className={cn("relative overflow-hidden rounded-[20px] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)]", styles.stage, styles.sizing)}
        style={{ "--span": span.toFixed(3), "--tall": tall.toFixed(3), "--pw-max": two ? "200px" : "210px" } as CSSProperties}
      >
        <p id="squad-photo-keys" className="sr-only">
          Arrow keys move between players{two ? ", up and down change rows" : ""}. Enter opens a profile.
        </p>
        <div ref={scroller} className={cn("no-scrollbar snap-x snap-mandatory overflow-x-auto overflow-y-hidden md:snap-none md:overflow-visible", styles.scroller)}>
          <div ref={stage} className={cn("relative", styles.stageBox)} onPointerLeave={() => setActive(null)}>
            {/* The floor: a faint line where the front row stands, darker below it. */}
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-b from-black/0 to-black/25" style={{ height: FLOOR }} />
            <span aria-hidden className="pointer-events-none absolute inset-x-[4%] h-px bg-[#f5f1e8]/10" style={{ bottom: FLOOR }} />

            {two ? (
              <>
                <ul aria-label="Back row, left to right" className="absolute inset-0">
                  {back.map(figure)}
                </ul>
                <ul aria-label="Front row, left to right" className="absolute inset-0">
                  {front.map(figure)}
                </ul>
              </>
            ) : (
              <ul aria-label="Left to right" className="absolute inset-0">
                {front.map(figure)}
              </ul>
            )}

            {/* One name plate, under the feet of the player it names. */}
            <div
              ref={plateRef}
              aria-hidden
              className={cn(
                "pointer-events-none absolute bottom-[14px] z-[130] flex w-max max-w-[min(92%,28rem)] -translate-x-1/2 flex-wrap items-baseline justify-center gap-x-2 gap-y-0.5 rounded-[14px] border border-[#3fcfca]/35 bg-[#0b1a18]/95 px-4 py-2 text-center shadow-[0_10px_24px_-12px_rgba(0,0,0,0.9)] transition-opacity duration-150",
                plated && plateX !== null ? "opacity-100" : "opacity-0",
              )}
              style={{ left: plateX ?? "50%" }}
            >
              {plated && (
                <>
                  {plated.p.number && <span className="font-mono text-[12px] font-bold text-[#3fcfca]">#{plated.p.number}</span>}
                  <span className={cn(ANTON, "text-[15px] leading-none text-[#f5f1e8]")}>{plated.p.name}</span>
                  {plated.p.role && <span className="text-[12px] text-[#f5f1e8]/70">· {plated.p.role}</span>}
                  {plated.p.captain && <span className="font-mono text-[10px] font-bold text-[#3fcfca]">({plated.p.captain === "C" ? "c" : "vc"})</span>}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <Caption back={back} front={front} two={two} onOpen={(p, el) => open(p.slug, "hero", el)} />
    </div>
  );
}

/** Like a newspaper's team-photo caption: "Back row (l–r): #10 …, … Front row (l–r): … (c) …". */
function Caption({ back, front, two, onOpen }: { back: Placed[]; front: Placed[]; two: boolean; onOpen: (p: SheetPerson, el: HTMLElement) => void }) {
  const names = (row: Placed[]) =>
    row.map(({ p }, i) => (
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
  return (
    <p className="mt-4 font-mono text-[12px] leading-[1.75] text-ink/60">
      {two ? (
        <>
          <span className="text-ink/80">Back row (l–r):</span> {names(back)}. <span className="text-ink/80">Front row (l–r):</span> {names(front)}.
        </>
      ) : (
        <>
          <span className="text-ink/80">Left to right:</span> {names(front)}.
        </>
      )}
    </p>
  );
}
