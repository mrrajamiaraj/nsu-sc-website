"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowLeft, ArrowRight, Trophy } from "lucide-react";
import { askForUpdate } from "@/components/alumni/relay/shared";
import { Cutout, Silhouette, initials } from "@/components/teams/announcement/Cutout";
import { EASE } from "@/components/teams/squad-select/shared";
import type { RelayPanel, RelayPerson } from "@/lib/alumni-relay";
import { portraitStyle } from "@/lib/portrait";
import { cn } from "@/lib/utils";

export type OpenPerson = (person: RelayPerson, from: "lineup" | "grid" | "list" | "strip", el: HTMLElement | null) => void;

// Figure height relative to the president, by rank position (0 = president, then pairs).
const STEP = (k: number) => (k === 0 ? 1 : k <= 2 ? 0.9 : k <= 4 ? 0.82 : k <= 6 ? 0.75 : 0.7);
const OVERLAP = 0.18;

/** President in the centre; rank 2 to the right, 3 to the left, 4 right, 5 left, and so on. */
function arrange(ranked: RelayPerson[]) {
  const left: { p: RelayPerson; k: number }[] = [];
  const right: { p: RelayPerson; k: number }[] = [];
  ranked.slice(1).forEach((p, i) => (i % 2 === 0 ? right : left).push({ p, k: i + 1 }));
  return ranked.length ? [...left.reverse(), { p: ranked[0], k: 0 }, ...right] : [];
}

// "Now: …" card over a hovered person, or an invitation to fill it in.
export function NowCard({ person }: { person: RelayPerson }) {
  return (
    <span className="block w-max max-w-[17rem] rounded-lg border border-hi/15 bg-shade px-3 py-2 text-left text-[13px] leading-snug shadow-[0_14px_28px_-12px_rgba(0,0,0,0.8)]">
      {person.now ? (
        <>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">Now</span>
          <span className="block text-ink">{person.now}</span>
        </>
      ) : (
        <span className="block text-ink/75">
          Where are they now? <span className="font-semibold text-accent">Help us update →</span>
        </span>
      )}
    </span>
  );
}

const FADE_GRADIENT = "linear-gradient(to bottom, #000 92.5%, transparent 100%)";
const FADE: CSSProperties = { maskImage: FADE_GRADIENT, WebkitMaskImage: FADE_GRADIENT };

/**
 * The "Now" card for the hovered person: centred just above the head (12% down the figure,
 * 6.7% once it scales to 1.06), nudged sideways to stay inside the stage, and moved beside the
 * head when there isn't room above it.
 */
function NowBubble({ person, stage }: { person: RelayPerson; stage: RefObject<HTMLDivElement> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ mode: "above" | "left" | "right"; dx: number }>({ mode: "above", dx: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    const box = stage.current?.getBoundingClientRect();
    const slot = el?.parentElement?.getBoundingClientRect();
    if (!el || !box || !slot) return;
    const r = el.getBoundingClientRect();
    if (r.top < box.top + 8) {
      setPlace({ mode: slot.left + slot.width / 2 < box.left + box.width / 2 ? "right" : "left", dx: 0 });
    } else {
      setPlace({ mode: "above", dx: Math.max(0, box.left + 8 - r.left) + Math.min(0, box.right - 8 - r.right) });
    }
  }, [stage]);
  return (
    <div
      ref={ref}
      aria-hidden
      data-now-bubble={place.mode}
      className={cn(
        "pointer-events-none absolute z-10",
        place.mode === "above" && "bottom-[calc(93.5%+10px)] left-1/2",
        place.mode === "right" && "left-[74%] top-[4%]",
        place.mode === "left" && "right-[74%] top-[4%]",
      )}
      style={place.mode === "above" ? { transform: `translateX(calc(-50% + ${place.dx}px))` } : undefined}
    >
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.18 }}>
        <NowCard person={person} />
      </motion.div>
    </div>
  );
}

/**
 * A standing figure: the cut-out cropped by the shared rule (head top 12% down), clipped only
 * at the floor so the bust meets it. No photo: a silhouette with initials.
 */
