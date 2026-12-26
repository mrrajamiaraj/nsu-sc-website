"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { MONTHS, WEEKDAYS, daysInMonth, dhakaParts, handAngles, progress, type DhakaParts } from "@/lib/club-clock-time";
import type { ClockEvent } from "@/lib/club-clock";
import { prefersReducedMotion, useReducedMotion } from "@/lib/motion";
import { useMedia } from "@/components/contact/interaction/hooks";
import { cn } from "@/lib/utils";
import s from "./clock.module.css";

// The clock itself: dates, months and weekdays on three turning rings around analog hands,
// always on Dhaka time. Each ring turns so today's value sits under the notch at 12 o'clock:
// rotation = −(index / count) × 360°. Hands are moved by one requestAnimationFrame loop that
// writes transforms straight to the DOM (no React render per frame); React only re-renders
// once a minute, for the rings and the progress arcs. The loop sleeps while the clock is off
// screen or the tab is hidden and resyncs on return.

const INTRO_KEY = "nsusc-clock-intro";
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Overshoot on landing, then settle.
const SPIN_EASE = "cubic-bezier(0.2, 0.9, 0.25, 1.08)";
const SPINS = [
  { dir: 1, duration: 1600, delay: 0 }, // dates: clockwise
  { dir: -1, duration: 1400, delay: 150 }, // months: anti-clockwise
  { dir: 1, duration: 1200, delay: 300 }, // weekdays: clockwise
];
const INTRO_SPIN_MS = 1900;
const SWEEP_MS = 600;

type Phase = "live" | "pre" | "spin";

