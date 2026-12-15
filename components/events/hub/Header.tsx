"use client";

import Link from "@/components/ui/WarmLink";
import { useLive } from "@/lib/use-live";
import { useMedia } from "@/components/contact/interaction/hooks";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/motion";
import { FlapText } from "@/components/home/matchday/SplitFlap";
import { eventHref } from "@/components/events/hub/shared";
import { sportLabel, type HubEvent } from "@/lib/events-hub";
import { cn } from "@/lib/utils";

const CYCLE = 4000;
const fit = (text: string, n: number) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text);

/** The latest five events with a champion, newest first. */
export function latestResults(events: HubEvent[]) {
  return events
    .filter((e) => e.status === "finished" && e.champions.length > 0)
    .sort((a, b) => (b.start ?? "").localeCompare(a.start ?? ""))
    .slice(0, 5);
}

// A three-row split-flap scoreboard that flips to the next result every 4 seconds. On phones
// (and with reduced motion) it stays on the latest result.
function Scoreboard({ results }: { results: HubEvent[] }) {
  const phone = useMedia("(max-width: 767px)");
  const still = Boolean(useReducedMotion()) || phone;
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  // Flips only once the page is idle, while the board is on screen.
  const [box, live] = useLive<HTMLSpanElement>();
  useEffect(() => {
    if (!live) return;
    setPlay(true);
    if (still || results.length < 2) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % results.length), CYCLE);
    return () => window.clearInterval(t);
  }, [live, still, results.length]);
  const e = results[phone ? 0 : i];
  if (!e) return null;
  const rows = [e.code, sportLabel(e.sport) ?? "Tournament", e.champions[0].names];
  return (
    <Link data-theme="dark" href={eventHref(e)} className="group block rounded-xl border border-hi/10 bg-well p-4 shadow-[inset_0_0_0_1px_rgba(245,241,232,0.03)] hover:border-accent/50"><span className="sr-only">{`Latest result: ${e.name}, champions ${e.champions[0].names}`} </span>
      <span className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55">
        Scoreboard
        <span className="flex items-center gap-1.5 text-accent">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#3fcfca]" />
          Latest results
        </span>
      </span>
      <span ref={box} aria-hidden className="mt-3 block space-y-1.5">
        {rows.map((text, r) => (
          <FlapText key={r} text={fit(text, r === 2 ? 18 : 12)} play={play} still={still} replay={i} delay={r * 120} accent={r === 0} className={cn(r === 0 ? "text-[22px]" : "text-[15px]")} />
        ))}
      </span>
      <span className="mt-3 block text-[12px] font-semibold text-accent opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Results &amp; photos →</span>
    </Link>
  );
}

/** Page header: the title, with a live scoreboard of the latest results beside it. */
export function EventsHeader({ events }: { events: HubEvent[] }) {
  const results = latestResults(events);
  return (
    <header className="relative isolate overflow-hidden">
      {/* Floodlights from the top corners and faint pitch markings in the bottom-right corner. */}
      <span aria-hidden className="pointer-events-none absolute -left-40 -top-40 -z-10 h-[520px] w-[520px] [background:conic-gradient(from_135deg_at_0%_0%,transparent_0deg,rgba(255,255,255,0.045)_18deg,transparent_40deg)]" />
      <span aria-hidden className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[520px] w-[520px] [background:conic-gradient(from_185deg_at_100%_0%,transparent_0deg,rgba(255,255,255,0.045)_22deg,transparent_44deg)]" />
      <svg aria-hidden viewBox="0 0 220 160" className="pointer-events-none absolute -bottom-6 right-0 -z-10 hidden h-[160px] w-[220px] text-ink/[0.06] lg:block" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M220 20H60v140" />
        <path d="M220 60h-90v100" />
        <circle cx="60" cy="160" r="42" />
      </svg>

      <div className="mx-auto grid max-w-[1280px] items-end gap-10 px-4 pb-10 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8 lg:pb-12 lg:pt-16">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-accent/80">Events</p>
          <h1 className="mt-4 text-[52px] !font-extrabold uppercase !leading-[0.88] text-ink sm:text-[72px] lg:text-[96px]">
            Fixtures
            <span className="block text-transparent [-webkit-text-stroke:2px_#3fcfca]">&amp; results</span>
          </h1>
        </div>
        {results.length > 0 && <Scoreboard results={results} />}
      </div>
    </header>
  );
}

/** A TV-style results ticker: "RESULTS" then every recent champion, each linking to its event.
 *  It slides by itself from md up, only while on screen; on phones it stays still and swipes. */
export function ResultsTicker({ events }: { events: HubEvent[] }) {
  const reduce = Boolean(useReducedMotion());
  const [box, live] = useLive<HTMLDivElement>();
  const items = events
    .filter((e) => e.champions.length > 0)
    .sort((a, b) => (b.start ?? "").localeCompare(a.start ?? ""))
    .slice(0, 10);
  if (items.length === 0) return null;
  const line = (copy: boolean) =>
    items.map((e) => (
      <li key={`${e.id}-${copy}`} aria-hidden={copy || undefined} className={cn("shrink-0 items-center", copy ? "hidden md:flex" : "flex")}>
        <Link href={eventHref(e)} tabIndex={copy ? -1 : 0} className="tap-44 whitespace-nowrap px-5 text-[14px] text-ink/85 hover:text-accent">
          <span className="font-display text-[15px] font-extrabold uppercase text-ink">{e.code}</span>
          {sportLabel(e.sport) && <span className="text-ink/60"> {sportLabel(e.sport)}</span>}: {e.champions[0].names}
        </Link>
        <span aria-hidden className="text-accent">•</span>
      </li>
    ));
  return (
    <section data-theme="dark" aria-label="Recent results" className="flex h-11 items-stretch border-y border-hi/10 bg-well">
      <span className="relative z-[1] flex shrink-0 items-center bg-[#3fcfca] px-4 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#002e2c] [clip-path:polygon(0_0,100%_0,calc(100%-10px)_100%,0_100%)] sm:pr-6">Results</span>
      <div ref={box} className={cn("group no-scrollbar min-w-0 flex-1 overflow-x-auto overscroll-x-contain", !reduce && "md:overflow-x-hidden")}>
        <ul data-paused={!live} className={cn("flex h-full w-max items-center", !reduce && "events-ticker group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]")} style={reduce ? undefined : { animationDuration: `${items.length * 6}s` }}>
          {line(false)}
          {!reduce && line(true)}
        </ul>
      </div>
    </section>
  );
}
