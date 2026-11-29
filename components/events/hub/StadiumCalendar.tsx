"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useInView } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { LayoutList, Trophy } from "lucide-react";
import { FlapText } from "@/components/home/matchday/SplitFlap";
import { SportIcon } from "@/components/home/SportIcon";
import { Dialog } from "@/components/contact/interaction/Dialog";
import { eventHref } from "@/components/events/hub/shared";
import { EventCard, MONTHS, Stadium, pinLabel, placePins } from "@/components/events/hub/Stadium";
import { SeasonTickets } from "@/components/events/hub/Tickets";
import { dateRange, seasonEvents, seasonLead, seasonNumbers, sportIcon, sportLabel, type HubEvent, type SeasonKey } from "@/lib/events-hub";
import { cn } from "@/lib/utils";

const angleOf = (iso: string) => {
  const m = Number(iso.slice(5, 7)) - 1;
  const days = new Date(Date.UTC(Number(iso.slice(0, 4)), m + 1, 0)).getUTCDate();
  return -150 + m * 30 + ((Number(iso.slice(8, 10)) - 0.5) / days) * 30;
};

// A small pin for lists: the dugout under the stadium and the stand rows on phones.
function Chip({ e, active, onClick }: { e: HubEvent; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      data-cursor-sport={sportIcon(e.sport)}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-[36px] items-center gap-2 rounded-full border px-3 text-[13px] font-semibold transition hover:-translate-y-0.5",
        active ? "border-[#3fcfca] bg-[#3fcfca]/15 text-[#3fcfca]" : "border-white/20 text-[#f5f1e8]/85 hover:border-white/45",
      )}
    ><span className="sr-only">{pinLabel(e)} </span>
      <span className={cn("flex h-5 w-5 items-center justify-center rounded-full", e.status === "finished" ? "bg-[#f5f1e8] text-[#0b1a18]" : "bg-[#3fcfca] text-[#002e2c]")}>
        <SportIcon aria-hidden sport={sportIcon(e.sport)} strokeWidth={2} className="h-3 w-3" />
      </span>
      <span className="font-display text-[14px] font-extrabold uppercase">{e.code}</span>
    </button>
  );
}

// "This season in numbers": split-flap counters, any zero left out.
function Numbers({ list, seasonId }: { list: HubEvent[]; seasonId: string }) {
  const reduce = Boolean(useReducedMotion());
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const n = seasonNumbers(list);
  const stats = [
    { v: n.events, l: n.events === 1 ? "Event" : "Events" },
    { v: n.sports, l: n.sports === 1 ? "Sport covered" : "Sports covered" },
    { v: n.champions, l: n.champions === 1 ? "Champion crowned" : "Champions crowned" },
  ].filter((s) => s.v > 0);
  if (!stats.length) return <div ref={ref} />;
  return (
    <div ref={ref} className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-t border-white/10 pt-6">
      <span className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#f5f1e8]/55">This season in numbers</span>
      {stats.map((s, i) => (
        <span key={s.l} className="flex items-center gap-3">
          <FlapText key={`${seasonId}-${s.l}`} text={String(s.v).padStart(2, "0")} charset="0123456789" play={seen} still={reduce} delay={i * 140} className="text-[26px]" />
          <span className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#f5f1e8]/70">{s.l}</span>
        </span>
      ))}
    </div>
  );
}