/** A ring's angle that only ever takes the short way to the next value (Dec → Jan turns one step, not eleven back). */
function useTurn(base: number) {
  const ref = useRef({ base, angle: base });
  if (ref.current.base !== base) {
    const delta = ((((base - ref.current.angle) % 360) + 540) % 360) - 180;
    ref.current = { base, angle: ref.current.angle + delta };
  }
  return ref.current.angle;
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

interface Tip {
  key: string;
  x: number;
  y: number;
  code: string;
  text: string;
}

export const ClockFace = memo(function ClockFace({
  renderedAt,
  events,
  logoUrl,
  onSecond,
}: {
  renderedAt: number;
  events: ClockEvent[];
  logoUrl: string | null;
  /** Called once per second with the current time (the panel's digital clock). */
  onSecond: (ms: number) => void;
}) {
  const reduce = useReducedMotion();
  // Phones: the hands tick once a second instead of gliding, so the phone isn't redrawing all the time.
  const ticks = useMedia("(max-width: 767px)") || Boolean(reduce);
  const boxRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const hourRef = useRef<HTMLDivElement>(null);
  const minuteRef = useRef<HTMLDivElement>(null);
  const secondRef = useRef<HTMLDivElement>(null);

  // Minute-resolution state: the rings and arcs. The server renders the same values from `renderedAt`.
  const [parts, setParts] = useState<DhakaParts>(() => dhakaParts(renderedAt));
  const [phase, setPhase] = useState<Phase>("live");
  const [tip, setTip] = useState<Tip | null>(null);
  const sweep = useRef<{ start: number } | null>(null);
  const handsHeld = useRef(false); // at 12:00 until the intro sweep

  const N = daysInMonth(parts.year, parts.month);
  const dateTurn = useTurn(-((parts.day - 1) / N) * 360);
  const monthTurn = useTurn(-(parts.month / 12) * 360);
  const dayTurn = useTurn(-(parts.weekday / 7) * 360);
  const prog = progress(parts);

  // ---- The loop: hands every frame (or every minute with reduced motion), the panel every second.
  const draw = useCallback(
    (now: number) => {
      const p = dhakaParts(now);
      const a = handAngles(p, now % 1000);
      let k = 1;
      if (handsHeld.current) k = 0;
      else if (sweep.current) {
        const t = Math.min(1, (performance.now() - sweep.current.start) / SWEEP_MS);
        k = easeOut(t);
        if (t >= 1) sweep.current = null;
      }
      const set = (el: HTMLDivElement | null, deg: number) => {
        if (el) el.style.transform = `translateX(-50%) rotate(${deg.toFixed(2)}deg)`;
      };
      // Reduced motion: the minute hand moves in whole minutes.
      set(hourRef.current, a.hour * k);
      set(minuteRef.current, (reduce ? p.minute * 6 : a.minute) * k);
      set(secondRef.current, (ticks ? p.second * 6 : a.second) * k);
      return p;
    },
    [reduce, ticks],
  );

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let raf = 0;
    let timer = 0;
    let visible = true;
    let lastSecond = -1;
    let lastMinute = "";

    const frame = () => {
      const now = Date.now();
      const p = draw(now);
      const sec = Math.floor(now / 1000);
      if (sec !== lastSecond) {
        lastSecond = sec;
        onSecond(now);
        const minuteKey = `${p.year}-${p.month}-${p.day}-${p.hour}-${p.minute}`;
        if (minuteKey !== lastMinute) {
          lastMinute = minuteKey;
          setParts(p);
        }
      }
    };
    const loop = () => {
      frame();
      // Every frame only while gliding, or until the intro sweep has landed.
      if (ticks && !handsHeld.current && !sweep.current) timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
      else raf = requestAnimationFrame(loop);
    };
    // Phones and reduced motion: wake once per second, on the second.
    const tick = () => {
      frame();
      timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    const start = () => {
      stop();
      if (!visible || document.hidden) return;
      if (ticks && !handsHeld.current && !sweep.current) tick();
      else loop();
    };
    function stop() {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(box);
    const onVisibility = () => start();
    document.addEventListener("visibilitychange", onVisibility);
    start();
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [draw, onSecond, ticks]);

  // ---- Intro, once per session: rings spin onto today, then the hands sweep from 12:00.
  useIsoLayoutEffect(() => {
    if (reduce || prefersReducedMotion()) return;
    let seen = true;
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {
      seen = true; // storage blocked: skip the show rather than replay it on every visit
    }
    if (seen) return;
    handsHeld.current = true;
    draw(Date.now());
    setPhase("pre");
  }, [reduce, draw]);

  useEffect(() => {
    if (phase !== "pre") return;
    const box = boxRef.current;
    if (!box) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        try {
          sessionStorage.setItem(INTRO_KEY, "1");
        } catch {
          // fine: it may play again next visit
        }
        // Two frames so the start angles paint before the transition begins.
        requestAnimationFrame(() => requestAnimationFrame(() => setPhase("spin")));
      },
      { threshold: 0.4 },
    );
    io.observe(box);
    return () => io.disconnect();
  }, [phase]);

  // Once the rings land: release the hands for their sweep from 12:00, then go live.
  useEffect(() => {
    if (phase !== "spin") return;
    const release = window.setTimeout(() => {
      handsHeld.current = false;
      sweep.current = { start: performance.now() };
    }, INTRO_SPIN_MS);
    const done = window.setTimeout(() => setPhase("live"), INTRO_SPIN_MS + SWEEP_MS);
    return () => {
      window.clearTimeout(release);
      window.clearTimeout(done);
    };
  }, [phase]);

  // ---- Hover tilt (mouse only): up to 6° toward the cursor, the dials lift apart.
  const fine = useRef(false);
  useEffect(() => {
    fine.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }, []);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const tilt = tiltRef.current;
    if (!tilt || reduce || !fine.current || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    const dy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    tilt.style.setProperty("--rx", `${(-dy * 6).toFixed(2)}deg`);
    tilt.style.setProperty("--ry", `${(dx * 6).toFixed(2)}deg`);
    tilt.classList.add(s.lifted);
  };
  const onLeave = () => {
    const tilt = tiltRef.current;
    if (!tilt) return;
    tilt.style.setProperty("--rx", "0deg");
    tilt.style.setProperty("--ry", "0deg");
    tilt.classList.remove(s.lifted);
    setTip(null);
  };

  // ---- The season on the rings: this year's events, or the latest year that has some.
  const season = useMemo(() => {
    const years = Array.from(new Set(events.map((e) => Number(e.start.slice(0, 4))))).sort((a, b) => b - a);
    const year = years.includes(parts.year) ? parts.year : years.find((y) => y < parts.year) ?? null;
    return year === null ? [] : events.filter((e) => e.start.startsWith(String(year))).sort((a, b) => a.start.localeCompare(b.start));
  }, [events, parts.year]);
  const byMonth = useMemo(() => {
    const map = new Map<number, ClockEvent[]>();
    for (const e of season) {
      const m = Number(e.start.slice(5, 7)) - 1;
      map.set(m, [...(map.get(m) ?? []), e]);
    }
    return map;
  }, [season]);
  const thisMonth = `${parts.year}-${String(parts.month + 1).padStart(2, "0")}`;
  const byDay = useMemo(() => {
    const map = new Map<number, ClockEvent[]>();
    for (const e of events) {
      if (!e.start.startsWith(thisMonth)) continue;
      const d = Number(e.start.slice(8, 10));
      map.set(d, [...(map.get(d) ?? []), e]);
    }
    return map;
  }, [events, thisMonth]);

  // ---- Tooltips: hover or focus shows; on touch the first tap shows, the second opens the page.
  const lastPointer = useRef<string>("mouse");
  const showTip = (key: string, e: ClockEvent, el: HTMLElement) => {
    const box = boxRef.current;
    if (!box) return;
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setTip({ key, code: e.code, text: `${e.name} · ${shortRange(e)}`, x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top });
  };
  const pipProps = (key: string, e: ClockEvent) => ({
    href: e.href,
    "aria-label": `${e.code} · ${e.name} · ${e.range}`,
    "data-open": tip?.key === key ? "" : undefined,
    "data-clock-pip": "",
    onPointerDown: (ev: PointerEvent) => {
      lastPointer.current = ev.pointerType;
    },
    onPointerEnter: (ev: PointerEvent<HTMLAnchorElement>) => {
      if (ev.pointerType === "mouse") showTip(key, e, ev.currentTarget);
    },
    onPointerLeave: (ev: PointerEvent) => {
      if (ev.pointerType === "mouse") setTip(null);
    },
    onFocus: (ev: { currentTarget: HTMLAnchorElement }) => showTip(key, e, ev.currentTarget),
    onBlur: () => setTip(null),
    onClick: (ev: MouseEvent<HTMLAnchorElement>) => {
      if (lastPointer.current !== "mouse" && tip?.key !== key) {
        ev.preventDefault();
        showTip(key, e, ev.currentTarget);
      }
    },
  });

  // ---- Ring transforms per phase
  const ringStyle = (i: number, turn: number): CSSProperties => {
    const spin = SPINS[i];
    if (phase === "pre") return { transform: `rotate(${turn - spin.dir * 360}deg)`, transition: "none" };
    if (phase === "spin") return { transform: `rotate(${turn}deg)`, transition: `transform ${spin.duration}ms ${SPIN_EASE} ${spin.delay}ms` };
    return { transform: `rotate(${turn}deg)`, transition: reduce ? "none" : "transform 600ms cubic-bezier(0.3, 0.8, 0.3, 1)" };
  };
  const caption = (r: string, text: string) => (
    <span aria-hidden className={s.caption} style={{ "--r": r, opacity: phase === "pre" ? 1 : 0 } as CSSProperties}>
      {text}
    </span>
  );
  const arc = (value: number) => (
    <svg aria-hidden className={s.arcs} viewBox="0 0 100 100">
      <circle className={s.track} cx="50" cy="50" r="48" vectorEffect="non-scaling-stroke" />
      <circle
        className={s.fill}
        cx="50"
        cy="50"
        r="48"
        pathLength={100}
        strokeDasharray={`${(value * 100).toFixed(2)} 100`}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );

  return (
    <div ref={boxRef} className={s.box} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={tiltRef} className={s.tilt}>
        {/* Dates 1–N: progress through the month */}
        <div className={cn(s.disc, s.r1)}>
          {arc(prog.month)}
          <div className={s.spin} style={ringStyle(0, dateTurn)}>
            {Array.from({ length: N }, (_, i) => (
              <span
                key={i}
                aria-hidden
                className={cn(s.label, s.date, i % 2 === 1 && s.even, i + 1 === parts.day && s.current)}
                style={{ "--a": `${(i / N) * 360}deg` } as CSSProperties}
              >
                {i + 1}
              </span>
            ))}
            {Array.from(byDay.entries()).flatMap(([d, list]) =>
              list.map((e, j) => (
                <Link
                  key={`d-${e.href}-${j}`}
                  className={cn(s.pip, s.datePip)}
                  style={{ "--a": `${((d - 1) / N) * 360}deg`, "--dx": `${(j - (list.length - 1) / 2) * 7}px` } as CSSProperties}
                  {...pipProps(`d-${d}-${j}`, e)}
                />
              )),
            )}
          </div>
          {caption("calc(var(--q) * 47.2)", "DATE")}
          <span aria-hidden className={s.notch} />
        </div>

        {/* Months: progress through the year; a pip under each month with club events */}
        <div className={cn(s.disc, s.r2)}>
          {arc(prog.year)}
          <div className={s.spin} style={ringStyle(1, monthTurn)}>
            {MONTHS.map((m, i) => (
              <span
                key={m}
                aria-hidden
                className={cn(s.label, s.month, i === parts.month && s.current)}
                style={{ "--a": `${(i / 12) * 360}deg` } as CSSProperties}
              >
                {m}
              </span>
            ))}
            {Array.from(byMonth.entries()).flatMap(([m, list]) =>
              list.slice(0, 3).map((e, j, shown) => (
                <Link
                  key={`m-${e.href}-${j}`}
                  className={cn(s.pip, s.monthPip)}
                  style={{ "--a": `${(m / 12) * 360}deg`, "--dx": `${(j - (shown.length - 1) / 2) * 8}px` } as CSSProperties}
                  {...pipProps(`m-${m}-${j}`, e)}
                />
              )),
            )}
          </div>
          {caption("calc(var(--q) * 38.6)", "MONTH")}
        </div>

        {/* Weekdays: progress through the week */}
        <div className={cn(s.disc, s.r3)}>
          {arc(prog.week)}
          <div className={s.spin} style={ringStyle(2, dayTurn)}>
            {WEEKDAYS.map((d, i) => (
              <span
                key={d}
                aria-hidden
                className={cn(s.label, s.weekday, i === parts.weekday && s.current)}
                style={{ "--a": `${(i / 7) * 360}deg` } as CSSProperties}
              >
                {d}
              </span>
            ))}
          </div>
          {caption("calc(var(--q) * 30.4)", "DAY")}
        </div>

        {/* Hands over a faint crest */}
        <div aria-hidden className={cn(s.disc, s.dial)}>
          <div className={s.crest}>
            {logoUrl ? <Image src={logoUrl} alt="" fill sizes="120px" className="object-contain" /> : <span>NSU SC</span>}
          </div>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={cn(s.tick, i % 3 === 0 && s.tickMajor)} style={{ "--a": `${i * 30}deg` } as CSSProperties} />
          ))}
          <Hands renderedAt={renderedAt} hourRef={hourRef} minuteRef={minuteRef} secondRef={secondRef} />
          <span className={s.cap} />
        </div>
      </div>

      {tip && (
        <div aria-hidden className={s.tip} style={{ left: tip.x, top: tip.y }}>
          <b>{tip.code}</b> · {tip.text}
        </div>
      )}
    </div>
  );
});

