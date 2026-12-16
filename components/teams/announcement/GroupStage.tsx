"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { useMedia } from "@/components/contact/interaction/hooks";
import { ANTON } from "@/components/achievements/report/shared";
import { Cutout, Silhouette, initials } from "@/components/teams/announcement/Cutout";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import type { SheetPerson } from "@/lib/team-sheet";
import { cn } from "@/lib/utils";

// Height relative to the centre player by distance from the centre (0, 1, 2, 3, then the rest).
const STEP = (d: number) => (d === 0 ? 1 : d === 1 ? 0.9 : d === 2 ? 0.82 : d === 3 ? 0.75 : 0.7);
const OVERLAP = 0.18;
const BACK = 0.8; // the back row's scale
const MONO = "font-mono";

/** The centre: captain, then vice-captain, then the first in the admin order. */
function centreOf(people: SheetPerson[]) {
  return people.find((p) => p.captain === "C") ?? people.find((p) => p.captain === "VC") ?? people[0];
}

/** Centre first, then the others alternately right, left… outward, in the admin order. `d` = distance. */
function arrange(people: SheetPerson[], centre: SheetPerson) {
  const rest = people.filter((p) => p !== centre);
  const left: { p: SheetPerson; d: number }[] = [];
  const right: { p: SheetPerson; d: number }[] = [];
  rest.forEach((p, i) => (i % 2 === 0 ? right : left).push({ p, d: Math.floor(i / 2) + 1 }));
  return [...left.reverse(), { p: centre, d: 0 }, ...right];
}

/** Row width in centre-player widths, with each person overlapping the previous one. */
function units(row: { d: number }[], scale = 1) {
  return row.reduce((sum, s, i) => sum + STEP(s.d) * scale * (i === 0 ? 1 : 1 - OVERLAP), 0);
}

// Cut-outs fade into the floor over their last 12%. The mask box reaches 40% past the figure
// on the top and sides (a raised arm, a trophy) and stops at the floor.
const FADE_GRADIENT = "linear-gradient(to bottom, #000 91.4%, transparent 100%)";
const FADE: CSSProperties = { maskImage: FADE_GRADIENT, WebkitMaskImage: FADE_GRADIENT };

function Figure({ person, sizes }: { person: SheetPerson; sizes: string }) {
  if (!person.photo) {
    return (
      <span className="absolute inset-0 block">
        <Silhouette className="h-[90%]" />
        <span aria-hidden className={cn(ANTON, "absolute inset-x-0 top-[44%] text-center text-[22px] text-ink/45")}>{initials(person.name)}</span>
      </span>
    );
  }
  if (!person.frame) {
    // A regular photo (no transparent cut-out yet): framed in an arch, the height of a figure.
    return (
      <span className="absolute inset-x-[8%] bottom-0 top-[6%] block overflow-hidden rounded-t-full border border-hi/10 bg-surface-2">
        <Image src={person.photo} alt="" fill sizes={sizes} loading="lazy" className="select-none object-cover" style={{ objectPosition: "50% 20%" }} draggable={false} />
      </span>
    );
  }
  return (
    <span aria-hidden className="absolute -left-[40%] -right-[40%] -top-[40%] bottom-0 block" style={FADE}>
      <span className="absolute left-[22.22%] top-[28.57%] block h-[71.43%] w-[55.56%]">
        <Cutout person={person} boxRatio={0.75} fill={0.95} sizes={sizes} />
      </span>
    </span>
  );
}

// "Goalkeeper · #1 · View profile" above the hovered (or tapped) player, kept inside the stage.
function InfoCard({ person, stage, onOpen }: { person: SheetPerson; stage: RefObject<HTMLDivElement | null>; onOpen: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [dx, setDx] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current?.getBoundingClientRect();
    const box = stage.current?.getBoundingClientRect();
    if (!el || !box) return;
    setDx(Math.max(0, box.left + 8 - el.left) + Math.min(0, box.right - 8 - el.right));
  }, [stage]);
  return (
    <div ref={ref} className="absolute bottom-[calc(100%+6px)] left-1/2 z-20" style={{ transform: `translateX(calc(-50% + ${dx}px))` }}>
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.16 }} className="flex w-max max-w-[16rem] items-center gap-2 rounded-lg border border-hi/15 bg-deep px-3 py-2 text-[12px] shadow-[0_14px_28px_-12px_rgba(0,0,0,0.8)]">
        <span className="text-ink/80">{[person.role, person.number ? `#${person.number}` : null].filter(Boolean).join(" · ") || "Player"}</span>
        <button type="button" onClick={onOpen} className="font-semibold text-accent hover:underline">
          View profile
        </button>
      </motion.div>
    </div>
  );
}

