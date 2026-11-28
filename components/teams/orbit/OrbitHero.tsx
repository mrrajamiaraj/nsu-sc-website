"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { useReducedMotion } from "@/lib/motion";
import { ArrowUpRight } from "lucide-react";
import { ANTON } from "@/components/achievements/report/shared";
import { FlapText } from "@/components/home/matchday/SplitFlap";
import { SportIcon } from "@/components/home/SportIcon";
import { initials } from "@/components/teams/announcement/Cutout";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import { usePlayers } from "@/components/teams/deck/TeamsPlayers";
import { selectSquad } from "@/components/teams/squad-select/shared";
import { GENDERS, GENDER_LABEL, type SportGroup } from "@/lib/squads";
import type { DeckPlayer } from "@/lib/teams-deck";
import { cn } from "@/lib/utils";

// ---- Geometry, as fractions of the orbit's size (--o): lane radius 205/520, inner ring 120/520.
const LANE = 205 / 520;
const INNER = 120 / 520;
const pos = (deg: number, r: number) => ({ x: Math.sin((deg * Math.PI) / 180) * r, y: -Math.cos((deg * Math.PI) / 180) * r });
const at = (deg: number, r: number): CSSProperties => {
  const p = pos(deg, r);
  return { left: `${50 + p.x * 100}%`, top: `${50 + p.y * 100}%` };
};

// ---- Stats under the title (split-flap; the server renders the real figures)

type Stat = { value: number; label: string; href?: string };

function Counter({ stat, index, play }: { stat: Stat; index: number; play: boolean }) {
  const reduce = Boolean(useReducedMotion());
  const [replay, setReplay] = useState(0);
  const body = (
    <>
      <span className="sr-only">
        {stat.value} {stat.label}
      </span>
      <FlapText text={String(stat.value)} charset="0123456789" play={play} still={reduce} delay={index * 140} replay={replay} className="text-[26px] md:text-[34px]" />
      <span aria-hidden className="mt-2 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f5f1e8]/70 transition-colors group-hover:text-[#3fcfca]">
        {stat.label}
        {stat.href && <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />}
      </span>
    </>
  );
  const flip = () => setReplay((r) => r + 1);
  const cls = "group flex flex-col items-start py-3 pr-2 transition-colors";
  return stat.href ? (
    <Link href={stat.href} onPointerEnter={flip} onFocus={flip} className={cls}>
      {body}
    </Link>
  ) : (
    <div onPointerEnter={flip} className={cls}>
      {body}
    </div>
  );
}

// ---- The orbit

function lastLine(g: SportGroup) {
  const counts = GENDERS.filter((x) => g.squads[x]).map((x) => `${GENDER_LABEL[x]} ${g.squads[x]!.athletes}`);
  const result = GENDERS.map((x) => g.squads[x]?.lastResult).find(Boolean);
  return { counts: counts.join(" · "), result: result?.title ?? null };
}

// Two players per sport for the inner ring, picked at random on each visit (photos only).
function pickFaces(players: DeckPlayer[], sports: string[]): DeckPlayer[] {
  const out: DeckPlayer[] = [];
  for (const s of sports) {
    const pool = players.filter((p) => p.squad.sportSlug === s && p.photo);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    out.push(...pool.slice(0, 2));
  }
  return out.slice(0, 10);
}

