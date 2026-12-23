"use client";

import Link from "@/components/ui/WarmLink";
import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { KitStat } from "@/lib/about";
import { cn } from "@/lib/utils";
import s from "./kit.module.css";

// "The kit room": each of the club's numbers is a jersey hanging on a rail, the number
// printed on its back. The server renders the real numbers; once the room scrolls into view
// the jerseys drop onto the rail, clink and swing, and each number is heat-pressed on.
// Hover, focus or a first tap turns a jersey round to show the breakdown on its front.

const CREST = "/images/branding/nsu-sc-crest-64.webp";

// Shirt outlines in a 220 × 300 box; the top 40 is the hook and hanger.
const BACK = "M78 52 Q110 62 142 52 L178 62 Q198 76 214 110 L190 136 L172 120 L174 288 Q110 297 46 288 L48 120 L30 136 L6 110 Q22 76 42 62 Z";
const FRONT = "M78 52 Q110 86 142 52 L178 62 Q198 76 214 110 L190 136 L172 120 L174 288 Q110 297 46 288 L48 120 L30 136 L6 110 Q22 76 42 62 Z";
const SWAY = [
  { sway: "5.4s", phase: "-1.2s" },
  { sway: "6.6s", phase: "-3.1s" },
  { sway: "5.9s", phase: "-0.4s" },
  { sway: "6.9s", phase: "-2.2s" },
];

/** Gradients, stripes and outlines every jersey shares (one copy in the page). */
function SharedDefs() {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="kit-body" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#0c2420" />
          <stop offset="0.22" stopColor="#13312d" />
          <stop offset="0.55" stopColor="#163a35" />
          <stop offset="0.8" stopColor="#13312d" />
          <stop offset="1" stopColor="#0b221f" />
        </linearGradient>
        <pattern id="kit-stripes" width="9" height="10" patternUnits="userSpaceOnUse">
          <rect x="4" width="1" height="10" fill="rgb(255 255 255 / 0.05)" />
        </pattern>
        <radialGradient id="kit-pit">
          <stop offset="0" stopColor="rgb(0 0 0 / 0.38)" />
          <stop offset="1" stopColor="rgb(0 0 0 / 0)" />
        </radialGradient>
        <linearGradient id="kit-vinyl" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fbf8f1" />
          <stop offset="0.55" stopColor="#f4f1ea" />
          <stop offset="1" stopColor="#ddd8cc" />
        </linearGradient>
        <linearGradient id="kit-shine" x1="0" x2="1" y1="0" y2="0.55">
          <stop offset="0.3" stopColor="rgb(255 255 255 / 0)" />
          <stop offset="0.5" stopColor="rgb(255 255 255 / 0.95)" />
          <stop offset="0.7" stopColor="rgb(255 255 255 / 0)" />
        </linearGradient>
        <clipPath id="kit-back">
          <path d={BACK} />
        </clipPath>
        <clipPath id="kit-front">
          <path d={FRONT} />
        </clipPath>
      </defs>
    </svg>
  );
}

