"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGroup, m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { FlapText } from "@/components/home/matchday/SplitFlap";
import { ChampionshipBanners } from "@/components/home/ChampionshipBanners";
import { FilterBar, type TypeFilter, type YearFilter } from "@/components/achievements/trophy/FilterBar";
import { FOUNDED } from "@/lib/gazette";
import { Ledger } from "@/components/achievements/trophy/Ledger";
import { BLUR } from "@/components/achievements/trophy/shared";
import { MatchReport, TROPHY_QUERY_KEY } from "@/components/achievements/report/MatchReport";
import { Dialog } from "@/components/contact/interaction/Dialog";
import type { Honour } from "@/lib/honours";
import type { ReportData } from "@/lib/report";
import { TYPE_LABEL, TYPE_ORDER, entryPath, sportKey, type EntryType, type TrophyEntry } from "@/lib/trophy";
import { cn } from "@/lib/utils";

const TALLY: EntryType[] = ["title", "podium", "individual", "milestone"];

// The type in the address bar: ?type=titles (the singular, ?type=title, still works).
const TYPE_SLUG: Record<EntryType, string> = { title: "titles", podium: "podiums", individual: "individual", milestone: "milestones", moment: "moments" };
function typeFromParam(value: string | null): TypeFilter {
  if (!value) return "all";
  const v = value.toLowerCase();
  return (TYPE_ORDER.find((t) => t === v || TYPE_SLUG[t] === v) as EntryType | undefined) ?? "all";
}
function yearFromParam(value: string | null): YearFilter {
  if (!value) return null;
  if (value.toLowerCase() === "undated") return "undated";
  const n = Number(value);
  return Number.isInteger(n) && n > 1900 ? n : null;
}

// Tally board: split-flap counts (the server renders the real numbers; they flip on load).
// Clicking a counter filters the page to that type.
function Tally({ counts, type, onType }: { counts: Record<TypeFilter, number>; type: TypeFilter; onType: (t: TypeFilter) => void }) {
  const reduce = Boolean(useReducedMotion());
  const [play, setPlay] = useState(false);
  useEffect(() => setPlay(true), []);
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-6 lg:gap-x-10">
      {TALLY.map((t, i) => {
        const active = type === t;
        return (
          <button
            key={t}
            type="button"
            aria-pressed={active}
            onClick={() => onType(active ? "all" : t)}
            className="group relative flex flex-col items-start pb-3 text-left"
          >
            <span className="sr-only">
              {counts[t]} {TYPE_LABEL[t].tally}. Show only these.
            </span>
            <FlapText text={String(counts[t])} charset="0123456789" play={play} still={reduce} delay={i * 140} className="text-[44px] md:text-[56px]" />
            <span aria-hidden className="mt-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/70 transition-colors group-hover:text-ink">
              {TYPE_LABEL[t].tally}
            </span>
            <span aria-hidden className={cn("absolute bottom-0 left-0 h-[2px] bg-[#3fcfca] transition-all duration-300", active ? "w-full" : "w-0 group-hover:w-6")} />
          </button>
        );
      })}
    </div>
  );
}