// `lead`: the president, the line-up's main image. Only that one loads at high priority; the
// rest load normally (and not at all in the layout a phone or desktop isn't showing).
export function Figure({ person, sizes, lead = false }: { person: RelayPerson; sizes: string; lead?: boolean }) {
  if (!person.photo) {
    return (
      <span className="absolute inset-0 block">
        <Silhouette className="h-[92%]" />
        <span aria-hidden className="absolute inset-x-0 top-[42%] text-center font-display text-[24px] font-extrabold text-ink/50">
          {initials(person.name)}
        </span>
      </span>
    );
  }
  const style = portraitStyle(person.head, null, 0.75, 1);
  // The mask box reaches 60% past the figure on the top and sides (hair and shoulders may
  // overflow there) and stops at the floor. Its gradient fades the cut-out's flat bottom edge
  // over the figure's last 12% (88% of the figure = 92.5% of this taller box).
  return (
    <span aria-hidden className="absolute -left-[60%] -right-[60%] -top-[60%] bottom-0 block" style={FADE}>
      <span className="absolute left-[27.2727%] top-[37.5%] block h-[62.5%] w-[45.4545%]">
        {style ? (
          <span className="absolute block" style={style.box}>
            <Image src={person.photo} alt="" fill sizes={sizes} priority={lead} loading={lead ? undefined : "lazy"} className="select-none" style={style.img} draggable={false} />
          </span>
        ) : (
          <Cutout person={person} boxRatio={0.75} fill={0.95} sizes={sizes} priority={lead} />
        )}
      </span>
    </span>
  );
}

// ---- Desktop: the line-up on a spotlit stage. President centre and tallest; everyone shares
// the floor; each name sits under its own figure.

