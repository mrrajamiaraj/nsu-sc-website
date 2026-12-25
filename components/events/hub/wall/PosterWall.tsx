"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SportIcon } from "@/components/home/SportIcon";
import { STATUS_TEXT, eventHref } from "@/components/events/hub/shared";
import { dateRange, sportIcon, sportLabel, type HubEvent, type TypeKey } from "@/lib/events-hub";
import { cn } from "@/lib/utils";
import s from "./wall.module.css";

// "The poster wall": one stretch of stadium concrete per year, its tournaments pasted up as
// street posters. Each poster's tilt, tape and torn edge are seeded by the event id, so they
// never change between visits or between the server and the browser.

// ---- Seeded randomness

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rand(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Look {
  rot: number; // −2.5° to 2.5°
  torn: string; // clip-path for the ragged bottom edge
  tapes: { side: "left" | "right"; tr: number }[];
}
function look(id: string): Look {
  const r = rand(hash(id));
  const rot = Number((r() * 5 - 2.5).toFixed(2));
  const points: string[] = ["0 0", "100% 0"];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const x = 100 - (i / steps) * 100;
    const y = 100 - r() * 3.6 - (i % 2) * 0.6;
    points.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }
  const both = r() > 0.35;
  const tapes: Look["tapes"] = both
    ? [
        { side: "left", tr: -8 - r() * 10 },
        { side: "right", tr: 6 + r() * 10 },
      ]
    : [{ side: r() > 0.5 ? "left" : "right", tr: (r() - 0.5) * 24 }];
  return { rot, torn: `polygon(${points.join(", ")})`, tapes };
}

// ---- Text

const SHORT_TYPE: Record<TypeKey, string> = {
  intra: "Intra-NSU",
  "inter-batch": "Inter-batch",
  "inter-university": "Inter-uni",
  festival: "Festival",
};

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="bg-transparent text-[#3fcfca]">
            {p}
          </mark>
        ) : (
          p
        ),
      )}
    </>
  );
}

// Events whose banner is a designed poster rather than a match photo (checked by eye on
// 2026-11-30; the data doesn't say, and both are landscape). Add an id here when a new
// season's banner is a poster.
const PRINTED = new Set([
  "a7dfeee3-fdb6-4c20-a2f1-1530aa61fe1d", // NSU Chess & Carrom 2026
  "882397d2-9114-46da-8c66-69669e3f79d3", // NSU Basketball League (NBL) 2026
  "1962facf-ba27-44db-a05f-e9b311c7659f", // NCL 2022
  "064d3141-e7c9-41cf-8fb2-aeeeb0cb3a48", // NFL 2022
  "595e6d1c-c988-49ad-abc2-246c1c4bbf4f", // Bangabandhu Inter University Sports Championship '22
]);

/** The printed poster when there is one (shown whole), otherwise the best photo (duotone). */
function artOf(e: HubEvent): { src: string; kind: "poster" | "photo" } | null {
  if (e.poster && PRINTED.has(e.id)) return { src: e.poster, kind: "poster" };
  const trophy = e.gallery.find((url) => /trophy|champion|winner/i.test(e.captions[url] ?? ""));
  const photo = e.poster ?? trophy ?? e.gallery[0];
  return photo ? { src: photo, kind: "photo" } : null;
}

function Facts({ e }: { e: HubEvent }) {
  const meta = [dateRange(e) ?? "Date not on record", e.venue].filter(Boolean).join(" · ");
  return (
    <>
      <span className={cn(s.backMeta, "block")}>{meta}</span>
      {e.champions.length > 0 && (
        <span className={s.backList}>
          {e.champions.map((c) => (
            <span key={`${c.category}-${c.names}`} className="block">
              {c.category ? <b>{c.category}: </b> : <b>Champions: </b>}
              {c.names}
            </span>
          ))}
        </span>
      )}
    </>
  );
}

// ---- Poster

