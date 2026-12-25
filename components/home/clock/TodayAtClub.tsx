"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { ArrowRight } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { FlapText } from "@/components/home/matchday/SplitFlap";
import { ClockFace } from "@/components/home/clock/ClockFace";
import { MONTHS_LONG, WEEKDAYS_LONG, dhakaMidnight, dhakaParts, isoDay, pad } from "@/lib/club-clock-time";
import type { ClockData, HistoryLine, PanelEvent } from "@/lib/club-clock";
import { useReducedMotion } from "@/lib/motion";

// Clock on the left, today on the right (below it on tablets and phones). One time source:
// the clock's frame loop reports each second here for the digital time and the countdown.
// The first render uses the server's `renderedAt`, so hydration matches the HTML exactly.

export function TodayAtClub({ data, renderedAt, logoUrl }: { data: ClockData; renderedAt: number; logoUrl: string | null }) {
  const [now, setNow] = useState(renderedAt);
  const onSecond = useCallback((ms: number) => setNow(ms), []);

  return (
    <div className="mt-10 grid items-center gap-10 lg:grid-cols-[420px_minmax(0,1fr)] lg:gap-16">
      <ClockFace renderedAt={renderedAt} events={data.events} logoUrl={logoUrl} onSecond={onSecond} />
      <TodayPanel now={now} data={data} />
    </div>
  );
}

const link =
  "tap-44 inline-flex items-center gap-1.5 text-sm font-semibold text-accent underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none";