function Orbit({ groups, crest }: { groups: SportGroup[]; crest: string | null }) {
  const players = usePlayers();
  const { open } = useRoster();
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [face, setFace] = useState<string | null>(null);
  const [offscreen, setOffscreen] = useState(false);
  const [spin, setSpin] = useState<string | null>(null);
  const lastPointer = useRef<string>("mouse");
  const sports = groups.slice(0, 5);
  const step = 360 / Math.max(1, sports.length);
  const faces = useMemo(() => (players ? pickFaces(players, sports.map((g) => g.slug)) : []), [players, sports]);

  // Pause off-screen and in a hidden tab.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting));
    io.observe(el);
    const vis = () => setOffscreen(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => (io.disconnect(), document.removeEventListener("visibilitychange", vis));
  }, []);

  const choose = (g: SportGroup) => {
    // Phones: the first tap shows the card, the second goes to the squad.
    if (lastPointer.current === "touch" && active !== g.slug) {
      setActive(g.slug);
      return;
    }
    setSpin(g.slug);
    window.setTimeout(() => setSpin(null), 520);
    const gender = GENDERS.find((x) => g.squads[x]) ?? "men";
    selectSquad({ sport: g.slug, gender, scroll: true, from: "orbit" });
    document.getElementById("squad-select")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const paused = offscreen || active !== null || face !== null;

  return (
    <div ref={root} className="orbit mx-auto" data-paused={paused} onPointerDown={(e) => (lastPointer.current = e.pointerType)}>
      {/* Lanes: two hairlines with dashed markings between, and the inner ring. */}
      <svg aria-hidden viewBox="0 0 520 520" className="absolute inset-0 h-full w-full overflow-visible">
        <circle cx="260" cy="260" r="210" fill="none" stroke="#f5f1e8" strokeOpacity="0.1" pathLength={1} className="orbit-draw" />
        <circle cx="260" cy="260" r="200" fill="none" stroke="#f5f1e8" strokeOpacity="0.1" pathLength={1} className="orbit-draw" />
        <circle cx="260" cy="260" r="205" fill="none" stroke="#f5f1e8" strokeOpacity="0.07" strokeDasharray="3 9" />
        <circle cx="260" cy="260" r="120" fill="none" stroke="#f5f1e8" strokeOpacity="0.06" pathLength={1} className="orbit-draw" />
      </svg>

      {/* Outer ring: spokes, trails and the sport badges. */}
      <div className="orbit-ring orbit-anim absolute inset-0">
        <svg aria-hidden viewBox="0 0 520 520" className="absolute inset-0 h-full w-full">
          {sports.map((g, i) => {
            const p = pos(i * step, 205);
            return <line key={g.slug} x1="260" y1="260" x2={260 + p.x} y2={260 + p.y} stroke={active === g.slug ? "#3fcfca" : "#f5f1e8"} strokeOpacity={active === g.slug ? 0.8 : 0.06} strokeWidth={active === g.slug ? 1.5 : 1} className={active === g.slug ? "orbit-spoke-on" : undefined} />;
          })}
        </svg>
        {sports.map((g, i) => (
          <span key={`t-${g.slug}`} aria-hidden className="orbit-trail" style={{ "--a": `${i * step}deg` } as CSSProperties} />
        ))}
        {sports.map((g, i) => {
          const p = pos(i * step, LANE);
          const on = active === g.slug;
          const info = lastLine(g);
          return (
            <div
              key={g.slug}
              className="orbit-launch absolute z-[2] h-[calc(var(--o)*0.17)] w-[calc(var(--o)*0.17)] -translate-x-1/2 -translate-y-1/2"
              style={{ ...at(i * step, LANE), "--from-x": `calc(var(--o) * ${(-p.x).toFixed(4)})`, "--from-y": `calc(var(--o) * ${(-p.y).toFixed(4)})`, animationDelay: `${600 + i * 90}ms` } as CSSProperties}
            >
              <div className="orbit-upright relative h-full w-full">
                <button
                  type="button"
                  aria-label={`${g.name}: ${info.counts}${info.result ? `. Last result: ${info.result}` : ""}. Show the squad.`}
                  aria-describedby={on ? `orbit-tip-${g.slug}` : undefined}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(g.slug)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                  onFocus={() => setActive(g.slug)}
                  onBlur={() => setActive(null)}
                  onClick={() => choose(g)}
                  className={cn(
                    "flex h-full w-full flex-col items-center justify-center rounded-full border-[1.5px] bg-[#13312d] text-[#f5f1e8] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.8)] transition-[transform,border-color,box-shadow] duration-300 focus-visible:outline-none active:scale-[0.97]",
                    on ? "scale-125 border-[#3fcfca] shadow-[0_0_24px_rgba(63,207,202,0.45)]" : "border-[#3fcfca]/40",
                    spin === g.slug && "orbit-spin-once",
                  )}
                >
                  <span aria-hidden className={`orbit-icon-${g.slug} block`}>
                    <SportIcon sport={g.name} strokeWidth={1.6} className="h-[calc(var(--o)*0.07)] w-[calc(var(--o)*0.07)]" />
                  </span>
                </button>
                <span aria-hidden className="pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f5f1e8]/75 md:text-[11px]">
                  {g.name}
                </span>
                {on && (
                  <span id={`orbit-tip-${g.slug}`} role="tooltip" className="absolute left-1/2 top-[calc(100%+28px)] z-10 w-[220px] -translate-x-1/2 rounded-lg border border-white/15 bg-[#0b1a18]/95 p-3 text-left shadow-2xl backdrop-blur">
                    <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-[#3fcfca]">{g.name}</span>
                    <span className="mt-1 block text-[13px] text-[#f5f1e8]">{info.counts}</span>
                    {info.result && <span className="mt-1 block text-[12px] leading-snug text-[#f5f1e8]/70">Last result: {info.result}</span>}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Inner ring: two players per sport, the other way round. */}
      <div className="orbit-inner orbit-anim absolute inset-0">
        {faces.map((p, i) => {
          const dim = active && p.squad.sportSlug !== active;
          const lit = (active && p.squad.sportSlug === active) || face === p.slug;
          return (
            <div key={p.slug} className="absolute z-[1] h-[calc(var(--o)*0.069)] w-[calc(var(--o)*0.069)] -translate-x-1/2 -translate-y-1/2" style={at(i * (360 / faces.length) + 18, INNER)}>
              <div className="orbit-upright relative h-full w-full">
                <button
                  type="button"
                  aria-label={`${p.name}, ${p.role ?? "player"}, ${p.squad.label}`}
                  onPointerEnter={() => setFace(p.slug)}
                  onPointerLeave={() => setFace(null)}
                  onFocus={() => setFace(p.slug)}
                  onBlur={() => setFace(null)}
                  onClick={(e) => open(p.slug, "card", e.currentTarget)}
                  className={cn("tap-44 relative block h-full w-full overflow-hidden rounded-full bg-[#13312d] ring-1 ring-[#3fcfca]/70 transition duration-300 hover:scale-125 focus-visible:scale-125", lit ? "grayscale-0" : "grayscale", dim && "opacity-30")}
                >
                  {p.photo ? (
                    <Image src={p.photo} alt="" fill sizes="48px" className="object-cover object-top" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-[10px] font-bold text-[#f5f1e8]/70">{initials(p.name)}</span>
                  )}
                </button>
                {face === p.slug && (
                  <span role="tooltip" className="pointer-events-none absolute left-1/2 top-[calc(100%+8px)] z-20 w-max max-w-[200px] -translate-x-1/2 rounded-md border border-white/15 bg-[#0b1a18]/95 px-2.5 py-1.5 text-left shadow-xl">
                    <span className="block text-[12px] font-semibold text-[#f5f1e8]">{p.name}</span>
                    <span className="block text-[11px] text-[#f5f1e8]/65">{[p.role, p.squad.label].filter(Boolean).join(" · ")}</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* The crest: breathes; hover turns it; click goes to the squads. */}
      <button
        type="button"
        onClick={() => document.getElementById("squad-select")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        aria-label="NSU Games & Sports Club: go to the squads"
        className="orbit-crest-in group absolute left-1/2 top-1/2 z-[3] h-[calc(var(--o)*0.27)] w-[calc(var(--o)*0.27)] -translate-x-1/2 -translate-y-1/2 rounded-full"
      >
        <span className="orbit-breathe absolute inset-0 rounded-full bg-[#0f2724]" />
        <span className="absolute inset-[16%] block transition-transform duration-300 group-hover:rotate-[8deg]">
          {crest ? <Image src={crest} alt="" fill sizes="96px" className="object-contain" priority /> : <span className={cn(ANTON, "flex h-full items-center justify-center text-[28px] text-[#3fcfca]")}>NSU</span>}
        </span>
      </button>
    </div>
  );
}

// ---- The hero

export function OrbitHero({ groups, crest, athletes, squads, titles }: { groups: SportGroup[]; crest: string | null; athletes: number; squads: number; titles: number }) {
  const [play, setPlay] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const reduce = Boolean(useReducedMotion());
  useEffect(() => {
    const t = window.setTimeout(() => setPlay(true), 250);
    return () => window.clearTimeout(t);
  }, []);
  // Parallax: the orbit leans toward the cursor (6° max); the big letters move the other way.
  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse" || !stage.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stage.current.style.setProperty("--tilt-x", `${(-y * 12).toFixed(2)}deg`);
    stage.current.style.setProperty("--tilt-y", `${(x * 12).toFixed(2)}deg`);
    stage.current.style.setProperty("--depth", `${(-x * 30).toFixed(1)}px`);
  };
  const reset = () => {
    stage.current?.style.setProperty("--tilt-x", "0deg");
    stage.current?.style.setProperty("--tilt-y", "0deg");
    stage.current?.style.setProperty("--depth", "0px");
  };
  const sports = groups.length;
  const stats: Stat[] = [
    { value: athletes, label: "Athletes" },
    { value: squads, label: "Squads" },
    { value: sports, label: "Sports" },
    { value: titles, label: titles === 1 ? "Title" : "Titles", href: "/achievements?type=title" },
  ];

  return (
    <section ref={stage} aria-labelledby="squads-heading" onPointerMove={onMove} onPointerLeave={reset} className="relative isolate z-10">
      {/* The big outlined club name behind everything. */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 overflow-hidden text-center">
        <span className="block transition-transform duration-500 ease-out" style={{ transform: "translateX(var(--depth, 0px))" }}>
          <span className={cn(ANTON, "orbit-drift inline-block whitespace-nowrap text-[180px] leading-none text-transparent [-webkit-text-stroke:1px_rgba(245,241,232,0.05)] md:text-[400px]")}>NSU SC</span>
        </span>
      </span>

      <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-4 pb-10 pt-8 sm:px-6 md:min-h-[640px] lg:grid-cols-12 lg:px-8 lg:pb-12">
        <div className="order-2 lg:order-1 lg:col-span-5">
          <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#3fcfca]/80">Teams</p>
          <h1 id="squads-heading" className={cn(ANTON, "mt-4 text-[56px] !leading-[0.9] text-[#f5f1e8] md:text-[80px] lg:text-[104px]")}>
            Our squads
          </h1>
          <p className="mt-5 max-w-md text-[18px] leading-relaxed text-[#f5f1e8]/70">
            {sports} sports, {squads} squads, {athletes} athletes wearing NSU colours.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-7 gap-y-1 border-t border-white/10 pt-2 md:gap-x-10">
            {stats.map((s, i) => (
              <Counter key={s.label} stat={s} index={i} play={play} />
            ))}
          </div>
        </div>
        <div className="order-1 flex justify-center lg:order-2 lg:col-span-7" style={{ perspective: 1000 }}>
          <div className="transition-transform duration-300 ease-out" style={{ transform: "rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))" }}>
            <Orbit groups={groups} crest={crest} />
          </div>
        </div>
      </div>
    </section>
  );
}