// The same season as a plain dated list (also the stadium's text equivalent).
function SeasonList({ list }: { list: HubEvent[] }) {
  if (!list.length) return <p className="py-10 text-center text-[15px] text-[#f5f1e8]/60">No events on record for this season.</p>;
  return (
    <ol className="divide-y divide-white/10 border-y border-white/10">
      {list.map((e) => (
        <li key={e.id}>
          <Link href={eventHref(e)} className="grid grid-cols-[96px_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1 py-4 hover:bg-white/[0.03] md:grid-cols-[120px_110px_minmax(0,1fr)_140px_minmax(0,1fr)]">
            <span className="text-[13px] tabular-nums text-[#f5f1e8]/60">{e.yearOnly || !e.start ? "Date unknown" : dateRange(e)}</span>
            <span className="font-display text-[16px] font-extrabold uppercase text-[#3fcfca]">{e.code}</span>
            <span className="col-span-2 text-[15px] font-semibold text-[#f5f1e8] md:col-span-1">{e.name}</span>
            <span className="text-[13px] text-[#f5f1e8]/65">{sportLabel(e.sport) ?? "—"}</span>
            <span className="flex items-center gap-1.5 truncate text-[13px] text-[#f5f1e8]/80">
              {e.champions[0] && <Trophy aria-hidden className="h-3.5 w-3.5 shrink-0 text-[#3fcfca]" />}
              <span className="truncate">{e.champions[0]?.names ?? ""}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/**
 * "The stadium calendar": season tickets for every year on record, the season as a stadium
 * (months as stands, events as pins, today's floodlight), its numbers, and a list view.
 */
export function StadiumCalendar({ events, years, initial, today }: { events: HubEvent[]; years: number[]; initial: SeasonKey; today: string }) {
  const router = useRouter();
  const seasons: SeasonKey[] = useMemo(() => [...years, ...(events.some((e) => e.year === null) ? (["undated"] as const) : [])], [years, events]);
  const counts = useMemo(() => Object.fromEntries(seasons.map((s) => [String(s), seasonEvents(events, s).length])), [seasons, events]);
  const [season, setSeason] = useState<SeasonKey>(initial);
  const [view, setView] = useState<"stadium" | "list">("stadium");
  const list = useMemo(() => seasonEvents(events, season), [events, season]);
  const pins = useMemo(() => placePins(list), [list]);
  const undatedInSeason = list.filter((e) => e.yearOnly || !e.start);
  const [selected, setSelected] = useState<HubEvent | null>(() => seasonLead(list, today));
  const [sheet, setSheet] = useState<HubEvent | null>(null);
  const current = Number(today.slice(0, 4));
  const todayAngle = season === current ? angleOf(today) : null;
  const todayMonth = season === current ? Number(today.slice(5, 7)) - 1 : null;

  const choose = useCallback(
    (s: SeasonKey) => {
      setSeason(s);
      setSelected(seasonLead(seasonEvents(events, s), today));
      const url = new URL(window.location.href);
      url.searchParams.set("season", String(s));
      window.history.replaceState(window.history.state, "", url);
    },
    [events, today],
  );
  const open = (e: HubEvent) => router.push(eventHref(e));

  // ↑/↓ change season; Enter opens the chosen event.
  const onKey = (ev: KeyboardEvent) => {
    const t = ev.target as HTMLElement;
    if (t.closest("input, textarea, [role='radiogroup']")) return;
    if (ev.key === "ArrowUp" || ev.key === "ArrowDown") {
      ev.preventDefault();
      const i = seasons.indexOf(season);
      const next = seasons[Math.max(0, Math.min(seasons.length - 1, i + (ev.key === "ArrowUp" ? 1 : -1)))];
      if (next !== season) choose(next);
    } else if (ev.key === "Enter" && selected && t.id?.startsWith("pin-") && t.getAttribute("aria-pressed") === "true") {
      ev.preventDefault();
      open(selected);
    }
  };
  useEffect(() => {
    if (selected && !list.some((e) => e.id === selected.id)) setSelected(seasonLead(list, today));
  }, [list, selected, today]);

  return (
    <section aria-labelledby="season-heading" className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8" onKeyDown={onKey}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#f5f1e8]/55">The stadium calendar</p>
          <h2 id="season-heading" className="mt-2 text-[34px] !font-extrabold leading-none text-[#f5f1e8] md:text-[44px]">
            {season === "undated" ? "Undated" : `Season ${season}`}
          </h2>
        </div>
        <div role="group" aria-label="View" className="flex rounded-full border border-white/15 p-1">
          {(["stadium", "list"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn("inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold capitalize", view === v ? "bg-[#3fcfca] text-[#002e2c]" : "text-[#f5f1e8]/75 hover:text-[#f5f1e8]")}
            >
              {v === "list" && <LayoutList aria-hidden className="h-4 w-4" />}
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <SeasonTickets seasons={seasons} counts={counts} value={season} onChange={choose} />
      </div>

      {view === "list" ? (
        <div className="mt-6">
          <SeasonList list={list} />
        </div>
      ) : (
        <>
          {/* Desktop: the stadium. */}
          <div className="mt-6 hidden md:block">
            <Stadium season={season} list={list} pins={pins} selected={selected} onSelect={setSelected} onOpen={open} todayAngle={todayAngle} />
            {undatedInSeason.length > 0 && (
              <div className="mx-auto mt-2 flex max-w-[1100px] flex-wrap items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 px-4 py-3">
                <span className="mr-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#f5f1e8]/55">Dugout · month not on record</span>
                {undatedInSeason.map((e) => (
                  <Chip key={e.id} e={e} active={selected?.id === e.id} onClick={() => (selected?.id === e.id ? open(e) : setSelected(e))} />
                ))}
              </div>
            )}
          </div>

          {/* Phones: the stands as twelve rows; a tap opens the event in a sheet. */}
          <ol className="mt-4 space-y-1.5 md:hidden" aria-label={`Season ${season} by month`}>
            {MONTHS.map((name, m) => {
              const here = pins.filter((p) => p.month === m);
              const isToday = todayMonth === m;
              return (
                <li key={name} className={cn("relative flex min-h-[48px] items-center gap-3 rounded-lg px-3 py-2", m % 2 ? "bg-[#163934]" : "bg-[#13312d]", isToday && "ring-1 ring-[#3fcfca]")}>
                  {isToday && <span aria-hidden className="absolute inset-y-0 left-0 w-1 rounded-l-lg bg-[#3fcfca] shadow-[0_0_12px_#3fcfca]" />}
                  <span className={cn("w-10 shrink-0 font-display text-[16px] font-extrabold uppercase", isToday ? "text-[#3fcfca]" : "text-[#f5f1e8]/60")}>{name}</span>
                  <span className="flex flex-wrap gap-1.5">
                    {here.map((p) => (
                      <Chip key={p.e.id} e={p.e} active={false} onClick={() => setSheet(p.e)} />
                    ))}
                    {isToday && !here.length && <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#3fcfca]">Today</span>}
                  </span>
                </li>
              );
            })}
            {undatedInSeason.length > 0 && (
              <li className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-white/15 px-3 py-2">
                <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#f5f1e8]/55">Month not on record</span>
                {undatedInSeason.map((e) => (
                  <Chip key={e.id} e={e} active={false} onClick={() => setSheet(e)} />
                ))}
              </li>
            )}
            {list.length === 0 && (
              <li className="pt-3 text-center text-[15px] text-[#f5f1e8]/70">
                No events on record for {season === "undated" ? "this season" : season}.{" "}
                <Link href="/contact?topic=events" className="font-semibold text-[#3fcfca]">
                  Know about one? Tell us →
                </Link>
              </li>
            )}
          </ol>
          <Dialog open={sheet !== null} onClose={() => setSheet(null)} labelledBy="season-sheet-title" variant="sheet" peek>
            {sheet && (
              <div className="px-5 pb-2 pr-16">
                <h3 id="season-sheet-title" className="sr-only">
                  {sheet.name}
                </h3>
                <EventCard e={sheet} compact />
              </div>
            )}
          </Dialog>
        </>
      )}

      <Numbers list={list} seasonId={String(season)} />
    </section>
  );
}