function TodayPanel({ now, data }: { now: number; data: ClockData }) {
  const reduce = useReducedMotion();
  const p = dhakaParts(now);
  const today = isoDay(p);
  const dateLine = `${WEEKDAYS_LONG[p.weekday]}, ${p.day} ${MONTHS_LONG[p.month]} ${p.year}`;

  // Next up: live or still to come today; otherwise the last result.
  const next = data.upcoming.find((e) => (e.end ?? e.start) >= today) ?? null;
  const onThisDay = useMemo(() => pickHistory(data.history, today), [data.history, today]);

  return (
    <div className="mx-auto w-full max-w-xl lg:mx-0">
      <p className="font-display text-[32px] !font-extrabold uppercase leading-[0.95] text-hi sm:text-[40px]">{dateLine}</p>
      <div className="mt-4 flex items-center gap-3">
        <time dateTime={`${today}T${pad(p.hour)}:${pad(p.minute)}`} aria-live="off" className="flex items-center gap-1 text-[22px] sm:text-[26px]">
          <span className="sr-only">
            {pad(p.hour)}:{pad(p.minute)} in Dhaka
          </span>
          <FlapText text={pad(p.hour)} cycle={false} still={reduce} />
          <span aria-hidden className="font-mono font-bold text-ink/50">
            :
          </span>
          <FlapText text={pad(p.minute)} cycle={false} still={reduce} />
          <span aria-hidden className="font-mono font-bold text-ink/50">
            :
          </span>
          <FlapText text={pad(p.second)} cycle={false} still={reduce} />
        </time>
        <span aria-hidden className="text-[12px] font-semibold uppercase tracking-[0.2em] text-ink/60">
          · Dhaka
        </span>
      </div>

      <div className="mt-8 border-t border-hi/10 pt-6">
        {next ? <NextUp event={next} now={now} today={today} reduce={reduce} /> : data.last ? <LastUp event={data.last} /> : null}
      </div>

      {onThisDay && (
        <p className="mt-6 border-t border-hi/10 pt-5 text-[15px] leading-relaxed text-ink/80">
          <span className="mr-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">On this day</span>
          <Link href={onThisDay.href} className="underline-offset-4 hover:text-hi hover:underline focus-visible:underline focus-visible:outline-none">
            In {onThisDay.year}: {onThisDay.text}.
          </Link>
        </p>
      )}

      <div className="mt-6">
        <Link href="/events" className={link}>
          Full season calendar <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">{children}</p>;
}

function Poster({ event }: { event: PanelEvent }) {
  return (
    <Link
      href={event.href}
      tabIndex={-1}
      aria-hidden
      className="relative hidden h-[104px] w-[78px] shrink-0 overflow-hidden rounded-lg border border-hi/10 bg-surface-2 min-[400px]:block"
    >
      {event.poster ? (
        <Image src={event.poster} alt="" fill sizes="78px" className="object-cover" />
      ) : (
        <span className="absolute inset-0 grid place-items-center px-1 text-center font-display text-lg font-extrabold uppercase leading-none text-ink/60">{event.code}</span>
      )}
    </Link>
  );
}

function NextUp({ event, now, today, reduce }: { event: PanelEvent; now: number; today: string; reduce: boolean }) {
  const live = today >= event.start;
  const left = Math.max(0, Math.floor((dhakaMidnight(event.start) - now) / 1000));
  const parts = [Math.floor(left / 86400), Math.floor((left % 86400) / 3600), Math.floor((left % 3600) / 60), left % 60].map(pad);
  const labels = ["days", "hrs", "min", "sec"];

  return (
    <div>
      <Eyebrow>{live ? "On now" : "Next up"}</Eyebrow>
      <div className="mt-3 flex gap-4">
        <Poster event={event} />
        <div className="min-w-0">
          <Link href={event.href} className="tap-44 block font-display text-[26px] !font-extrabold uppercase leading-none text-hi hover:text-accent focus-visible:text-accent focus-visible:outline-none">
            {event.name}
          </Link>
          <p className="mt-2 text-sm text-ink/70">
            {event.range}
            {event.venue && <> · {event.venue}</>}
          </p>
        </div>
      </div>

      {!live && (
        <div className="mt-5">
          <p className="sr-only">Starts {event.range}</p>
          <div aria-hidden className="flex items-start gap-1.5 text-[20px] sm:gap-2 sm:text-[24px]">
            {parts.map((value, i) => (
              <div key={labels[i]} className="flex items-start gap-1.5 sm:gap-2">
                {i > 0 && <span className="pt-[0.15em] font-mono font-bold text-ink/50">:</span>}
                <div className="flex flex-col items-center gap-1">
                  <FlapText text={value} cycle={false} still={reduce} />
                  <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink/60">{labels[i]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1">
        {event.registerUrl && (
          <a href={event.registerUrl} target="_blank" rel="noopener noreferrer" className={link}>
            Register <ArrowRight aria-hidden className="h-4 w-4" />
          </a>
        )}
        <Link href={event.href} className={link}>
          Event details <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function LastUp({ event }: { event: PanelEvent }) {
  return (
    <div>
      <Eyebrow>Last up</Eyebrow>
      <div className="mt-3 flex gap-4">
        <Poster event={event} />
        <div className="min-w-0">
          <Link href={event.href} className="tap-44 block font-display text-[26px] !font-extrabold uppercase leading-none text-hi hover:text-accent focus-visible:text-accent focus-visible:outline-none">
            {event.name}
          </Link>
          <p className="mt-2 text-sm text-ink/70">
            {event.range}
            {event.venue && <> · {event.venue}</>}
          </p>
          {event.champions.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm text-ink/85">
              {event.champions.map((c) => (
                <li key={`${c.category}-${c.names}`}>
                  <span className="font-semibold text-accent">Champions{c.category ? ` · ${c.category}` : ""}:</span> {c.names}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="mt-4">
        <Link href={event.href} className={link}>
          Results & photos <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

/** The most recent past-year line for today's date (a multi-day event counts on each of its days). */
function pickHistory(history: HistoryLine[], today: string): HistoryLine | null {
  const year = Number(today.slice(0, 4));
  const md = today.slice(5);
  const hits = history.filter((h) => h.year < year && (h.monthDay === md || (h.lastDay !== null && h.monthDay <= md && md <= h.lastDay)));
  return hits.sort((a, b) => b.year - a.year)[0] ?? null;
}