// First paint (server and hydration): the hands at the rendered time; the loop takes over from there.
function Hands({
  renderedAt,
  hourRef,
  minuteRef,
  secondRef,
}: {
  renderedAt: number;
  hourRef: React.RefObject<HTMLDivElement | null>;
  minuteRef: React.RefObject<HTMLDivElement | null>;
  secondRef: React.RefObject<HTMLDivElement | null>;
}) {
  // Computed once: React never touches these transforms again, the loop owns them.
  const [first] = useState(() => handAngles(dhakaParts(renderedAt)));
  const t = (deg: number) => ({ transform: `translateX(-50%) rotate(${deg.toFixed(2)}deg)` });
  return (
    <>
      <div ref={hourRef} className={cn(s.hand, s.hour)} style={t(first.hour)} />
      <div ref={minuteRef} className={cn(s.hand, s.minute)} style={t(first.minute)} />
      <div ref={secondRef} className={cn(s.hand, s.second)} style={t(first.second)} />
    </>
  );
}

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "6–7 Oct", "28 Sep – 2 Oct", "6 Oct": the tooltip's short date. */
function shortRange(e: ClockEvent) {
  const d = (iso: string) => Number(iso.slice(8, 10));
  const m = (iso: string) => MON[Number(iso.slice(5, 7)) - 1];
  if (!e.end) return `${d(e.start)} ${m(e.start)}`;
  if (e.start.slice(0, 7) === e.end.slice(0, 7)) return `${d(e.start)}–${d(e.end)} ${m(e.end)}`;
  return `${d(e.start)} ${m(e.start)} – ${d(e.end)} ${m(e.end)}`;
}