function Poster({ e, i, q, hot, onTap, logo }: { e: HubEvent; i: number; q: string; hot: boolean; onTap: (ev: MouseEvent) => void; logo: string }) {
  const { rot, torn, tapes } = look(e.id);
  const art = artOf(e);
  const kicker = [sportLabel(e.sport), e.type ? SHORT_TYPE[e.type] : null].filter(Boolean).join(" · ");
  const champs = e.champions;
  const festival = champs.length === 0 && e.type === "festival";
  const label = `${e.code}, ${e.name}${dateRange(e) ? `, ${dateRange(e)}` : ""}${champs[0] ? `. Champions: ${champs.map((c) => (c.category ? `${c.category} ${c.names}` : c.names)).join("; ")}` : ""}`;

  return (
    <li className={s.item} data-hot={hot ? "" : undefined} style={{ "--rot": `${rot}deg`, "--i": i } as CSSProperties}>
      <div className={s.lift}>
        <Link
          href={eventHref(e)}
          data-poster=""
          data-theme="dark"
          data-cursor="view"
          onClick={onTap}
          className={cn(s.paper, art?.kind === "photo" && s.duotone)}
          style={{ clipPath: torn }}
        >
          <span className="sr-only">{label}</span>
          {/* Printed type poster: shown when there's no picture, and under one while it loads. */}
          <span aria-hidden className={s.typePoster}>
            <SportIcon sport={sportIcon(e.sport)} strokeWidth={1} className="h-28 w-28" />
          </span>
          {art && (
            <>
              <Image src={art.src} alt="" fill sizes="(min-width: 768px) 250px, 70vw" className={cn(s.art, art.kind === "poster" && s.posterBack)} />
              {art.kind === "poster" && (
                <span aria-hidden className={s.posterFace}>
                  <Image src={art.src} alt="" fill sizes="(min-width: 768px) 250px, 70vw" className="object-contain" />
                </span>
              )}
              {art.kind === "photo" && (
                <>
                  <span aria-hidden className={s.duoDark} />
                  <span aria-hidden className={s.duoLight} />
                  <span aria-hidden className={s.crest}>
                    <Image src={logo} alt="" fill sizes="30px" className="object-contain" />
                  </span>
                </>
              )}
            </>
          )}
          <span aria-hidden className={s.shadeTop} />
          <span aria-hidden className={s.shadeBottom} />
          <span aria-hidden className={s.wrinkle} />
          <span aria-hidden className={s.worn} />

          <span aria-hidden className={s.kicker}>
            <SportIcon sport={sportIcon(e.sport)} strokeWidth={1.75} className="h-4 w-4 shrink-0" />
            {kicker}
          </span>
          <span aria-hidden className={s.front}>
            <span className={cn(s.code, "events-stencil")}>
              <Highlight text={e.code} q={q} />
            </span>
            <span className={s.name}>
              <Highlight text={e.name} q={q} />
            </span>
            {e.status !== "finished" && <span className={s.status}>{STATUS_TEXT[e.status].toUpperCase()}</span>}
          </span>

          {/* The back of the paper: shown by the peel (mouse, keyboard) or the first tap. */}
          <span aria-hidden className={s.back}>
            <Facts e={e} />
            <span className={s.backOpen}>
              Open event <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </span>
          <span aria-hidden className={s.curl} />
        </Link>

        {tapes.map((t) => (
          <span key={t.side} aria-hidden className={s.tape} style={{ [t.side]: "-10px", "--tr": `${t.tr}deg` } as CSSProperties} />
        ))}

        {champs.length > 0 ? (
          <Link href={`${eventHref(e)}#results`} className={s.sticker} tabIndex={-1}>
            <span className={s.stickerLabel}>CHAMPS</span>
            <span className={s.stickerName}>{champs[0].names}</span>
            {champs.length > 1 && <span className={s.stickerMore}>+{champs.length - 1}</span>}
            <span className="sr-only">. Results of {e.name}</span>
          </Link>
        ) : festival ? (
          <span aria-hidden className={s.stamp}>
            FESTIVAL
          </span>
        ) : null}
      </div>

      <div aria-hidden className={s.below}>
        <Facts e={e} />
      </div>
    </li>
  );
}

// ---- Wall

const DRIPS = [
  { x: "18%", h: "28px" },
  { x: "71%", h: "18px" },
];

