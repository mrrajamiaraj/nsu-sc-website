"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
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
function NowCard({ person }: { person: RelayPerson }) {
  return (
    <span className="block w-max max-w-[17rem] rounded-lg border border-white/15 bg-[#082120] px-3 py-2 text-left text-[13px] leading-snug shadow-[0_14px_28px_-12px_rgba(0,0,0,0.8)]">
      {person.now ? (
        <>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3fcfca]">Now</span>
          <span className="block text-[#f5f1e8]">{person.now}</span>
        </>
      ) : (
        <span className="block text-[#f5f1e8]/75">
          Where are they now? <span className="font-semibold text-[#3fcfca]">Help us update →</span>
        </span>
      )}
    </span>
  );
}

/**
 * A standing figure: the cut-out cropped by the shared rule (head top 12% down), clipped only
 * at the floor so the bust meets it. No photo: a silhouette with initials.
 */
// `lead`: the president, the line-up's main image. Only that one loads at high priority; the
// rest load normally (and not at all in the layout a phone or desktop isn't showing).
function Figure({ person, sizes, lead = false }: { person: RelayPerson; sizes: string; lead?: boolean }) {
  if (!person.photo) {
    return (
      <span className="absolute inset-0 block">
        <Silhouette className="h-[92%]" />
        <span aria-hidden className="absolute inset-x-0 top-[42%] text-center font-display text-[24px] font-extrabold text-[#f5f1e8]/50">
          {initials(person.name)}
        </span>
      </span>
    );
  }
  const style = portraitStyle(person.head, null, 0.75, 1);
  return (
    <span className="absolute inset-0 block [clip-path:inset(-60%_-60%_0_-60%)]">
      {style ? (
        <span className="absolute block" style={style.box}>
          <Image src={person.photo} alt="" fill sizes={sizes} priority={lead} loading={lead ? undefined : "lazy"} className="select-none" style={style.img} draggable={false} />
        </span>
      ) : (
        <Cutout person={person} boxRatio={0.75} fill={0.95} sizes={sizes} priority={lead} />
      )}
    </span>
  );
}

// ---- Desktop: the line-up on a spotlit stage. President centre and tallest; everyone shares
// the floor; each name sits under its own figure.

