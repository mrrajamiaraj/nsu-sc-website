"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { ArrowRight, Hand } from "lucide-react";
import { CardDialog } from "@/components/members/album/CardDialog";
import { thumbUrl, type PanelPerson, type TierKey } from "@/lib/members-sheet";
import { cn } from "@/lib/utils";
import s from "./stand.module.css";

// "The home stand": the panel as a crowd in a stadium stand, seated by tier from the front:
// the faculty advisor in the commentary box, the executives in the VIP box, sub-executives in
// the lower tier, general members in the upper tier. Faces are head-and-shoulders thumbnails
// cut on the server (/api/portrait). A tab lights one tier; a face stands up with its name on
// a flag; a click opens the same member card as the Members page.

type Filter = TierKey | "all";
const TABS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "executive", label: "Executive" },
  { value: "sub-executive", label: "Sub-executive" },
  { value: "general", label: "General members" },
  { value: "advisor", label: "Faculty advisor" },
];
const TIER_NAME: Record<TierKey, string> = {
  advisor: "Faculty advisor",
  executive: "Executive",
  "sub-executive": "Sub-executive",
  general: "General member",
};
// Seat size (px) and thumbnail size per tier.
const SEAT: Record<TierKey, { size: number; thumb: number }> = {
  advisor: { size: 96, thumb: 240 },
  executive: { size: 84, thumb: 176 },
  "sub-executive": { size: 64, thumb: 176 },
  general: { size: 52, thumb: 112 },
};

// ---- Seeded crowd jitter, so faces don't jump between visits

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
const jitter = (id: string, salt: number, span: number) => (((hash(id + salt) % 1000) / 1000) * 2 - 1) * span;

/** Split a tier into rows, widest at the back (first row = back). */
function rowsOf<T>(people: T[], weights: number[]): T[][] {
  const total = weights.reduce((a, b) => a + b, 0);
  const counts = weights.map((w) => Math.floor((people.length * w) / total));
  for (let i = 0; counts.reduce((a, b) => a + b, 0) < people.length; i = (i + 1) % counts.length) counts[i]++;
  const out: T[][] = [];
  let at = 0;
  for (const c of counts) {
    if (c > 0) out.push(people.slice(at, at + c));
    at += c;
  }
  return out;
}

interface Placed {
  person: PanelPerson;
  wave: number; // order in the Mexican wave
}

function Seat({
  p,
  row,
  index,
  count,
  curve,
  plate,
  up,
  onActivate,
}: {
  p: Placed;
  row: number;
  index: number;
  count: number;
  curve: number;
  plate: boolean;
  up: boolean;
  onActivate: (person: PanelPerson, el: HTMLButtonElement) => void;
}) {
  const { person } = p;
  const seat = SEAT[person.tier];
  const t = count > 1 ? (index + 0.5) / count : 0.5;
  const style = {
    "--s": `${seat.size}px`,
    "--ox": `${jitter(person.id, 1, 3).toFixed(1)}px`,
    "--oy": `${jitter(person.id, 2, 3).toFixed(1)}px`,
    "--rot": `${jitter(person.id, 3, 3).toFixed(1)}deg`,
    "--arc": `${(curve * (2 * t - 1) ** 2).toFixed(1)}px`,
    "--w": p.wave,
  } as CSSProperties;
  const thumb = thumbUrl(person.photo, seat.thumb);
  const role = person.role ?? TIER_NAME[person.tier];
  return (
    <li className={s.seat} style={style} data-up={up ? "" : undefined} data-row={row}>
      <button type="button" className={s.face} aria-label={`${person.name}, ${role}`} data-cursor="tip" onClick={(e) => onActivate(person, e.currentTarget)}>
        {thumb ? (
          <Image src={thumb} alt="" width={seat.size} height={seat.size} unoptimized loading="lazy" />
        ) : (
          <span aria-hidden className={s.initials}>
            {person.name
              .split(" ")
              .filter((w) => !/^(md|mr|mrs|ms|dr)\.?$/i.test(w))
              .slice(0, 2)
              .map((w) => w[0])
              .join("")}
          </span>
        )}
      </button>
      <span aria-hidden className={s.flag}>
        <span className={s.flagName}>{person.name}</span>
        <span className={s.flagRole}>{role}</span>
      </span>
      {plate && (
        <span aria-hidden className={s.plate}>
          {person.name}
        </span>
      )}
    </li>
  );
}

