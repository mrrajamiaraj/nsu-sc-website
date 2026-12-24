"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { keepInside } from "@/lib/keep-inside";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { useReducedMotion } from "@/lib/motion";
import { ArrowUpRight } from "lucide-react";
import { ANTON } from "@/components/achievements/report/shared";
import { FlapText } from "@/components/home/matchday/SplitFlap";
import { SportIcon } from "@/components/home/SportIcon";
import { selectSquad } from "@/components/teams/squad-select/shared";
import { firstSide, GENDERS, GENDER_LABEL, type SportGroup } from "@/lib/squads";
import { cn } from "@/lib/utils";

// ---- The nine sports on the orbit, clockwise from the top: outdoor sports first, then indoor.
// Each matches a squad group by slug; a sport without squads yet invites interest instead.
const ORBIT_SPORTS = [
  { slug: "football", name: "Football" },
  { slug: "cricket", name: "Cricket" },
  { slug: "volleyball", name: "Volleyball" },
  { slug: "basketball", name: "Basketball" },
  { slug: "handball", name: "Handball" },
  { slug: "badminton", name: "Badminton" },
  { slug: "table-tennis", name: "Table Tennis" },
  { slug: "chess", name: "Chess" },
  { slug: "carrom", name: "Carrom" },
];
const STEP = 360 / ORBIT_SPORTS.length; // 40 degrees

// A point on the lane (radius --r), as offsets from the orbit's centre.
const unit = (deg: number) => ({ x: Math.sin((deg * Math.PI) / 180), y: -Math.cos((deg * Math.PI) / 180) });
const at = (deg: number): CSSProperties => {
  const p = unit(deg);
  return { left: `calc(50% + var(--r) * ${p.x.toFixed(4)})`, top: `calc(50% + var(--r) * ${p.y.toFixed(4)})` };
};

// "Register interest": the trials enquiry on the contact form, opening with "About Handball squad: ".
const interestHref = (name: string) => `/contact?topic=trials&about=${encodeURIComponent(`${name} squad`)}#contact-form`;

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
      <span aria-hidden className="mt-2 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/70 transition-colors group-hover:text-accent">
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