/** Hook, hanger, body, stripes, folds and trims: the parts both sides share. */
function Shirt({ side }: { side: "back" | "front" }) {
  const d = side === "back" ? BACK : FRONT;
  return (
    <>
      {/* hook over the rail, hanger shoulders peeking out of the collar */}
      <path d="M110 46 L110 22 C110 9 125 8 126 19 C127 26 120 28 117 25" fill="none" stroke="#9aa6a3" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M92 50 L110 42 L128 50" fill="none" stroke="#7c8986" strokeWidth="3.2" strokeLinecap="round" />
      <path d={d} fill="url(#kit-body)" />
      <rect x="0" y="40" width="220" height="260" fill="url(#kit-stripes)" clipPath={`url(#kit-${side})`} />
      <g clipPath={`url(#kit-${side})`}>
        <ellipse cx="50" cy="128" rx="26" ry="20" fill="url(#kit-pit)" />
        <ellipse cx="170" cy="128" rx="26" ry="20" fill="url(#kit-pit)" />
        {/* folds at the waist */}
        <path d="M58 236 Q86 226 104 240 M120 250 Q146 238 166 246 M64 268 Q100 258 130 270" fill="none" stroke="rgb(0 0 0 / 0.22)" strokeWidth="3" strokeLinecap="round" />
        <path d="M58 239 Q86 229 104 243 M120 253 Q146 241 166 249" fill="none" stroke="rgb(255 255 255 / 0.05)" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      {/* collar and cuffs in club teal */}
      <path d={side === "back" ? "M78 52 Q110 62 142 52" : "M78 52 Q110 86 142 52"} fill="none" stroke="#3fcfca" strokeWidth="5" strokeLinecap="round" />
      <path d="M214 110 L190 136 M6 110 L30 136" stroke="#3fcfca" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function Back({ stat, shown }: { stat: KitStat; shown: number }) {
  const id = useId().replace(/:/g, "");
  const big = String(stat.value).length >= 3;
  const numberStyle = big ? { fontSize: 88 } : undefined;
  const y = big ? 222 : 232;
  return (
    <svg viewBox="0 0 220 300" aria-hidden>
      <defs>
        <path id={`arc-${id}`} d="M50 116 Q110 98 170 116" />
        <clipPath id={`num-${id}`}>
          <text className={s.number} x="110" y={y} textAnchor="middle" style={numberStyle}>
            {shown}
          </text>
        </clipPath>
      </defs>
      <Shirt side="back" />
      {/* crest patch on the right sleeve, single colour */}
      <image href={CREST} x="185" y="92" width="18" height="18" opacity="0.75" style={{ filter: "grayscale(1) brightness(2.4)" }} transform="rotate(28 194 101)" />
      <text className={s.name}>
        <textPath href={`#arc-${id}`} startOffset="50%" textAnchor="middle">
          {stat.name.toUpperCase()}
        </textPath>
      </text>
      <g className={s.numberGroup}>
        <text className={cn(s.number, s.numberOutline)} x="110" y={y} textAnchor="middle" style={numberStyle}>
          {shown}
        </text>
        <text className={cn(s.number, s.numberFill)} x="110" y={y} textAnchor="middle" style={numberStyle}>
          {shown}
        </text>
        <g clipPath={`url(#num-${id})`}>
          <rect className={s.shine} x="20" y="120" width="120" height="130" fill="url(#kit-shine)" />
        </g>
      </g>
    </svg>
  );
}

function Front({ stat }: { stat: KitStat }) {
  return (
    <>
      <svg viewBox="0 0 220 300" aria-hidden>
        <Shirt side="front" />
        {/* crest on the chest */}
        <image href={CREST} x="132" y="88" width="26" height="26" />
      </svg>
      <span aria-hidden className={s.band}>
        {/* one part per line: "1 advisor", "4 exec", … */}
        <span>
          {stat.front.split(" · ").map((part) => (
            <span key={part} className="block">
              {part}
            </span>
          ))}
        </span>
      </span>
      <span aria-hidden className={s.view}>
        View →
      </span>
    </>
  );
}

export function KitRoom({ stats }: { stats: KitStat[] }) {
  const room = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  const [entered, setEntered] = useState(false);
  const [off, setOff] = useState(false);
  const [shown, setShown] = useState(() => stats.map((x) => x.value));
  const [printing, setPrinting] = useState<number[]>([]);
  const [pressed, setPressed] = useState<number[]>([]);
  const [turned, setTurned] = useState<string | null>(null);

  // Entrance, only for a room that starts below the fold (one already on screen just shows).
  useEffect(() => {
    const el = room.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.lite === "1";
    // Idle sway pauses while the room is off screen.
    const visible = new IntersectionObserver(([e]) => setOff(!e.isIntersecting));
    visible.observe(el);
    if (reduce || el.getBoundingClientRect().top < window.innerHeight * 0.8) return () => visible.disconnect();

    setArmed(true);
    setShown(stats.map(() => 0));
    const timers: number[] = [];
    const frames: number[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setEntered(true);
        stats.forEach((stat, i) => {
          // Each number is pressed once its jersey has settled on the rail.
          timers.push(
            window.setTimeout(() => {
              setPrinting((p) => [...p, i]);
              const start = performance.now();
              const step = (now: number) => {
                const t = Math.min(1, (now - start) / 600);
                const eased = 1 - (1 - t) ** 3;
                setShown((v) => v.map((x, j) => (j === i ? Math.round(stat.value * eased) : x)));
                if (t < 1) frames.push(requestAnimationFrame(step));
                else {
                  setPressed((p) => [...p, i]);
                  setPrinting((p) => p.filter((x) => x !== i));
                }
              };
              frames.push(requestAnimationFrame(step));
            }, i * 120 + 700),
          );
        });
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      visible.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      frames.forEach((f) => cancelAnimationFrame(f));
      setShown(stats.map((x) => x.value));
    };
  }, [stats]);

  // Scrolling swings the jerseys a little (up to 3°) in the scroll direction, then they settle.
  useEffect(() => {
    const el = room.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = window.scrollY;
    let settle = 0;
    const onScroll = () => {
      if (off) return;
      const v = window.scrollY - last;
      last = window.scrollY;
      el.style.setProperty("--tilt", `${Math.max(-3, Math.min(3, v * 0.12)).toFixed(2)}deg`);
      window.clearTimeout(settle);
      settle = window.setTimeout(() => el.style.setProperty("--tilt", "0deg"), 120);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(settle);
    };
  }, [off]);

  // Touch: the first tap turns the jersey round, the second opens its page.
  const tap = (key: string) => (e: MouseEvent) => {
    if (window.matchMedia("(hover: none)").matches && turned !== key) {
      e.preventDefault();
      setTurned(key);
    }
  };

  const tags = (stat: KitStat) => (
    <>
      <span className={s.tag}>{stat.tag}</span>
      <span aria-hidden className={s.breakdown}>
        {stat.front}
      </span>
    </>
  );

  return (
    <section
      ref={room}
      id="scoreboard"
      aria-label="The club in numbers"
      className={cn(s.room, "scroll-mt-24")}
      data-armed={armed ? "" : undefined}
      data-in={entered ? "" : undefined}
      data-off={off ? "" : undefined}
    >
      <SharedDefs />
      <div className={s.inner}>
        <p className={s.label}>The kit room</p>
        <div aria-hidden className={s.rail}>
          <span className={s.bracket} />
          <span className={s.bracket} />
        </div>
        <ul className={s.row}>
          {stats.map((stat, i) => (
            <li
              key={stat.key}
              className={s.slot}
              data-turned={turned === stat.key ? "" : undefined}
              style={{ "--i": i, "--sway": SWAY[i % 4].sway, "--phase": SWAY[i % 4].phase } as CSSProperties}
            >
              <span aria-hidden className={s.cone} />
              <div className={s.drop}>
                <div className={s.swing}>
                  <div className={s.sway}>
                    <div className={s.tilt}>
                      <Link href={stat.href} onClick={tap(stat.key)} onBlur={() => setTurned(null)} className={s.hang}>
                        <span className="sr-only">{stat.label}</span>
                        <span className={cn(s.flip, printing.includes(i) && s.printing, pressed.includes(i) && s.pressed)}>
                          <span className={s.face}>
                            <Back stat={stat} shown={shown[i]} />
                          </span>
                          <span className={cn(s.face, s.front)}>
                            <Front stat={stat} />
                          </span>
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
              <div className={s.slotTag}>{tags(stat)}</div>
            </li>
          ))}
        </ul>
        <div className={s.bench}>
          <div className={s.tagRow}>
            {stats.map((stat) => (
              <div key={stat.key} className={s.tagSlot}>
                {tags(stat)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