export function HomeStand({ people }: { people: PanelPerson[] }) {
  const stand = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [wave, setWave] = useState(false);
  const [up, setUp] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const tier = (key: TierKey) => people.filter((p) => p.tier === key);
  const advisors = tier("advisor");
  const students = people.length - advisors.length;

  // Rows from the back (top) to the front, and each face's place in the wave.
  const layout = useMemo(() => {
    let w = 0;
    const place = (list: PanelPerson[]) => list.map((person) => ({ person, wave: w++ }));
    const general = rowsOf(people.filter((p) => p.tier === "general"), [1, 0.93, 0.86, 0.8]).map(place);
    const sub = rowsOf(people.filter((p) => p.tier === "sub-executive"), [0.78, 0.73, 0.68]).map(place);
    const vip = [place(people.filter((p) => p.tier === "executive"))];
    const box = [place(people.filter((p) => p.tier === "advisor"))];
    return { general, sub, vip, box, total: w };
  }, [people]);

  // The wave runs once, the first time the stand scrolls into view.
  const runWave = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setWave(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setWave(true)));
  };
  useEffect(() => {
    const el = stand.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        runWave();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Clear it once it has rolled through, so standing up works again.
  useEffect(() => {
    if (!wave) return;
    const t = window.setTimeout(() => setWave(false), layout.total * 15 + 520);
    return () => window.clearTimeout(t);
  }, [wave, layout.total]);

  // Touch: the first tap stands the person up, the second opens their card.
  const activate = (person: PanelPerson, el: HTMLButtonElement) => {
    if (window.matchMedia("(hover: none)").matches && up !== person.id) {
      setUp(person.id);
      return;
    }
    opener.current = el;
    setOpen(person.slug);
  };
  useEffect(() => {
    if (!up) return;
    const away = (e: PointerEvent) => !(e.target instanceof Element && e.target.closest(`.${s.seat}`)) && setUp(null);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [up]);

  const current = open ? people.find((p) => p.slug === open) ?? null : null;
  const scope = current ? people.filter((p) => p.page === current.page) : [];

  const onTabKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    setFilter(TABS[next].value);
    tabs.current[next]?.focus();
  };

  const rows = (list: Placed[][], key: TierKey, curve: number, opts: { aisle?: boolean; plate?: boolean } = {}) =>
    list.map((row, r) => {
      const mid = Math.floor(row.length / 2);
      const seats = row.map((p, i) => (
        <Seat key={p.person.id} p={p} row={r} index={i} count={row.length} curve={curve} plate={Boolean(opts.plate)} up={up === p.person.id} onActivate={activate} />
      ));
      if (opts.aisle && row.length > 3) seats.splice(mid, 0, <li key="aisle" aria-hidden className={s.aisle} />);
      return (
        <ul key={`${key}-${r}`} className={s.row}>
          {seats}
        </ul>
      );
    });

  const lit = (key: TierKey) => (filter === "all" || filter === key ? "" : undefined);

  return (
    <div className="mt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="font-display text-[44px] !font-extrabold uppercase leading-none text-ink md:text-[56px]">The home stand</h3>
          <p className="mt-3 text-[16px] text-ink/60">
            {students} students{advisors.length ? ` and ${advisors.length === 1 ? "1 advisor" : `${advisors.length} advisors`}` : ""} behind every match.
          </p>
        </div>
        <button type="button" onClick={runWave} className={s.waveButton}>
          <Hand aria-hidden className="h-4 w-4" />
          Start the wave
        </button>
      </div>

      <div role="tablist" aria-label="Sections of the stand" className="no-scrollbar mt-8 flex gap-1 overflow-x-auto">
        {TABS.map((tab, i) => {
          const active = filter === tab.value;
          return (
            <button
              key={tab.value}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`stand-tab-${tab.value}`}
              aria-selected={active}
              aria-controls="home-stand"
              tabIndex={active ? 0 : -1}
              onClick={() => setFilter(tab.value)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={cn("relative min-h-[44px] shrink-0 px-3.5 text-[15px] font-medium transition-colors", active ? "text-accent" : "text-ink/70 hover:text-ink")}
            >
              {tab.label}
              {active && <motion.span layoutId="stand-tab" className="absolute inset-x-2 bottom-1 h-[2px] rounded-full bg-[#3fcfca]" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
            </button>
          );
        })}
      </div>

      <div
        ref={stand}
        id="home-stand"
        role="tabpanel"
        aria-labelledby={`stand-tab-${filter}`}
        className={s.stand}
        data-filter={filter}
        data-wave={wave ? "" : undefined}
      >
        {layout.general.length > 0 && (
          <section className={s.tier} data-lit={lit("general")} aria-label="Upper tier: general members">
            <span aria-hidden className={s.sign}>
              Upper tier · General members
            </span>
            <div className={s.rows}>{rows(layout.general, "general", 18, { aisle: true })}</div>
          </section>
        )}
        {layout.sub.length > 0 && (
          <section className={s.tier} data-lit={lit("sub-executive")} aria-label="Lower tier: sub-executives">
            <span aria-hidden className={s.sign}>
              Lower tier · Sub-executives
            </span>
            <div className={s.rows}>{rows(layout.sub, "sub-executive", 12, { aisle: true })}</div>
          </section>
        )}
        {layout.vip[0].length > 0 && (
          <section className={cn(s.tier, s.vip)} data-lit={lit("executive")} aria-label="VIP box: executives">
            <span aria-hidden className={s.sign}>
              VIP box · Executives
            </span>
            <div className={s.rows}>{rows(layout.vip, "executive", 6, { plate: true })}</div>
            <span aria-hidden className={s.glass} />
          </section>
        )}
        {layout.box[0].length > 0 && (
          <section className={s.tier} data-lit={lit("advisor")} aria-label="Commentary box: faculty advisor">
            <span aria-hidden className={cn(s.sign, s.phoneOnly)}>
              Commentary box
            </span>
            <div className={s.box}>
              <span aria-hidden className={s.boxPlate}>
                FACULTY ADVISOR
              </span>
              <div className={s.rows}>{rows(layout.box, "advisor", 0, { plate: true })}</div>
            </div>
          </section>
        )}
      </div>

      {/* The whole panel as a plain list, for screen readers. */}
      <div className="sr-only">
        {(["advisor", "executive", "sub-executive", "general"] as TierKey[]).map((key) => (
          <ul key={key} aria-label={`${TIER_NAME[key]}s`}>
            {tier(key).map((p) => (
              <li key={p.id}>
                {p.name}, {p.role ?? TIER_NAME[key]}
              </li>
            ))}
          </ul>
        ))}
      </div>

      <Link href="/members" className="group mt-6 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-accent underline-offset-4 hover:underline">
        Meet everyone on the Members page
        <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>

      <AnimatePresence>
        {current && (
          <CardDialog
            key="stand-dialog"
            person={current}
            scope={scope}
            fromAlbum={false}
            onGo={(next) => setOpen(next.slug)}
            onClose={() => {
              setOpen(null);
              opener.current?.focus();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