export function PosterWall({ id, label, events, q }: { id: string; label: string; events: HubEvent[]; q: string }) {
  const wallRef = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [armed, setArmed] = useState(false);
  const [entered, setEntered] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [hot, setHot] = useState<string | null>(null);

  // Paste the posters up the first time the wall scrolls into view (walls already on screen
  // at load just appear: hiding them would flash).
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let waiting = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!waiting) {
          if (entry.boundingClientRect.top < window.innerHeight * 0.85) return io.disconnect();
          waiting = true;
          setArmed(true);
          return;
        }
        if (!entry.isIntersecting) return;
        setEntered(true);
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(wall);
    return () => io.disconnect();
  }, []);

  const update = () => {
    const el = scroller.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  // Measured only when the row is about to be seen: reading its width forces the browser to lay
  // the row out, and doing that for every year at once froze phones as the page loaded.
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        update();
        io.disconnect();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(wall);
    return () => io.disconnect();
  }, [events.length]);
  const by = (dir: number) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.8, behavior: "smooth" });

  // Mouse drag to scroll; a drag never opens a poster.
  const down = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse") return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const move = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) d.moved = true;
    if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
  };
  const up = () => window.setTimeout(() => (drag.current = null), 0);

  // ←/→ walk between the posters in this row.
  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const posters = Array.from(e.currentTarget.querySelectorAll<HTMLAnchorElement>("a[data-poster]"));
    const at = posters.indexOf(document.activeElement as HTMLAnchorElement);
    if (at < 0) return;
    e.preventDefault();
    const next = posters[Math.max(0, Math.min(posters.length - 1, at + (e.key === "ArrowRight" ? 1 : -1)))];
    next.focus({ preventScroll: true });
    next.closest("li")?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  };

  // Touch: the first tap shows the facts, the second opens the event.
  const tap = (eventId: string) => (ev: MouseEvent) => {
    if (drag.current?.moved) {
      ev.preventDefault();
      return;
    }
    if (window.matchMedia("(hover: none)").matches && hot !== eventId) {
      ev.preventDefault();
      setHot(eventId);
    }
  };

  const count = `${events.length} ${label === "A–Z" ? "events" : events.length === 1 ? "tournament" : "tournaments"}`;

  return (
    <section ref={wallRef} id={id} aria-labelledby={`${id}-h`} className={cn(s.wall, "lazy-section [--h:calc(min(70vw,300px)*4/3+255px)]")} data-armed={armed ? "" : undefined} data-in={entered ? "" : undefined}>
      <div className={s.inner}>
        <div>
          <div className="relative inline-block">
            <h3 id={`${id}-h`} className={cn(s.year, "events-stencil")}>
              {label}
            </h3>
            {/* Drips sit outside the stencil mask so they stay whole. */}
            {label !== "A–Z" && DRIPS.map((d) => <span key={d.x} aria-hidden className={s.drip} style={{ "--x": d.x, "--h": d.h } as CSSProperties} />)}
          </div>
          <p className={s.chalk}>{count}</p>
          <div className={s.arrows}>
            <button type="button" className={s.arrow} onClick={() => by(-1)} disabled={edges.start} aria-label={`Earlier in ${label}`}>
              <ArrowLeft aria-hidden className="h-4 w-4" />
            </button>
            <button type="button" className={s.arrow} onClick={() => by(1)} disabled={edges.end} aria-label={`More from ${label}`}>
              <ArrowRight aria-hidden className="h-4 w-4" />
            </button>
          </div>
        </div>

        <ul
          ref={scroller}
          aria-label={`${label} tournaments`}
          className={s.track}
          data-cursor="drag"
          onScroll={update}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
          onKeyDown={onKey}
        >
          {events.map((e, i) => (
            <Poster key={e.id} e={e} i={i} q={q} hot={hot === e.id} onTap={tap(e.id)} logo="/images/branding/nsu-sc-crest-64.webp" />
          ))}
          <li aria-hidden className={s.scraps}>
            <span className={s.scrap} />
            <span className={s.scrap} />
            <span className={s.scrap} />
            <span className={s.paste} />
          </li>
        </ul>
      </div>
    </section>
  );
}