function LineUp({ people, dir, onOpen }: { people: RelayPerson[]; dir: number; onOpen: OpenPerson }) {
  const reduce = Boolean(useReducedMotion());
  const [active, setActive] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const slots = arrange(people);
  const n = slots.length;
  const centre = slots.findIndex((s) => s.k === 0);
  // With an even number behind the president one side is longer; a spacer on the short side
  // keeps the president exactly in the middle.
  // Lay the row out in president-widths: each figure overlaps the one before by 18% of its own width.
  let edge = 0;
  let mid = 0;
  slots.forEach((s, i) => {
    const w = STEP(s.k);
    const start = i === 0 ? 0 : edge - w * OVERLAP;
    if (i === centre) mid = start + w / 2;
    edge = start + w;
  });
  const leftUnits = mid;
  const rightUnits = edge - mid;
  const pad = Math.abs(leftUnits - rightUnits);
  // The president's width (pw) so the whole row and the spacer fit.
  const units = edge + pad;
  const vars = { "--pw": `min(230px, calc((100cqw - 48px) / ${units.toFixed(3)}))` } as CSSProperties;

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    e.stopPropagation(); // ←/→ here moves along the line-up, not between panels
    const next = Math.max(0, Math.min(n - 1, (active ?? centre) + (e.key === "ArrowRight" ? 1 : -1)));
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="[container-type:inline-size]">
      <div ref={stage} style={vars} onPointerLeave={() => setActive(null)} className="relative rounded-xl bg-surface pb-[84px]">
        {/* Spotlight above the president; the floor fades the busts in. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-xl bg-[radial-gradient(ellipse_32%_80%_at_50%_0%,rgba(245,241,232,0.13),transparent_72%)]" />
        <ul aria-label="Executive committee" onKeyDown={onKey} className="relative flex items-end justify-center px-6 pt-[calc(40px+56px)]" style={{ height: "calc(var(--pw) * 4 / 3 + 96px)" }}>
          {leftUnits < rightUnits && <li aria-hidden className="shrink-0" style={{ width: `calc(var(--pw) * ${pad.toFixed(3)})` }} />}
          {slots.map(({ p, k }, i) => {
            const s = STEP(k);
            const isActive = active === i;
            const dimmed = active !== null && !isActive;
            const distance = Math.abs(i - centre);
            const width = `calc(var(--pw) * ${s})`;
            return (
              <li key={p.id} className="relative shrink-0" style={{ width, marginLeft: i === 0 ? 0 : `calc(var(--pw) * ${s} * -${OVERLAP})`, zIndex: isActive ? 100 : 50 - distance * 2 }}>
                <motion.div
                  custom={dir}
                  variants={{
                    in: (dir: number) => ({ opacity: 0, x: reduce ? 0 : 90 * dir }),
                    shown: { opacity: 1, x: 0, transition: reduce ? { duration: 0.15 } : { duration: 0.45, ease: EASE, delay: Math.ceil(k / 2) * 0.06 } },
                  }}
                >
                  <motion.button
                    ref={(el) => {
                      refs.current[i] = el;
                    }}
                    type="button"
                    data-cursor="view"
                    tabIndex={k === 0 ? 0 : -1}
                    aria-label={`${p.name}, ${p.role}`}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    onClick={(e) => onOpen(p, "lineup", e.currentTarget)}
                    // Grows from the feet, so nobody leaves the stage line.
                    style={{ originY: 1 }}
                    animate={{ scale: isActive && !reduce ? 1.06 : 1, opacity: dimmed ? 0.5 : 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 26 }}
                    className="relative block aspect-[3/4] w-full"
                  >
                    <motion.span layoutId={`alum-${p.slug}`} className="absolute inset-0 block">
                      <Figure person={p} lead={k === 0} sizes="(min-width: 1024px) 420px, 300px" />
                    </motion.span>
                  </motion.button>
                </motion.div>

                {/* "Now" right above this person's head. */}
                <AnimatePresence>{isActive && <NowBubble person={p} stage={stage} />}</AnimatePresence>

                {/* Name and role under the figure, centred on it, sized by the same step. */}
                <div
                  aria-hidden
                  className={cn("absolute left-1/2 top-full mt-3 -translate-x-1/2 text-center transition-opacity duration-200", dimmed && "opacity-50")}
                  style={{ width: `calc(var(--pw) * ${s} * ${1 - OVERLAP})` }}
                >
                  <span className={cn("block font-display font-extrabold uppercase leading-[1.02]", isActive ? "text-accent" : "text-ink")} style={{ fontSize: k === 0 ? 22 : Math.round(18 * Math.max(0.85, s / 0.9)) }}>
                    {p.name}
                  </span>
                  <span className="mt-1 block text-ink/60" style={{ fontSize: k === 0 ? 13 : 12 }}>
                    {p.role}
                  </span>
                </div>
              </li>
            );
          })}
          {rightUnits < leftUnits && <li aria-hidden className="shrink-0" style={{ width: `calc(var(--pw) * ${pad.toFixed(3)})` }} />}
        </ul>
        {/* Floor. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[84px] h-16 bg-gradient-to-t from-surface to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-6 bottom-[84px] h-px bg-ink/10" />
      </div>
    </div>
  );
}

// ---- Phones: a swipe row in line-up order, starting on the president. Tap shows name, role
// and "now"; tap again opens the profile.

function SwipeRow({ people, onOpen }: { people: RelayPerson[]; onOpen: OpenPerson }) {
  const slots = arrange(people);
  const [active, setActive] = useState(people[0]?.id ?? null);
  const current = people.find((p) => p.id === active);
  const list = useRef<HTMLUListElement>(null);
  const items = useRef<Record<string, HTMLButtonElement | null>>({});
  useEffect(() => {
    const el = items.current[people[0]?.id ?? ""];
    const ul = list.current;
    if (el && ul) ul.scrollLeft = el.offsetLeft - ul.clientWidth / 2 + el.offsetWidth / 2;
  }, [people]);
  return (
    <div className="rounded-xl bg-surface pb-5">
      <ul ref={list} aria-label="Executive committee" className="no-scrollbar flex snap-x snap-mandatory items-end gap-1 overflow-x-auto px-[calc(50%-60px)] pt-6">
        {slots.map(({ p, k }) => (
          <li key={p.id} className="shrink-0 snap-center">
            <button
              ref={(el) => {
                items.current[p.id] = el;
              }}
              type="button"
              aria-label={`${p.name}, ${p.role}`}
              aria-pressed={active === p.id}
              onClick={(e) => (active === p.id ? onOpen(p, "lineup", e.currentTarget) : setActive(p.id))}
              className={cn("relative block aspect-[3/4] transition-opacity", active === p.id ? "opacity-100" : "opacity-55")}
              style={{ width: 120 * STEP(k) }}
            >
              <Figure person={p} sizes="200px" />
            </button>
          </li>
        ))}
      </ul>
      {current && (
        <div className="mt-3 flex flex-col items-center gap-2 px-4 text-center" aria-live="polite">
          <span className="font-display text-[22px] font-extrabold uppercase leading-none text-ink">{current.name}</span>
          <span className="text-[13px] text-ink/60">{current.role} · tap again for the profile</span>
          <NowCard person={current} />
        </div>
      )}
    </div>
  );
}

// ---- Sub-executives: alumni cards in full colour, all the same size, "Now" inside the card.

/**
 * The card's picture and text. Sits inside a 3:4 box that has the `group` class (hover and
 * focus lift it); the admin's live card shows it on its own.
 */
export function AlumniCardFace({ person, panelLabel, layoutId }: { person: RelayPerson; panelLabel: string; layoutId?: string }) {
  const style = portraitStyle(person.head, null);
  const role = person.role !== "Sub-Executive" ? person.role : null;
  return (
    <>
      {/* The photo is clipped to the card's own rounded edge. */}
      <span aria-hidden className="absolute inset-0 block overflow-hidden rounded-[14px]">
        <motion.span layoutId={layoutId} className="absolute inset-0 block">
          <span className="absolute inset-0 block transition-transform duration-300 ease-out group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transition-none">
            {person.photo ? (
              style ? (
                <span className="absolute block" style={style.box}>
                  <Image src={person.photo} alt="" fill sizes="(min-width: 768px) 220px, 50vw" className="select-none" style={style.img} draggable={false} />
                </span>
              ) : (
                <Cutout person={person} boxRatio={0.75} fill={1.08} align="top" sizes="(min-width: 768px) 220px, 50vw" />
              )
            ) : (
              <>
                <Silhouette />
                <span className="absolute inset-x-0 top-[36%] text-center font-display text-[36px] font-extrabold text-ink/45">{initials(person.name)}</span>
              </>
            )}
          </span>
        </motion.span>
        <span className="alumni-grain pointer-events-none absolute inset-0" />
        {/* Readable text on every photo: clear above 45% of the height, solid from 90%. */}
        <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_45%,#0b1a18_90%)]" />
      </span>
      <span aria-hidden className="absolute right-0 top-3 rounded-l-[4px] bg-[#3fcfca] px-2 py-[3px] text-[10px] font-bold uppercase tracking-[0.14em] text-[#002e2c]">
        Alumni
      </span>
      <span aria-hidden data-theme="dark" className="absolute inset-x-0 bottom-0 block px-3 pb-3">
        <span className="line-clamp-2 font-display text-[20px] font-extrabold uppercase leading-[0.95] text-ink">{person.name}</span>
        {role && <span className="mt-1 block truncate text-[12px] font-semibold uppercase tracking-[0.1em] text-accent/80">{role}</span>}
        <span className="mt-1 block font-mono text-[11px] text-ink/50">Panel {panelLabel}</span>
        {person.now && (
          <span className="mt-1 block truncate text-[12px] leading-snug text-ink/60 [font-family:var(--font-home),system-ui,sans-serif] group-hover:whitespace-normal group-focus-visible:whitespace-normal">
            Now: {person.now}
          </span>
        )}
      </span>
    </>
  );
}

function AlumniCard({ person, panel, index, onOpen }: { person: RelayPerson; panel: RelayPanel; index: number; onOpen: OpenPerson }) {
  const role = person.role !== "Sub-Executive" ? person.role : null;
  return (
    <motion.li variants={{ in: { opacity: 0, y: 12 }, shown: { opacity: 1, y: 0 } }} transition={{ duration: 0.3, delay: 0.2 + Math.min(index, 12) * 0.03 }} className="w-full min-w-0">
      <button
        type="button"
        data-cursor="view"
        onClick={(e) => onOpen(person, "grid", e.currentTarget)}
        title={person.now ? `Now: ${person.now}` : undefined}
        className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[14px] bg-surface text-left shadow-[0_14px_28px_-16px_rgba(0,0,0,0.8)] [isolation:isolate] focus-visible:outline-none"
      >
        <span className="sr-only">{`${person.name}${role ? `, ${role}` : ""}, Panel ${panel.label}${person.now ? `. Now: ${person.now}` : ""}`} </span>
        <AlumniCardFace person={person} panelLabel={panel.label} layoutId={`alum-${person.slug}`} />
        {/* One frame only: a 2px teal edge on hover or focus, exactly on the card's edge. */}
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[14px] ring-2 ring-inset ring-transparent transition-[box-shadow] duration-200 group-hover:ring-accent group-focus-visible:ring-accent" />
      </button>
    </motion.li>
  );
}

export function PanelView({
  panel,
  newer,
  older,
  dir,
  onPanel,
  onOpen,
}: {
  panel: RelayPanel;
  newer: RelayPanel | null;
  older: RelayPanel | null;
  dir: number;
  onPanel: (slug: string) => void;
  onOpen: OpenPerson;
}) {
  const reduce = Boolean(useReducedMotion());

  return (
    <AnimatePresence mode="wait" custom={dir} initial={false}>
      <motion.section
        key={panel.slug}
        custom={dir}
        aria-labelledby="panel-heading"
        initial="in"
        animate="shown"
        exit={reduce ? { opacity: 0, transition: { duration: 0.15 } } : { opacity: 0, x: -60 * dir, transition: { duration: 0.25 } }}
        className="mx-auto max-w-[1280px] px-4 pt-12 sm:px-6 lg:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 id="panel-heading" className="text-[44px] !font-extrabold leading-none text-ink md:text-[64px]">
            Panel {panel.label}
          </h2>
          {panel.wins.length > 0 && (
            <ul className="flex max-w-xl flex-wrap justify-end gap-x-4 gap-y-1 text-[14px]">
              <li className="text-ink/50">During this term:</li>
              {panel.wins.map((w) => (
                <li key={w.id}>
                  <Link href={w.href} className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-ink underline decoration-accent/40 underline-offset-4 hover:text-accent">
                    <Trophy aria-hidden className="h-3.5 w-3.5 text-accent" />
                    {w.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {panel.executives.length > 0 && (
          <div className="mt-8">
            <div className="hidden md:block">
              <LineUp people={panel.executives} dir={dir} onOpen={onOpen} />
            </div>
            <div className="md:hidden">
              <SwipeRow people={panel.executives} onOpen={onOpen} />
            </div>
          </div>
        )}

        {panel.subExecutives.length > 0 && (
          <div className="mt-14">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink/55">Sub-executive committee</h3>
            <div className="mt-6 [container-type:inline-size]">
              <ul className="grid grid-cols-2 justify-center gap-4 md:grid-cols-[repeat(3,minmax(0,220px))] md:gap-6 lg:grid-cols-[repeat(4,220px)]">
                {panel.subExecutives.map((p, i) => (
                  <AlumniCard key={p.id} person={p} panel={panel} index={i} onOpen={onOpen} />
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* The handover: links move the baton along the relay. */}
        <nav aria-label="Neighbouring panels" className="mt-14 flex flex-wrap justify-between gap-4 border-t border-hi/10 pt-6">
          {older ? (
            <button type="button" onClick={() => onPanel(older.slug)} className="group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-ink/80 hover:text-accent">
              <ArrowLeft aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Took over from Panel {older.label}
            </button>
          ) : (
            <span />
          )}
          {newer && (
            <button type="button" onClick={() => onPanel(newer.slug)} className="group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-ink/80 hover:text-accent">
              Handed over to Panel {newer.label}
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          )}
        </nav>
        <p className="mt-2 text-[13px] text-ink/45">
          On this panel and something&rsquo;s wrong?{" "}
          <button type="button" onClick={() => askForUpdate({ name: "", role: "", panel: panel.slug })} className="tap-44 font-semibold text-accent underline-offset-4 hover:underline">
            Tell us
          </button>
        </p>
      </motion.section>
    </AnimatePresence>
  );
}
