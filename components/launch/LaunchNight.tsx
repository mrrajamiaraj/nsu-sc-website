"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { CalendarPlus, Volume2, VolumeX } from "lucide-react";
import { SportIcon } from "@/components/home/SportIcon";
import { FlapClock } from "@/components/launch/FlapClock";
import { Stadium, type Glow } from "@/components/launch/Stadium";
import type { StadiumSound } from "@/components/launch/sound";
import { useCalm, useLaunch, useSeconds } from "@/components/launch/use-launch";
import { LAUNCHED_COOKIE } from "@/lib/launch/preview";
import { banksLit, launchAt, partsUntil, type LaunchMode, type LaunchState } from "@/lib/launch/state";
import { LAUNCH_IN_KEY, LAUNCH_WATCH_KEY } from "@/lib/launch/handoff";
import { cn } from "@/lib/utils";
import s from "./launch.module.css";

// Moving extras only: nothing on this canvas is needed to read the page.
const Particles = dynamic(() => import("@/components/launch/Particles").then((m) => m.Particles), { ssr: false });

/** What this screen is showing. The first four follow the launch; the rest are moments. */
type Phase = LaunchMode | "abort" | "finale" | "leaving";

const FINALE_MS = 2600;
const LEAVE_MS = 750;
const ABORT_MS = 2600;
const SPORTS = ["Football", "Cricket", "Basketball", "Volleyball", "Badminton", "Table tennis", "Handball", "Chess"];
const HOUR = 3600;

/** The ten banks, as the countdown runs out: faint in the last day, one by one in the last hour. */
function ambient(left: number): Glow[] {
  return Array.from({ length: 10 }, (_, i) => {
    if (left <= 600) return "warm";
    if (left <= HOUR) return i < Math.ceil((HOUR - left) / 300) ? "warm" : "faint";
    return left <= 24 * HOUR ? "faint" : "off";
  });
}

export interface LaunchNightProps {
  initial: LaunchState;
  serverNow: number;
  logoUrl: string | null;
  /** The AGM projector: bigger, no small links, sound on. */
  stage?: boolean;
  /** Also plays rehearsals sent from Launch Control, and stays here when the site is live. */
  rehearsal?: boolean;
  /** Inside Launch Control: silent, uncounted, never leaves the page. */
  monitor?: boolean;
}

