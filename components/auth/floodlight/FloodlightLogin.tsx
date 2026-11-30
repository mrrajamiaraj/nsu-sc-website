"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Check, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import type { LoginState } from "@/app/admin/login/actions";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Turnstile } from "@/components/auth/Turnstile";
import s from "./floodlight.module.css";

// The admin login as a night stadium: pull the cord, the floodlight warms up, and the card
// fades in inside its beam. The form is always in the page (screen readers and keyboards
// reach it straight away; tabbing into it switches the lights on), the lights come on by
// themselves after 4 seconds, and reduced-motion visitors start with them on.

type Action = (prev: LoginState | undefined, formData: FormData) => Promise<LoginState>;
type FieldErrors = NonNullable<LoginState["fieldErrors"]>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AUTO_ON_MS = 4000;
const MAX_PULL = 40;
const PULL_TO_SWITCH = 14;

// The order the 12 lamp cells strike up in (a real bank never lights in reading order).
const CELL_ORDER = [5, 0, 10, 3, 8, 1, 11, 6, 2, 9, 4, 7];

// Motes: fixed pseudo-random values, so the server and the browser draw the same ones.
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const MOTES = (() => {
  const r = seeded(1995);
  return Array.from({ length: 26 }, (_, i) => ({
    x: `${(24 + r() * 72).toFixed(1)}%`,
    y: `${(22 + r() * 72).toFixed(1)}%`,
    s: `${(1 + r() * 2).toFixed(1)}px`,
    d: `${(7 + r() * 8).toFixed(1)}s`,
    dx: `${(r() * 50 - 25).toFixed(0)}px`,
    delay: `${(-r() * 12).toFixed(1)}s`,
    teal: i % 6 === 0,
  }));
})();

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3fcfca] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f2724]";
const field =
  "block h-12 w-full rounded-[10px] border bg-[#0b1a18] pl-11 pr-4 text-[16px] text-[#f4f1ea] placeholder:text-[#f4f1ea]/40 transition-[border-color,box-shadow] focus:border-[#3fcfca] focus:outline-none focus:shadow-[0_0_0_3px_rgba(63,207,202,0.18),0_0_18px_rgba(63,207,202,0.18)] autofill:shadow-[inset_0_0_0_1000px_#0b1a18] autofill:[-webkit-text-fill-color:#f4f1ea] autofill:[caret-color:#f4f1ea]";

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