function NameLabel({ person, centre }: { person: SheetPerson; centre: boolean }) {
  return (
    <>
      <span className={cn(ANTON, "flex flex-wrap items-center justify-center gap-x-1.5 uppercase leading-[1.02] text-ink")} style={{ fontSize: centre ? "min(22px, calc(var(--pw) * 0.13))" : "min(18px, calc(var(--pw) * 0.11))" }}>
        <span className="line-clamp-2">
          {person.number && <span className={cn(MONO, "mr-1 text-[0.7em] font-bold text-ink/60")}>#{person.number}</span>}
          {person.name}
        </span>
        {person.captain === "C" && (
          <span aria-label="Captain" className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#3fcfca] font-sans text-[11px] font-extrabold text-[#002e2c]">
            C
          </span>
        )}
      </span>
      {person.role && <span className="mt-1 block text-[12px] text-ink/60">{person.role}</span>}
    </>
  );
}

/**
 * One position group as a stage line-up, like the alumni executives: the captain (or vice-
 * captain, or the first in the admin order) in the centre and largest, the others alternately
 * right and left, stepping down; everyone on one floor. More than 9 (7 on tablets): a raised
 * back row behind, like a team photo. Phones: a swipe row starting with the centre player.
 * Dark in both themes, like a spotlit stage.
 */
export function GroupStage({ people, query, matches }: { people: SheetPerson[]; query: string; matches: (p: SheetPerson, q: string) => boolean }) {
  const reduce = Boolean(useReducedMotion());
  const desktop = useMedia("(min-width: 1024px)");
  const { open } = useRoster();
  const [active, setActive] = useState<string | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const centre = centreOf(people);
  if (!centre) return null;

  const openPerson = (p: SheetPerson, el?: HTMLElement | null) => open(p.slug, "card", el ?? null);
  const dim = (p: SheetPerson) => (active !== null && active !== p.id) || (Boolean(query) && !matches(p, query));

  // ---- Phones: a swipe row, centre player first (CSS picks the layout, so the server HTML is right).
  const order = [centre, ...people.filter((p) => p !== centre)];
  const current = order.find((p) => p.id === active) ?? null;
  const phone = (
      <div data-theme="dark" className="rounded-2xl bg-surface pb-4 shadow-[0_18px_40px_-20px_rgba(11,26,24,0.55)] md:hidden">
        <ul className="no-scrollbar flex snap-x snap-mandatory items-end gap-1 overflow-x-auto px-[8vw] pt-6">
          {order.map((p, i) => (
            <li key={p.id} data-player={p.slug} className="w-[42vw] max-w-[180px] shrink-0 snap-center">
              <button
                type="button"
                aria-label={`${p.name}${p.role ? `, ${p.role}` : ""}${p.captain === "C" ? ", captain" : ""}`}
                aria-pressed={active === p.id}
                onClick={() => setActive((a) => (a === p.id ? null : p.id))}
                className={cn("relative block aspect-[3/4] w-full transition-opacity", dim(p) && "opacity-50")}
              >
                <Figure person={p} sizes="45vw" />
              </button>
              <div className="mt-2 px-1 text-center" style={{ "--pw": i === 0 ? "170px" : "150px" } as CSSProperties}>
                <NameLabel person={p} centre={i === 0} />
              </div>
            </li>
          ))}
        </ul>
        {current && (
          <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-lg border border-hi/15 bg-deep px-3 py-2 text-[13px]" aria-live="polite">
            <span className="text-ink/80">{[current.name, current.role, current.number ? `#${current.number}` : null].filter(Boolean).join(" · ")}</span>
            <button type="button" onClick={() => openPerson(current)} className="shrink-0 font-semibold text-accent">
              View profile
            </button>
          </div>
        )}
      </div>
  );

  // ---- Tablet and desktop: one row, or a front row and a raised back row.
  const maxFront = desktop ? 9 : 7;
  const ranked = arrange(people, centre).sort((a, b) => a.d - b.d).map((s) => s.p); // closest to the centre first
  const frontPeople = ranked.slice(0, maxFront);
  const backPeople = ranked.slice(maxFront);
  const front = arrange(frontPeople, centre);
  const back = backPeople.length ? arrange(backPeople, backPeople[0]) : [];
  const total = Math.max(units(front), units(back, BACK) + 0.5 * BACK);
  const vars = { "--pw": `min(200px, calc((100cqw - 48px) / ${total.toFixed(3)}))` } as CSSProperties;
  const rowStyle = { height: "calc(var(--pw) * 4 / 3)" } as CSSProperties;

  const person = (row: { p: SheetPerson; d: number }[], scale: number, layer: "front" | "back") =>
    row.map(({ p, d }, i) => {
      const w = `calc(var(--pw) * ${STEP(d) * scale})`;
      const isActive = active === p.id;
      const side = i < row.findIndex((s) => s.d === 0) ? -1 : 1;
      return (
        <motion.li
          key={p.id}
          data-player={p.slug}
          className="relative shrink-0"
          style={{ width: w, marginLeft: i === 0 ? 0 : `calc(${w} * -${OVERLAP})`, zIndex: isActive ? 60 : 40 - d * 2 }}
          initial={reduce ? false : { opacity: 0, x: (d === 0 ? 0 : side) * 140 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 18, delay: d * 0.06 }}
        >
          <motion.button
            type="button"
            data-cursor="view"
            aria-label={`${p.name}${p.role ? `, ${p.role}` : ""}${p.number ? `, number ${p.number}` : ""}${p.captain === "C" ? ", captain" : ""}`}
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive(p.id)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
            onFocus={() => setActive(p.id)}
            onBlur={() => setActive(null)}
            onClick={(e) => openPerson(p, e.currentTarget)}
            // Grows from the feet, so nobody leaves the floor line.
            style={{ originY: 1 }}
            animate={{ scale: isActive && !reduce ? 1.06 : 1, opacity: dim(p) ? 0.5 : 1 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 26 }}
            className="relative block aspect-[3/4] w-full focus-visible:outline-none"
          >
            <Figure person={p} sizes={`(min-width: 1024px) ${Math.round(200 * STEP(d) * scale * 1.8)}px, 30vw`} />
          </motion.button>
          <AnimatePresence>{isActive && <InfoCard person={p} stage={stage} onOpen={() => openPerson(p)} />}</AnimatePresence>
          {layer === "front" && (
            <div aria-hidden className="absolute left-1/2 top-full mt-3 -translate-x-1/2 text-center" style={{ width: `calc(${w} * ${1 - OVERLAP})` }}>
              <NameLabel person={p} centre={d === 0} />
            </div>
          )}
        </motion.li>
      );
    });

  return (
    <>
    {phone}
    {/* overflow-x-clip: players wait off to the sides for their run-in until the stage is in view. */}
    <div className="hidden overflow-x-clip [container-type:inline-size] md:block">
      <div ref={stage} data-theme="dark" style={vars} className="relative rounded-2xl bg-surface shadow-[0_18px_40px_-20px_rgba(11,26,24,0.55)]">
        {/* Spotlight cone over the centre player, and the floor. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(ellipse_30%_85%_at_50%_0%,rgba(245,241,232,0.13),transparent_72%)]" />
        <div className="relative px-6 pb-[92px]" style={{ paddingTop: back.length ? "calc(var(--pw) * 0.5 + 40px)" : "40px" }}>
          {back.length > 0 && (
            // The back row: raised 18%, scaled to 80%, offset half a person so faces show between heads.
            <ul aria-label="Back row" className="absolute inset-x-6 flex items-end justify-center" style={{ bottom: "calc(92px + var(--pw) * 4 / 3 * 0.18)", transform: `translateX(calc(var(--pw) * ${(0.5 * BACK * 0.75).toFixed(3)}))`, ...rowStyle }}>
              {person(back, BACK, "back")}
            </ul>
          )}
          <ul aria-label={back.length ? "Front row" : undefined} className="relative flex items-end justify-center" style={rowStyle}>
            {person(front, 1, "front")}
          </ul>
        </div>
        {/* Floor: the fade the cut-outs stand in, and the floor line. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[92px] h-16 bg-gradient-to-t from-surface to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-6 bottom-[92px] h-px bg-ink/10" />
      </div>
      {back.length > 0 && (
        // Back-row names, in a row of their own under the stage, each under its person.
        <ul aria-hidden className="mt-3 flex justify-center px-6" style={{ ...vars, transform: `translateX(calc(var(--pw) * ${(0.5 * BACK * 0.75).toFixed(3)}))` }}>
          {back.map(({ p, d }, i) => {
            const w = `calc(var(--pw) * ${STEP(d) * BACK})`;
            return (
              <li key={p.id} className="flex shrink-0 justify-center text-center" style={{ width: w, marginLeft: i === 0 ? 0 : `calc(${w} * -${OVERLAP})` }}>
                <span className="block text-[12px] font-semibold leading-tight text-ink/75" style={{ width: `calc(${w} * ${1 - OVERLAP})` }}>
                  {p.number ? `#${p.number} ` : ""}
                  {p.name}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
    </>
  );
}