function LineUp({ people, dir, onOpen }: { people: RelayPerson[]; dir: number; onOpen: OpenPerson }) {
  const reduce = Boolean(useReducedMotion());
  const [active, setActive] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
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
      <div style={vars} onPointerLeave={() => setActive(null)} className="relative rounded-xl bg-[#0f2724] pb-[84px]">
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
                    animate={{ scale: isActive && !reduce ? 1.06 : 1, y: isActive && !reduce ? -8 : 0, opacity: dimmed ? 0.5 : 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 26 }}
                    className="relative block aspect-[3/4] w-full origin-bottom"
                  >
                    <motion.span layoutId={`alum-${p.slug}`} className="absolute inset-0 block">
                      <Figure person={p} lead={k === 0} sizes="(min-width: 1024px) 420px, 300px" />
                    </motion.span>
                  </motion.button>
                </motion.div>

                {/* "Now" right above this person's head (the head top sits 12% down the figure). */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      aria-hidden
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.18 }}
                      className="pointer-events-none absolute bottom-[calc(88%+14px)] left-1/2 z-10 -translate-x-1/2"
                    >
                      <NowCard person={p} />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Name and role under the figure, centred on it, sized by the same step. */}
                <div
                  aria-hidden
                  className={cn("absolute left-1/2 top-full mt-3 -translate-x-1/2 text-center transition-opacity duration-200", dimmed && "opacity-50")}
                  style={{ width: `calc(var(--pw) * ${s} * ${1 - OVERLAP})` }}
                >
                  <span className={cn("block font-display font-extrabold uppercase leading-[1.02]", isActive ? "text-[#3fcfca]" : "text-[#f5f1e8]")} style={{ fontSize: k === 0 ? 22 : Math.round(18 * Math.max(0.85, s / 0.9)) }}>
                    {p.name}
                  </span>
                  <span className="mt-1 block text-[#f5f1e8]/60" style={{ fontSize: k === 0 ? 13 : 12 }}>
                    {p.role}
                  </span>
                </div>
              </li>
            );
          })}
          {rightUnits < leftUnits && <li aria-hidden className="shrink-0" style={{ width: `calc(var(--pw) * ${pad.toFixed(3)})` }} />}
        </ul>
        {/* Floor. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[84px] h-16 bg-gradient-to-t from-[#0f2724] to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-6 bottom-[84px] h-px bg-[#f5f1e8]/10" />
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
    <div className="rounded-xl bg-[#0f2724] pb-5">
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
          <span className="font-display text-[22px] font-extrabold uppercase leading-none text-[#f5f1e8]">{current.name}</span>
          <span className="text-[13px] text-[#f5f1e8]/60">{current.role} · tap again for the profile</span>
          <NowCard person={current} />
        </div>
      )}
    </div>
  );
}

// ---- Sub-executives: large alumni cards, black and white until hovered.

function AlumniCard({ person, panel, index, onOpen }: { person: RelayPerson; panel: RelayPanel; index: number; onOpen: OpenPerson }) {
  const style = portraitStyle(person.head, null);
  const role = person.role !== "Sub-Executive" ? person.role : null;
  return (
    <motion.li
      variants={{ in: { opacity: 0, y: 12 }, shown: { opacity: 1, y: 0 } }}
      transition={{ duration: 0.3, delay: 0.2 + Math.min(index, 12) * 0.03 }}
      className="w-[calc((100cqw-16px)/2)] shrink-0 md:w-[min(220px,calc((100cqw-48px)/3))] lg:w-[220px]"
    >
      <button
        type="button"
        data-cursor="view"
        onClick={(e) => onOpen(person, "grid", e.currentTarget)}
        className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[12px] bg-[#0f2724] text-left shadow-[0_14px_28px_-16px_rgba(0,0,0,0.8)] transition-transform duration-200 hover:-translate-y-1.5 focus-visible:-translate-y-1.5"
      ><span className="sr-only">{`${person.name}${role ? `, ${role}` : ""}, Panel ${panel.label}`} </span>
        <motion.span layoutId={`alum-${person.slug}`} className="absolute inset-0 block grayscale-[0.9] contrast-[1.05] transition-[filter] duration-300 group-hover:grayscale-0 group-focus-visible:grayscale-0">
          {person.photo ? (
            style ? (
              <span className="absolute block" style={style.box}>
                <Image src={person.photo} alt="" fill sizes="(min-width: 768px) 420px, 90vw" className="select-none" style={style.img} draggable={false} />
              </span>
            ) : (
              <Cutout person={person} boxRatio={0.75} fill={1.08} align="top" sizes="(min-width: 768px) 420px, 90vw" />
            )
          ) : (
            <>
              <Silhouette />
              <span aria-hidden className="absolute inset-x-0 top-[36%] text-center font-display text-[36px] font-extrabold text-[#f5f1e8]/45">
                {initials(person.name)}
              </span>
            </>
          )}
        </motion.span>
        <span aria-hidden className="alumni-grain pointer-events-none absolute inset-0" />
        <span aria-hidden className="pointer-events-none absolute inset-[6px] rounded-[8px] border border-[#f5f1e8]/40" />
        <span className="absolute right-[6px] top-3 rounded-l-[4px] bg-[#3fcfca] px-2 py-[3px] text-[10px] font-bold uppercase tracking-[0.14em] text-[#002e2c] transition-transform duration-200 group-hover:-translate-x-1.5">
          Alumni
        </span>
        <span className="absolute inset-x-[6px] bottom-[6px] block rounded-b-[8px] bg-gradient-to-t from-[#0b1a18] via-[#0b1a18]/92 to-[#0b1a18]/0 px-3 pb-3 pt-8">
          <span className="line-clamp-2 font-display text-[20px] font-extrabold uppercase leading-[0.95] text-[#f5f1e8]">{person.name}</span>
          {role && <span className="mt-1 block truncate text-[12px] font-semibold uppercase tracking-[0.1em] text-[#3fcfca]/80">{role}</span>}
          <span className="mt-1 block font-mono text-[11px] text-[#f5f1e8]/50">Panel {panel.label}</span>
        </span>
      </button>
      {person.now && (
        <p title={`Now: ${person.now}`} className="mt-2 truncate text-[12px] text-[#f5f1e8]/60">
          Now: {person.now}
        </p>
      )}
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
          <h2 id="panel-heading" className="text-[44px] !font-extrabold leading-none text-[#f5f1e8] md:text-[64px]">
            Panel {panel.label}
          </h2>
          {panel.wins.length > 0 && (
            <ul className="flex max-w-xl flex-wrap justify-end gap-x-4 gap-y-1 text-[14px]">
              <li className="text-[#f5f1e8]/50">During this term:</li>
              {panel.wins.map((w) => (
                <li key={w.id}>
                  <Link href={w.href} className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-[#f5f1e8] underline decoration-[#3fcfca]/40 underline-offset-4 hover:text-[#3fcfca]">
                    <Trophy aria-hidden className="h-3.5 w-3.5 text-[#3fcfca]" />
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
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#f5f1e8]/55">Sub-executive committee</h3>
            <div className="mt-6 [container-type:inline-size]">
              <ul className="mx-auto flex flex-wrap justify-center gap-x-4 gap-y-8 md:gap-x-6 lg:max-w-[952px]">
                {panel.subExecutives.map((p, i) => (
                  <AlumniCard key={p.id} person={p} panel={panel} index={i} onOpen={onOpen} />
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* The handover: links move the baton along the relay. */}
        <nav aria-label="Neighbouring panels" className="mt-14 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6">
          {older ? (
            <button type="button" onClick={() => onPanel(older.slug)} className="group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-[#f5f1e8]/80 hover:text-[#3fcfca]">
              <ArrowLeft aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Took over from Panel {older.label}
            </button>
          ) : (
            <span />
          )}
          {newer && (
            <button type="button" onClick={() => onPanel(newer.slug)} className="group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-[#f5f1e8]/80 hover:text-[#3fcfca]">
              Handed over to Panel {newer.label}
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          )}
        </nav>
        <p className="mt-2 text-[13px] text-[#f5f1e8]/45">
          On this panel and something&rsquo;s wrong?{" "}
          <button type="button" onClick={() => askForUpdate({ name: "", role: "", panel: panel.slug })} className="tap-44 font-semibold text-[#3fcfca] underline-offset-4 hover:underline">
            Tell us
          </button>
        </p>
      </motion.section>
    </AnimatePresence>
  );
}