// Undated entries as a strip of prints, slightly askew; they straighten on hover.
function Archive({ entries, onOpen }: { entries: TrophyEntry[]; onOpen: (id: string) => void }) {
  if (entries.length === 0) return null;
  return (
    <section aria-labelledby="archive-heading" className="mx-auto max-w-[1280px] px-6 pt-24 lg:px-8">
      <h2 id="archive-heading" className="text-[40px] !font-extrabold uppercase leading-none text-ink md:text-[56px]">
        From the archive
      </h2>
      <p className="mt-3 text-[16px] text-ink/65">
        Moments we&rsquo;re still dating. Know the year?{" "}
        <Link href="/contact?topic=other" className="font-semibold text-accent underline-offset-4 hover:underline">
          Tell us
        </Link>
        .
      </p>
      <ul className="mt-8 flex flex-wrap gap-8">
        {entries.map((entry, i) => (
          <li key={entry.id}>
            <button
              type="button"
              onClick={() => onOpen(entry.id)}
              style={{ rotate: `${i % 2 ? 2 : -1.5}deg` }}
              className="block w-[220px] bg-[#f5f1e8] p-2.5 pb-4 text-left shadow-[0_14px_28px_-12px_rgba(0,0,0,0.7)] transition-[rotate,transform] duration-300 hover:-translate-y-1 hover:!rotate-0 focus-visible:!rotate-0"
            >
              <span data-cursor="view" className="relative block aspect-square overflow-hidden bg-page">
                {entry.photos[0] && <Image src={entry.photos[0]} alt="" fill sizes="220px" placeholder="blur" blurDataURL={BLUR} className="object-cover" />}
              </span>
              <span className="mt-3 block text-[14px] font-semibold leading-snug text-[#0b2524]">{entry.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// The room at /achievements. A story opens over it as that achievement's match report: the
// useSearchParams() makes a static page render everything under its Suspense boundary in the
// browser only (the room would be missing from the HTML and jump in after hydration). This
// small bridge is the only part that reads it, and hands the query up once it's known.
function SearchParamsBridge({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const params = useSearchParams();
  const key = params.toString();
  useEffect(() => {
    onChange(new URLSearchParams(key));
  }, [key, onChange]);
  return null;
}

// URL moves to /achievements/<slug> with the History API (no page load), so the link can be
// shared and Back closes it. Loading that URL directly renders the report as a full page.
export function TrophyRoom({ entries, reports, banners }: { entries: TrophyEntry[]; reports: Record<string, ReportData>; banners: Honour[]; maxYear?: number }) {
  const router = useRouter();
  const pathname = usePathname();
  // Empty on the server and the first paint (all entries); the bridge below fills it in.
  const [params, setParams] = useState(() => new URLSearchParams());
  const [type, setType] = useState<TypeFilter>(() => typeFromParam(params.get("type")));
  const [sport, setSport] = useState((params.get("sport") ?? "").toLowerCase());
  // The year filter (?year=2013 or ?year=undated); `activeYear` is the year in view.
  const [year, setYear] = useState<YearFilter>(() => yearFromParam(params.get("year")));
  const [activeYear, setActiveYear] = useState<number | null>(null);
  const ledger = useRef<HTMLDivElement>(null);
  const pushed = useRef(false);
  const pathSlug = pathname.match(/^\/achievements\/([^/]+)$/)?.[1] ?? null;
  const openId = pathSlug ? (entries.find((e) => e.slug === pathSlug || e.id === pathSlug)?.id ?? null) : null;

  // ---- Filtering
  const matchesSport = useCallback((e: TrophyEntry) => !sport || sportKey(e.sport) === sport, [sport]);
  const matchesYear = useCallback((e: TrophyEntry) => year === null || (year === "undated" ? !e.year : e.year === year), [year]);
  const matchesType = useCallback((e: TrophyEntry) => type === "all" || e.type === type, [type]);
  // Token counts follow the sport and year filters; the rail's dots follow type and sport.
  const counts = useMemo(() => {
    const out = { all: 0 } as Record<TypeFilter, number>;
    for (const t of TYPE_ORDER) out[t] = 0;
    for (const e of entries.filter((x) => matchesSport(x) && matchesYear(x))) {
      out[e.type] += 1;
      out.all += 1;
    }
    return out;
  }, [entries, matchesSport, matchesYear]);
  const railYears = useMemo(() => {
    const map = new Map<number, { year: number; titles: number; others: number }>();
    for (const e of entries.filter((x) => matchesSport(x) && matchesType(x))) {
      if (!e.year) continue;
      const row = map.get(e.year) ?? { year: e.year, titles: 0, others: 0 };
      if (e.type === "title") row.titles += 1;
      else row.others += 1;
      map.set(e.year, row);
    }
    return Array.from(map.values()).sort((a, b) => a.year - b.year);
  }, [entries, matchesSport, matchesType]);
  const railUndated = entries.filter((x) => matchesSport(x) && matchesType(x) && !x.year).length;
  const visible = entries.filter((e) => matchesSport(e) && matchesType(e) && matchesYear(e));
  const weight = (e: TrophyEntry) => TYPE_ORDER.indexOf(e.type);
  const groups = useMemo(() => {
    const map = new Map<number, TrophyEntry[]>();
    for (const e of visible) if (e.year) map.set(e.year, [...(map.get(e.year) ?? []), e]);
    return Array.from(map.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([year, list]) => ({ year, entries: list.sort((a, b) => weight(a) - weight(b)) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible.map((e) => e.id).join()]);
  const undated = visible.filter((e) => !e.year);
  const sports = useMemo(() => {
    const seen = new Map<string, string>();
    for (const e of entries) if (!seen.has(sportKey(e.sport))) seen.set(sportKey(e.sport), e.sport.replace(/\s*\(.*\)$/, ""));
    return Array.from(seen, ([key, label]) => ({ key, label }));
  }, [entries]);

  // ---- URL: filters in the query (?type=title&sport=football); an open story at /achievements/<id>.
  const query = () => {
    const q = new URLSearchParams();
    if (type !== "all") q.set("type", TYPE_SLUG[type]);
    if (sport) q.set("sport", sport);
    if (year !== null) q.set("year", String(year));
    const s = q.toString();
    return s ? `?${s}` : "";
  };
  const first = useRef(true);
  useEffect(() => {
    // The match report's "Trophy room" link comes back to these filters.
    try {
      window.sessionStorage.setItem(TROPHY_QUERY_KEY, query());
    } catch {
      /* storage blocked */
    }
    if (first.current) {
      first.current = false;
      return;
    }
    if (!openId) router.replace(`/achievements${query()}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, sport, year]);

  // Filter links (a report's tag, sport or year, or a breadcrumb) land back here with new
  // query values; follow them. While a story is open the URL is its own, so leave filters be.
  const paramKey = pathname === "/achievements" ? params.toString() : null;
  useEffect(() => {
    if (paramKey === null) return;
    setType(typeFromParam(params.get("type")));
    setSport((params.get("sport") ?? "").toLowerCase());
    const y = yearFromParam(params.get("year"));
    setYear(y);
    if (y !== null) window.setTimeout(() => toYear(y), 120);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramKey]);

  const pathOf = (id: string) => {
    const entry = entries.find((e) => e.id === id);
    return entry ? entryPath(entry) : `/achievements/${id}`;
  };
  const open = (id: string) => {
    pushed.current = true;
    window.history.pushState(null, "", pathOf(id));
  };
  const go = (id: string) => window.history.replaceState(null, "", pathOf(id));
  const close = () => {
    // Opened from the list: step back to it, filters and scroll intact.
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
      return;
    }
    window.history.replaceState(null, "", `/achievements${query()}`);
  };
  useEffect(() => {
    if (!openId) pushed.current = false;
  }, [openId]);

  // ---- Which year is in view, for the scrubber handle.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-year]"));
    const io = new IntersectionObserver(
      (items) => {
        const top = items.filter((i) => i.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActiveYear(Number((top.target as HTMLElement).dataset.year));
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [groups]);

  // Scroll to a year's shelf (or the archive) and flash it.
  const toYear = (y: number | "undated") => {
    if (y !== "undated") setActiveYear(y);
    const el = document.getElementById(y === "undated" ? "archive-heading" : `year-${y}`);
    if (!el) return;
    el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    el.classList.remove("year-flash");
    void el.offsetWidth;
    el.classList.add("year-flash");
    window.setTimeout(() => el.classList.remove("year-flash"), 1600);
  };
  const pickYear = (y: YearFilter) => {
    setYear(y);
    if (y === null) ledger.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.setTimeout(() => toYear(y), 80);
  };
  const clearFilters = () => {
    setType("all");
    setSport("");
    setYear(null);
  };
  const filtered = type !== "all" || Boolean(sport) || year !== null;
  const sportName = sports.find((s) => s.key === sport)?.label;
  const kind = type === "all" ? "achievement" : TYPE_LABEL[type].tab.toLowerCase().replace(/s$/, "");
  const shown = visible.length;
  const resultLine = `Showing ${shown} ${type === "individual" ? `individual award${shown === 1 ? "" : "s"}` : `${kind}${shown === 1 ? "" : "s"}`}${sportName ? ` in ${sportName.toLowerCase()}` : ""}${year === "undated" ? ", undated" : year !== null ? ` from ${year}` : ""}`;
  const pickType = (t: TypeFilter) => {
    setType(t);
    ledger.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const report = openId ? (reports[openId] ?? null) : null;

  return (
    <LayoutGroup>
      <Suspense fallback={null}>
        <SearchParamsBridge onChange={setParams} />
      </Suspense>
      {/* Hero: left-aligned title, tally board on the right. */}
      <header className="mx-auto grid max-w-[1280px] gap-10 px-6 pb-14 pt-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:px-8 lg:pt-16">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-accent/80">Record book</p>
          <h1 className="mt-3 text-[56px] !font-extrabold uppercase leading-[0.88] text-ink md:text-[88px] lg:text-[104px]">
            The trophy
            <br />
            room
          </h1>
          <p className="mt-5 max-w-xl text-[18px] leading-relaxed text-ink/70">Every title, podium and personal award won in NSU colours.</p>
        </div>
        <Tally counts={counts} type={type} onType={pickType} />
      </header>

      {banners.length > 0 && <ChampionshipBanners honours={banners} eyebrow="The real wins" title="Titles" showAllLink={false} onSelect={open} />}

      <div ref={ledger} className="scroll-mt-24 pt-10">
        <FilterBar
          type={type}
          counts={counts}
          onType={setType}
          sport={sport}
          sports={sports}
          onSport={setSport}
          founded={FOUNDED}
          years={railYears}
          undated={railUndated}
          year={year}
          spyYear={activeYear}
          onYear={pickYear}
        />
        <p aria-live="polite" className="mx-auto mt-4 flex max-w-[1280px] flex-wrap items-baseline gap-x-3 px-[clamp(16px,4vw,32px)] text-[14px] text-ink/70">
          {resultLine}
          {filtered && (
            <button type="button" onClick={clearFilters} className="font-semibold text-accent underline-offset-4 hover:underline">
              Clear filters
            </button>
          )}
        </p>
        <motion.div layout className="pt-8">
          <Ledger groups={groups} onOpen={open} />
        </motion.div>
      </div>

      <Archive entries={undated} onOpen={open} />

      {/* The story overlay: the match report in a sheet (full height, drag the handle down to close on phones). */}
      <Dialog open={Boolean(report)} onClose={close} labelledBy="report-title" variant="sheet" bare>
        {report && <MatchReport data={report} mode="overlay" onGo={go} onClose={close} />}
      </Dialog>

      {/* Plain links so every entry is reachable without the overlay. */}
      <nav aria-label="All achievements" className="sr-only">
        <ul>
          {entries.map((e) => (
            <li key={e.id}>
              <Link href={entryPath(e)}>{e.title}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </LayoutGroup>
  );
}