function SubmitButton({ cooldown }: { cooldown: number }) {
  const { pending } = useFormStatus();
  const blocked = pending || cooldown > 0;
  return (
    <button
      type="submit"
      disabled={blocked}
      aria-disabled={blocked}
      className={cn(
        "flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[#3fcfca] px-5 text-[16px] font-semibold text-[#002e2c] transition hover:-translate-y-px hover:bg-[#6fe0dc] active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none",
        focusRing,
      )}
    >
      {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
      {pending ? "Signing in…" : cooldown > 0 ? `Try again in ${clock(cooldown)}` : "Sign in"}
    </button>
  );
}

export function FloodlightLogin({ action, logoUrl, next, notice }: { action: Action; logoUrl: string | null; next: string | null; notice?: string }) {
  const reduce = useReducedMotion();
  const [state, formAction] = useFormState(action, {});
  const [lights, setLights] = useState<"off" | "on">("off");
  const [ready, setReady] = useState(false);
  const [pulled, setPulled] = useState(false); // the hint goes after the first pull
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [spring, setSpring] = useState(false);
  const [flick, setFlick] = useState(false);
  const [shake, setShake] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [local, setLocal] = useState<FieldErrors>({});
  const [cooldown, setCooldown] = useState(0);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const interacted = useRef(false);
  const drag = useRef<{ y: number; moved: boolean } | null>(null);
  const pullRef = useRef(0);
  const justDragged = useRef(false);
  pullRef.current = pull;

  const lightsOn = () => {
    interacted.current = true;
    setLights("on");
  };

  // Reduced motion: lit before the first paint after hydration (CSS already showed it lit).
  useLayoutEffect(() => {
    if (reduce) setLights("on");
    setReady(true);
  }, [reduce]);

  // Nobody pulls in 4 seconds: the lights come on anyway.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!interacted.current) setLights("on");
    }, AUTO_ON_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Motes stop while the tab is hidden.
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // ---- Server answers
  useEffect(() => {
    setLocal({});
    if (state.ok) {
      setLights("on");
      const { next: to } = state.ok;
      // A full load, so the admin pages see the new session cookies.
      const timer = window.setTimeout(() => window.location.assign(to), reduce ? 400 : 1100);
      return () => window.clearTimeout(timer);
    }
    if (state.kind === "wrong" || state.kind === "denied") {
      setLights("on");
      setShake(false);
      requestAnimationFrame(() => setShake(true));
      setFlick(true);
      const timer = window.setTimeout(() => setFlick(false), 340);
      passwordRef.current?.select();
      return () => window.clearTimeout(timer);
    }
    if (state.retryAfter) {
      setCooldown(state.retryAfter);
      const timer = window.setInterval(() => setCooldown((sec) => (sec <= 1 ? (window.clearInterval(timer), 0) : sec - 1)), 1000);
      return () => window.clearInterval(timer);
    }
  }, [state, reduce]);

  // ---- The cord: drag the bead down (it stretches up to 40px with resistance), or click/tap/Enter.
  const toggle = () => {
    interacted.current = true;
    setPulled(true);
    setLights((l) => (l === "on" ? "off" : "on"));
  };
  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    interacted.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, moved: false };
    setDragging(true);
    setSpring(false);
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current) return;
    const dy = e.clientY - drag.current.y;
    if (Math.abs(dy) > 4) drag.current.moved = true;
    setPull(MAX_PULL * (1 - Math.exp(-Math.max(0, dy) / 45)));
  };
  const release = (cancelled: boolean) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    setSpring(true);
    if (d?.moved) {
      justDragged.current = true;
      if (!cancelled && pullRef.current >= PULL_TO_SWITCH) toggle();
    }
    setPull(0);
  };
  const onClick = () => {
    if (justDragged.current) {
      justDragged.current = false;
      return;
    }
    // A click, tap or Enter/Space: a short tug.
    setSpring(false);
    setPull(reduce ? 0 : 22);
    window.setTimeout(() => {
      setSpring(true);
      setPull(0);
      toggle();
    }, reduce ? 0 : 140);
  };

  // ---- Form checks in the browser first
  const shown = (key: keyof FieldErrors) => (key in local ? local[key] : state.fieldErrors?.[key]);
  const validate = (event: FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const found: FieldErrors = {};
    if (!email) found.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(email)) found.email = "Enter a valid email address.";
    if (!password) found.password = "Enter your password.";
    if (found.email || found.password) {
      event.preventDefault();
      setLocal(found);
      (found.email ? emailRef : passwordRef).current?.focus();
    }
  };
  const clear = (key: keyof FieldErrors) => shown(key) && setLocal((e) => ({ ...e, [key]: undefined }));

  const cooling = cooldown > 0;
  const message =
    state.kind === "wait" ? (cooling ? `Too many attempts. Try again in ${clock(cooldown)}.` : "You can try again now.") : state.error;

  return (
    <main
      data-theme="dark"
      data-lights={lights}
      data-ready={ready ? "" : undefined}
      data-flick={flick ? "" : undefined}
      data-success={state.ok ? "" : undefined}
      className={cn(s.scene, paused && s.paused)}
    >
      {/* Without scripts the cord does nothing: show the lit scene. */}
      <noscript>
        <style>{`.${s.card}{opacity:1!important;transform:none!important;pointer-events:auto!important}.${s.beam}{opacity:1!important}`}</style>
      </noscript>

      <a
        href="#email"
        onClick={(e) => {
          e.preventDefault();
          lightsOn();
          emailRef.current?.focus();
        }}
        className="sr-only z-20 rounded-md bg-[#3fcfca] px-4 py-2 text-sm font-semibold text-[#002e2c] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip animation
      </a>

      {/* ---- Scenery (decoration only) */}
      <div aria-hidden className={s.stage}>
        <div className={s.sky} />
        <svg className={s.grain}>
          <filter id="fl-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#fl-grain)" />
        </svg>
        <div className={s.floorGlow} />
        <svg className={s.stadium} viewBox="0 0 1000 200" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.5">
          {/* Stands, left and right, with roofs */}
          <path vectorEffect="non-scaling-stroke" d="M0 70 L90 58 L210 58 L300 96 L300 150 M0 104 L120 96 L240 96 M0 130 L150 124 L280 124" />
          <path vectorEffect="non-scaling-stroke" d="M1000 70 L910 58 L790 58 L700 96 L700 150 M1000 104 L880 96 L760 96 M1000 130 L850 124 L720 124" />
          <path vectorEffect="non-scaling-stroke" d="M300 96 L700 96 M330 120 L670 120" />
          {/* Pitch: touchline, halfway line, centre circle */}
          <path vectorEffect="non-scaling-stroke" d="M40 168 L960 168 M500 168 L500 200" />
          <ellipse vectorEffect="non-scaling-stroke" cx="500" cy="186" rx="70" ry="12" />
        </svg>

        <div className={s.glow}>
          <div className={s.beamEdge} />
          <div className={s.beam} />
        </div>
        <div className={s.particles}>
          {MOTES.map((m, i) => (
            <span
              key={i}
              className={cn(s.mote, m.teal && s.moteTeal)}
              style={{ "--x": m.x, "--y": m.y, "--s": m.s, "--d": m.d, "--dx": m.dx, "--delay": m.delay } as CSSProperties}
            />
          ))}
        </div>

        <span className={s.pole} />
        <svg className={s.head} viewBox="0 0 132 96">
          {/* yoke behind the head */}
          <path d="M20 88 L20 96 M112 88 L112 96" stroke="#2a3533" strokeWidth="4" />
          <rect className={s.frame} x="4" y="6" width="124" height="84" rx="7" />
          {Array.from({ length: 12 }, (_, n) => {
            const col = n % 4;
            const row = Math.floor(n / 4);
            const x = 11 + col * 28.5;
            const y = 13 + row * 24.5;
            const style = { "--i": CELL_ORDER.indexOf(n) } as CSSProperties;
            return (
              <g key={n} style={style}>
                <rect className={s.cell} style={style} x={x} y={y} width="25" height="21" rx="3" />
                <rect className={s.cellGlow} style={style} x={x - 2} y={y - 2} width="29" height="25" rx="5" />
              </g>
            );
          })}
        </svg>
      </div>

      {/* ---- The pull cord */}
      <div className={cn(s.cord, spring && s.spring)} data-dragging={dragging ? "" : undefined} style={{ "--pull": `${pull.toFixed(1)}px` } as CSSProperties}>
        <span aria-hidden className={s.string} />
        <button
          type="button"
          className={s.bead}
          aria-label={lights === "on" ? "Switch off the lights" : "Switch on the lights"}
          aria-pressed={lights === "on"}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => release(false)}
          onPointerCancel={() => release(true)}
          onClick={onClick}
        />
        <span aria-hidden className={s.hint} style={{ opacity: pulled || lights === "on" ? 0 : 1 }}>
          Pull to switch on the lights
        </span>
      </div>

      {/* ---- The card, in the light */}
      <div className={s.cardSlot}>
        <section
          aria-labelledby="login-title"
          className={cn(s.card, shake && s.shake, "p-6 sm:p-8")}
          onFocus={() => lights === "off" && lightsOn()}
          onAnimationEnd={() => setShake(false)}
        >
          <Link href="/" aria-label="NSU Games & Sports Club home" className={cn("relative block h-10 w-10 rounded-full", focusRing)}>
            {logoUrl ? (
              <Image src={logoUrl} alt="" fill sizes="40px" className="object-contain" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3fcfca] text-[11px] font-bold text-[#002e2c]">NSU</span>
            )}
          </Link>
          <h1 id="login-title" className="mt-5 text-[36px] uppercase leading-none tracking-[0.01em] text-[#f4f1ea] [font-family:var(--font-anton),Impact,sans-serif]">
            Welcome back
          </h1>
          <p className="mt-2 text-[14px] text-[#f4f1ea]/70">Admin access for the NSU SC panel.</p>

          {state.ok ? (
            <div role="status" className="mt-8 flex items-center gap-3 rounded-[10px] border border-[#3fcfca]/30 bg-[#3fcfca]/10 px-4 py-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3fcfca] text-[#002e2c]">
                <Check aria-hidden className="h-5 w-5" strokeWidth={3} />
              </span>
              <p className="text-[16px] font-semibold text-[#f4f1ea]">
                {state.ok.firstName ? `Welcome, ${state.ok.firstName}` : "Welcome back"}
                <span className="block text-[13px] font-normal text-[#f4f1ea]/65">Opening the dashboard…</span>
              </p>
            </div>
          ) : (
            <>
              {notice && <p className="mt-6 rounded-[10px] border border-[#3fcfca]/25 bg-[#3fcfca]/[0.07] px-4 py-3 text-[14px] text-[#f4f1ea]/85">{notice}</p>}

              <form action={formAction} onSubmit={validate} noValidate className="mt-6 space-y-4">
                {next && <input type="hidden" name="next" value={next} />}

                <div>
                  <label htmlFor="email" className="mb-1.5 block text-[13px] font-semibold text-[#f4f1ea]/80">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#f4f1ea]/45" />
                    <input
                      ref={emailRef}
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      aria-invalid={Boolean(shown("email"))}
                      aria-describedby={shown("email") ? "email-error" : undefined}
                      onInput={() => clear("email")}
                      className={cn(field, shown("email") ? "border-[#ff9b8f]/70" : "border-white/10")}
                    />
                  </div>
                  {shown("email") && (
                    <p id="email-error" className="mt-1.5 text-[13px] text-[#ffb3a9]">
                      {shown("email")}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="password" className="mb-1.5 block text-[13px] font-semibold text-[#f4f1ea]/80">
                    Password
                  </label>
                  <div className="relative">
                    <Lock aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#f4f1ea]/45" />
                    <input
                      ref={passwordRef}
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      aria-invalid={Boolean(shown("password") || state.kind === "wrong")}
                      aria-describedby={shown("password") ? "password-error" : undefined}
                      onInput={() => clear("password")}
                      className={cn(field, "pr-12", shown("password") ? "border-[#ff9b8f]/70" : "border-white/10")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className={cn("absolute inset-y-0 right-1 my-auto flex h-10 w-10 items-center justify-center rounded-lg text-[#f4f1ea]/60 hover:text-[#f4f1ea]", focusRing)}
                    >
                      {showPassword ? <EyeOff aria-hidden className="h-[18px] w-[18px]" /> : <Eye aria-hidden className="h-[18px] w-[18px]" />}
                    </button>
                  </div>
                  {shown("password") && (
                    <p id="password-error" className="mt-1.5 text-[13px] text-[#ffb3a9]">
                      {shown("password")}
                    </p>
                  )}
                  <div className="mt-2 flex justify-end">
                    <Link href="/admin/forgot-password" className={cn("tap-target rounded text-[13px] text-[#3fcfca] underline-offset-4 hover:underline", focusRing)}>
                      Forgot password?
                    </Link>
                  </div>
                </div>

                <Turnstile resetKey={state} />

                {message && (
                  <p role="alert" className="rounded-[10px] border border-[#ff9b8f]/30 bg-[#ff9b8f]/[0.08] px-4 py-3 text-[14px] text-[#ffc2ba]">
                    {message}
                  </p>
                )}

                <SubmitButton cooldown={cooldown} />
              </form>
            </>
          )}

          <div className="mt-6 border-t border-white/10 pt-4 text-[14px]">
            <Link href="/" className={cn("tap-target rounded text-[#f4f1ea]/65 hover:text-[#f4f1ea]", focusRing)}>
              ← Back to website
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