export function LaunchNight({ initial, serverNow, logoUrl, stage = false, rehearsal = false, monitor = false }: LaunchNightProps) {
  const reduce = useCalm();
  const kind = monitor ? null : rehearsal ? "rehearsal" : stage ? "stage" : "public";
  const link = useLaunch({ initial, serverNow, kind });
  const { state, now, linked } = link;

  // A rehearsal screen opened while the site is live still shows the countdown.
  const [sawLaunch, setSawLaunch] = useState(false);
  const pretend = rehearsal && link.mode === "live" && !sawLaunch;
  const target = Date.parse(state.target_at);
  const real: LaunchMode = pretend ? (target > serverNow ? "hold" : "standby") : link.mode;

  // ---- A rehearsal: the same sequence on this screen only, then back to the countdown.
  const [mock, setMock] = useState<{ at: number; seconds: number } | null>(null);
  const rehearse = useCallback((at: number, seconds: number) => setMock({ at, seconds }), []);
  const played = useRef<string | null>(initial.rehearsal_at);
  useEffect(() => {
    if (!rehearsal || !state.rehearsal_at || played.current === state.rehearsal_at) return;
    played.current = state.rehearsal_at;
    const start = Date.parse(state.rehearsal_at);
    if (now() - start < state.countdown_seconds * 1000) rehearse(start + state.countdown_seconds * 1000, state.countdown_seconds);
  }, [rehearsal, state.rehearsal_at, state.countdown_seconds, now, rehearse]);
  useEffect(() => {
    if (!monitor) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data === "nsusc-launch:rehearse") rehearse(now() + state.countdown_seconds * 1000 + 200, state.countdown_seconds);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [monitor, now, rehearse, state.countdown_seconds]);
  // The real thing always wins over a rehearsal.
  useEffect(() => {
    if (real === "launching") setMock(null);
  }, [real]);

  const mode: LaunchMode = mock ? "launching" : real;
  const zero = mock ? mock.at : launchAt(state);
  const total = mock ? mock.seconds : state.countdown_seconds;

  // ---- Moments: the finale, the goodbye, an abort.
  const [moment, setMoment] = useState<"abort" | "finale" | "leaving" | null>(null);
  const before = useRef<LaunchMode>(mode);
  const timers = useRef<number[]>([]);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  /** Into the live site. The gate is told this screen saw the launch, so it can't send us back. */
  const enterSite = useCallback((home: boolean) => {
    const tries = Number(sessionStorage.getItem("nsusc-launch-tries") ?? 0);
    sessionStorage.setItem("nsusc-launch-tries", String(tries + 1));
    sessionStorage.setItem(LAUNCH_IN_KEY, "1");
    sessionStorage.setItem(LAUNCH_WATCH_KEY, String(Date.now()));
    document.cookie = `${LAUNCHED_COOKIE}=1; path=/; max-age=120; samesite=lax`;
    const { pathname, search } = window.location;
    const to = home || pathname === "/launch" ? "/" : pathname + search;
    // Sent back here anyway (a copy of the flag somewhere is behind): try again, less often.
    window.setTimeout(() => window.location.replace(to), tries === 0 ? 0 : Math.min(1500 * tries, 10_000));
  }, []);

  const finale = useCallback(
    (isReal: boolean) => {
      if (isReal) setSawLaunch(true);
      setMoment("finale");
      if (monitor && isReal) return; // the panel keeps showing "We're live"
      later(() => {
        if (isReal) {
          setMoment("leaving");
          later(() => enterSite(true), LEAVE_MS);
        } else {
          setMock(null);
          setMoment(null);
        }
      }, isReal ? FINALE_MS : FINALE_MS + 1400);
    },
    [enterSite, later, monitor],
  );

  // Rehearsals end by the clock, like the real one.
  useEffect(() => {
    if (!mock) return;
    const timer = window.setTimeout(() => finale(false), Math.max(0, mock.at - now()));
    return () => window.clearTimeout(timer);
  }, [mock, now, finale]);

  useEffect(() => {
    const was = before.current;
    before.current = real;
    if (was === real) return;
    if (real === "live") {
      if (was === "launching") finale(true);
      else if (!monitor) enterSite(false); // came back to a tab that slept through it
    } else if (was === "launching") {
      setMoment("abort");
      later(() => setMoment((m) => (m === "abort" ? null : m)), ABORT_MS);
    } else if (was === "live") setMoment(null);
  }, [real, finale, enterSite, later, monitor]);

  // Opened after the launch: straight to the site.
  const openedLive = useRef(real === "live");
  useEffect(() => {
    if (openedLive.current) {
      if (!monitor) enterSite(false);
    } else sessionStorage.removeItem("nsusc-launch-tries");
  }, [enterSite, monitor]);

  const phase: Phase = moment ?? mode;

  // ---- The numbers
  const left = useSeconds(target, now, serverNow);
  const count = useSeconds(phase === "launching" ? zero : null, now, serverNow);
  const n = Math.min(total, Math.max(1, count));
  // Frozen at the number where an abort caught it.
  const frozen = useRef(n);
  if (phase === "launching") frozen.current = n;

  const ended = phase === "finale" || phase === "leaving" || phase === "live";
  const glow = useMemo<Glow[]>(() => {
    if (phase === "launching") return Array.from({ length: 10 }, (_, i) => (i < banksLit(n, total) ? "on" : "faint"));
    if (ended) return Array.from({ length: 10 }, () => "on");
    if (phase === "abort") return Array.from({ length: 10 }, () => "faint");
    if (phase === "standby") return Array.from({ length: 10 }, () => "standby");
    return ambient(left);
    // Only the steps matter in the last hour, not every second.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, n, total, ended, left > 24 * HOUR, left > HOUR ? 0 : left <= 600 ? -1 : Math.ceil(left / 300)]);
  const beams = phase === "standby" || phase === "launching" || ended || (phase === "hold" && left <= 600);
  const light = ended ? 1 : phase === "launching" ? banksLit(n, total) / 10 : phase === "standby" ? 0.6 : phase === "hold" && left <= HOUR ? 0.25 : 0.06;
  const flashes = ended ? 60 : phase === "launching" ? 8 + 22 * light : phase === "standby" ? 5 : left <= HOUR ? 3 : 0.7;

  // ---- Sound (browsers only allow it after a click)
  const sound = useRef<StadiumSound | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [askSound, setAskSound] = useState(stage && !monitor && initial.stage_sound);
  const turnSound = useCallback(async (on: boolean) => {
    if (!on) {
      sound.current?.stop();
      setSoundOn(false);
      return;
    }
    if (!sound.current) {
      const { StadiumSound } = await import("@/components/launch/sound");
      sound.current = new StadiumSound();
    }
    setSoundOn(await sound.current.start());
  }, []);
  useEffect(() => () => sound.current?.close(), []);

  useEffect(() => {
    const a = sound.current;
    if (phase === "launching") {
      if (n === total) a?.crowdLevel(0.008);
      a?.drum(n <= 3 || n === total);
      a?.clunk();
      // Browsers refuse (and log it) until the page has been touched.
      if (!reduce && !monitor && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(15);
    } else if (phase === "finale") {
      a?.roar();
      a?.crowdLevel(0.12, 0.4);
    } else if (phase === "abort") a?.powerDown();
    else if (phase === "standby") a?.crowdLevel(0.05, 2);
    else if (phase === "hold") a?.crowdLevel(0.02, 2);
  }, [phase, n, total, reduce, monitor]);
  useEffect(() => {
    if (phase === "hold") sound.current?.flap(left % 60 === 59);
  }, [left, phase]);

  // ---- Stage screen: F for fullscreen, and the pointer hides when it rests
  const [rest, setRest] = useState(false);
  useEffect(() => {
    if (!stage || monitor) return;
    let timer = window.setTimeout(() => setRest(true), 3000);
    const wake = () => {
      setRest(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setRest(true), 3000);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "f" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.fullscreenElement) void document.exitFullscreen();
      else void document.documentElement.requestFullscreen?.().catch(() => undefined);
    };
    window.addEventListener("pointermove", wake);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("keydown", onKey);
    };
  }, [stage, monitor]);

  // ---- Parallax: the mouse, or tilting the phone (12px at most)
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduce || monitor) return;
    let frame = 0;
    const move = (x: number, y: number) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        root.current?.style.setProperty("--px", x.toFixed(3));
        root.current?.style.setProperty("--py", y.toFixed(3));
      });
    };
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    const onMouse = (e: PointerEvent) => e.pointerType === "mouse" && move((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    const onTilt = (e: DeviceOrientationEvent) => e.gamma !== null && e.beta !== null && move(clamp(e.gamma / 30), clamp((e.beta - 45) / 30));
    window.addEventListener("pointermove", onMouse);
    window.addEventListener("deviceorientation", onTilt);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMouse);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, [reduce, monitor]);

  // ---- The track: how much of the wait is behind us
  const began = state.hold_started_at ? Date.parse(state.hold_started_at) : target - 3 * 24 * HOUR * 1000;
  const progress = Math.min(1, Math.max(0, 1 - (left * 1000) / Math.max(1, target - began)));

  const parts = partsUntil(left * 1000, 0);
  const said = phase === "launching" ? `Launching in ${total} seconds` : phase === "abort" ? "Hold on. The launch was stopped." : ended ? "We're live." : phase === "standby" ? "Stand by. Going live from the AGM stage." : "";
  const counting = phase === "launching" || phase === "abort";
  const shown = phase === "abort" ? frozen.current : n;

  return (
    <main
      ref={root}
      data-theme="dark"
      data-phase={phase}
      data-stage={stage ? "" : undefined}
      data-rest={rest && !askSound ? "" : undefined}
      data-sweep={phase === "hold" && left <= 600 ? "" : undefined}
      className={s.launch}
      style={{ "--light": light, "--count": `${total}s` } as CSSProperties}
    >
      <h1 className="sr-only">
        {state.headline} {state.subline}. The new club website, nsusc.org: {state.event_line}
      </h1>
      <p role="status" className="sr-only">
        {said}
      </p>

      <div className={s.shake} data-shake={phase === "launching" && shown <= 3 ? shown : undefined}>
        <div
          className={s.camera}
          data-push={phase === "launching" ? "" : undefined}
          // Someone who joins at 4 sees the camera where everyone else's is.
          style={phase === "launching" ? ({ "--into": `${-(total - n)}s` } as CSSProperties) : undefined}
        >
          <Stadium glow={glow} beams={beams}>
            {!reduce && <Particles flashes={flashes} light={light} confetti={phase === "finale" ? 1 : 0} />}
          </Stadium>
        </div>
      </div>

      <header className={cn(s.top, s.dims)}>
        <p className={s.brand}>
          <span className={s.crest}>
            <Image src={logoUrl ?? "/images/branding/nsu-sc-crest-160.webp"} alt="" fill sizes="48px" className="object-contain" priority />
          </span>
          nsusc.org
        </p>
        <p className={s.when}>AGM 2026 · Sat 19 Dec</p>
      </header>

      {phase === "standby" && (
        <span aria-hidden className={s.pulses}>
          <i />
          <i />
          <i />
        </span>
      )}

      <div className={s.centre}>
        <div className={cn(s.poster, s.dims)} aria-hidden>
          <p className={s.eyebrow}>The new club website</p>
          <p className={s.title}>
            {phase === "standby" ? "Stand by" : state.headline}
            <span>{phase === "standby" ? "Going live" : state.subline}</span>
          </p>
        </div>

        <div className={s.clockSlot} data-away={counting || ended ? "" : undefined}>
          <FlapClock parts={parts} still={reduce} />
        </div>
        <p className={cn(s.line, s.dims)}>
          {/* Breaks between the facts, never inside "8:00 PM". */}
          {(phase === "standby" ? "From the AGM stage, any moment now" : state.event_line).split(" · ").map((bit, i) => (
            <span key={bit}>
              {i > 0 && " · "}
              <span className="whitespace-nowrap">{bit}</span>
            </span>
          ))}
        </p>
      </div>

      {counting && (
        <div className={s.countdown} data-frozen={phase === "abort" ? "" : undefined} aria-hidden>
          {phase === "launching" && (
            <span key={`r${shown}`} className={s.rings}>
              <i />
              <i />
            </span>
          )}
          <span key={shown} className={s.number}>
            {shown}
            <b>{shown}</b>
          </span>
          {phase === "abort" && <span className={s.hold}>Hold on…</span>}
        </div>
      )}

      {ended && (
        <div className={s.finale} data-instant={openedLive.current ? "" : undefined} aria-hidden>
          <span className={s.flash} />
          <span className={s.stamp}>
            <Image src="/images/branding/nsu-sc-crest-640.webp" alt="" width={320} height={320} priority />
          </span>
          <p className={s.liveWords}>
            We&rsquo;re <span>live.</span>
          </p>
        </div>
      )}
      {phase === "leaving" && <span aria-hidden className={s.cover} />}

      <footer className={cn(s.bottom, s.dims)}>
        <div className={s.track} aria-hidden>
          <span className={s.trackLabel}>Countdown started</span>
          <span className={s.lane}>
            <span className={s.run} style={{ transform: `scaleX(${progress})` }} />
            <span className={s.runner} style={{ transform: `translateX(${progress * 100}%)` }}>
              <i />
            </span>
          </span>
          <span className={s.trackLabel}>Kick-off</span>
        </div>
        <ul className={s.sports} aria-hidden>
          {SPORTS.map((sport, i) => (
            <li key={sport} style={{ "--i": i } as CSSProperties}>
              <SportIcon sport={sport} />
            </li>
          ))}
        </ul>
        {!monitor && (
          <div className={s.tools}>
            {stage ? (
              <span className={s.linked} data-on={linked ? "" : undefined}>
                <i aria-hidden />
                {linked ? "Linked" : "Reconnecting"}
                {rehearsal && " · Rehearsal"}
              </span>
            ) : (
              <a href="/api/launch/calendar" className={s.tool}>
                <CalendarPlus aria-hidden /> Add to calendar
              </a>
            )}
            <button type="button" className={s.tool} aria-pressed={soundOn} onClick={() => void turnSound(!soundOn)}>
              {soundOn ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />} Sound {soundOn ? "on" : "off"}
            </button>
          </div>
        )}
      </footer>

      {askSound && (
        <button
          type="button"
          className={s.enable}
          onClick={() => {
            setAskSound(false);
            void turnSound(true);
          }}
        >
          <Volume2 aria-hidden />
          <span>Click to enable sound</span>
          <small>Then press F for fullscreen</small>
        </button>
      )}
    </main>
  );
}