function Orbit({ groups, crest }: { groups: SportGroup[]; crest: string | null }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [offscreen, setOffscreen] = useState(false);
  const [spin, setSpin] = useState<string | null>(null);
  const lastPointer = useRef<string>("mouse");
  const bySlug = useMemo(() => new Map(groups.map((g) => [g.slug, g])), [groups]);

  // Pause off-screen and in a hidden tab.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let seen = true;
    const update = () => setOffscreen(!seen || document.hidden);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => (io.disconnect(), document.removeEventListener("visibilitychange", update));
  }, []);

  // A tapped-open tooltip closes on a tap anywhere else.
  useEffect(() => {
    if (!active) return;
    const away = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest(`[data-orbit-badge="${active}"]`)) setActive(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [active]);

  const choose = (slug: string) => {
    const g = bySlug.get(slug);
    // No squad yet: the click shows "Squad not posted yet".
    if (!g) {
      setActive(slug);
      return;
    }
    // Phones: the first tap shows the card, the second goes to the squad.
    if (lastPointer.current === "touch" && active !== slug) {
      setActive(slug);
      return;
    }
    setSpin(slug);
    window.setTimeout(() => setSpin(null), 520);
    const gender = firstSide(g);
    selectSquad({ sport: g.slug, gender, scroll: true, from: "orbit" });
    document.getElementById("squad-select")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const paused = offscreen || active !== null;

  return (
    <div ref={root} className="orbit mx-auto" data-paused={paused} onPointerDown={(e) => (lastPointer.current = e.pointerType)}>
      {/* The lane: two hairlines with dashed markings between, on the badge circle. */}
      <svg aria-hidden viewBox="0 0 400 400" className="absolute left-[calc(var(--b)/2)] top-[calc(var(--b)/2)] h-[calc(100%-var(--b))] w-[calc(100%-var(--b))] overflow-visible">
        <circle cx="200" cy="200" r="204" fill="none" stroke="#f5f1e8" strokeOpacity="0.1" pathLength={1} className="orbit-draw" />
        <circle cx="200" cy="200" r="196" fill="none" stroke="#f5f1e8" strokeOpacity="0.1" pathLength={1} className="orbit-draw" />
        <circle cx="200" cy="200" r="200" fill="none" stroke="#f5f1e8" strokeOpacity="0.07" strokeDasharray="3 9" />
      </svg>

      {/* The ring of sport badges, turning clockwise. */}
      <div className="orbit-ring orbit-anim absolute inset-0">
        {ORBIT_SPORTS.map((s, i) => (
          <span key={`t-${s.slug}`} aria-hidden className="orbit-trail" style={{ "--a": `${i * STEP}deg` } as CSSProperties} />
        ))}
        {ORBIT_SPORTS.map((s, i) => {
          const g = bySlug.get(s.slug);
          const p = unit(i * STEP);
          const on = active === s.slug;
          const info = g ? lastLine(g) : null;
          return (
            <div
              key={s.slug}
              className={cn("orbit-launch orbit-badge absolute -translate-x-1/2 -translate-y-1/2", on ? "z-[5]" : "z-[2]")}
              style={{ ...at(i * STEP), "--from-x": `calc(var(--r) * ${(-p.x).toFixed(4)})`, "--from-y": `calc(var(--r) * ${(-p.y).toFixed(4)})`, animationDelay: `${600 + i * 90}ms` } as CSSProperties}
            >
              {/* Upright wrapper: the badge, its label and its tooltip turn back together. */}
              <div
                data-orbit-badge={s.slug}
                className="orbit-upright relative h-full w-full"
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(s.slug)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                // Keyboard only: Chrome focuses a button before its tap, which would skip the card.
                onFocus={(e) => e.target.matches(":focus-visible") && setActive(s.slug)}
                onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setActive(null)}
              >
                <button
                  type="button"
                  aria-label={info ? `${s.name}: ${info.counts}${info.result ? `. Last result: ${info.result}` : ""}. Show the squad.` : `${s.name}: squad not posted yet`}
                  aria-describedby={on ? `orbit-tip-${s.slug}` : undefined}
                  aria-expanded={g ? undefined : on}
                  onClick={() => choose(s.slug)}
                  className={cn(
                    "flex h-full w-full flex-col items-center justify-center gap-[2px] rounded-full border-[1.5px] bg-surface-2 px-1 text-ink shadow-[0_10px_24px_-10px_rgba(0,0,0,0.8)] transition-[transform,border-color,box-shadow] duration-300 focus-visible:outline-none active:scale-[0.97]",
                    on ? "scale-[1.2] border-accent shadow-[0_0_24px_rgba(63,207,202,0.45)]" : "border-accent/40",
                    spin === s.slug && "orbit-spin-once",
                  )}
                >
                  <span aria-hidden className={`orbit-icon-${s.slug} block`}>
                    <SportIcon sport={s.name} strokeWidth={1.6} className="orbit-badge-icon" />
                  </span>
                  <span aria-hidden className="orbit-badge-label block text-center font-medium uppercase leading-none tracking-[-0.03em] text-ink/85 [font-family:var(--font-home),system-ui,sans-serif]">
                    {s.name}
                  </span>
                </button>
                {on && (
                  // The 14px top padding bridges the gap, so the mouse can reach the link.
                  <span ref={keepInside} id={`orbit-tip-${s.slug}`} role="tooltip" className="absolute left-1/2 top-full z-10 block w-[220px] -translate-x-1/2 pt-[14px] text-left">
                    <span className="block rounded-lg border border-hi/15 bg-deep/95 p-3 shadow-2xl backdrop-blur">
                      <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-accent">{s.name}</span>
                      {info ? (
                        <>
                          <span className="mt-1 block text-[13px] text-ink">{info.counts}</span>
                          {info.result && <span className="mt-1 block text-[12px] leading-snug text-ink/70">Last result: {info.result}</span>}
                        </>
                      ) : (
                        <>
                          <span className="mt-1 block text-[13px] text-ink">Squad not posted yet</span>
                          <Link href={interestHref(s.name)} className="mt-2 inline-flex min-h-[32px] items-center text-[13px] font-semibold text-accent hover:text-accent-strong">
                            Register interest →
                          </Link>
                        </>
                      )}
                    </span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* The crest: hover turns it; click goes to the squads. */}
      <button
        type="button"
        onClick={() => document.getElementById("squad-select")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        aria-label="NSU Games & Sports Club: go to the squads"
        className="orbit-crest-in group absolute left-1/2 top-1/2 z-[3] h-[calc(var(--r)*0.68)] w-[calc(var(--r)*0.68)] -translate-x-1/2 -translate-y-1/2 rounded-full"
      >
        <span className="orbit-glow absolute inset-0 rounded-full bg-surface" />
        <span className="absolute inset-[16%] block transition-transform duration-300 group-hover:rotate-[8deg]">
          {crest ? <Image src={crest} alt="" fill sizes="140px" className="object-contain" priority /> : <span className={cn(ANTON, "flex h-full items-center justify-center text-[28px] text-accent")}>NSU</span>}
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
          <span className={cn(ANTON, "inline-block whitespace-nowrap text-[180px] leading-none text-transparent [-webkit-text-stroke:1px_rgba(245,241,232,0.05)] md:text-[400px]")}>NSU SC</span>
        </span>
      </span>

      <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-4 pb-10 pt-8 sm:px-6 md:min-h-[640px] lg:grid-cols-12 lg:px-8 lg:pb-12">
        <div className="order-2 lg:order-1 lg:col-span-5">
          <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-accent/80">Teams</p>
          <h1 id="squads-heading" className={cn(ANTON, "mt-4 text-[56px] !leading-[0.9] text-ink md:text-[80px] lg:text-[104px]")}>
            Our squads
          </h1>
          <p className="mt-5 max-w-md text-[18px] leading-relaxed text-ink/70">
            {sports} sports, {squads} squads, {athletes} athletes wearing NSU colours.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-7 gap-y-1 border-t border-hi/10 pt-2 md:gap-x-10">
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
