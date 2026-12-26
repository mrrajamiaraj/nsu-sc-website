"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { useState, type PointerEvent as ReactPointerEvent } from "react";
import { m as motion, useSpring } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowRight, CalendarPlus, Check, ChevronRight, Share2 } from "lucide-react";
import { Magnetic } from "@/components/contact/interaction/Pointer";
import { SportIcon } from "@/components/home/SportIcon";
import { BLUR } from "@/components/events/hub/shared";
import { ANTON, BTN_GHOST, BTN_PRIMARY, MONO, useCopy } from "@/components/events/season/parts";
import { SITE_URL } from "@/lib/constants";
import { dateRange, sportIcon, sportLabel, typeLabel, type HubEvent } from "@/lib/events-hub";
import { seasonLabel } from "@/lib/events-series";
import { cn } from "@/lib/utils";

const LIGHT: Record<HubEvent["status"], string> = { finished: "Completed", live: "Live", "registration-open": "Registration open", upcoming: "Upcoming" };

/** The scoreboard light: a dot and a word. Live pulses. */
export function StatusLight({ e, className }: { e: HubEvent; className?: string }) {
  const archive = e.archiveOnly;
  return (
    <span className={cn(MONO, "inline-flex items-center gap-2 rounded-[4px] border border-hi/15 bg-deep px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em]", archive ? "text-ink/65" : e.status === "finished" ? "text-ink" : "text-accent", className)}>
      <span aria-hidden className="relative flex h-2 w-2">
        {e.status === "live" && <span className="absolute inline-flex h-full w-full rounded-full bg-[#3fcfca] opacity-70 motion-safe:animate-ping" />}
        <span className={cn("relative inline-flex h-2 w-2 rounded-full", e.status === "finished" ? "bg-ink/80" : "bg-[#3fcfca] shadow-[0_0_8px_#3fcfca]")} />
      </span>
      {archive ? "Archive" : LIGHT[e.status]}
    </span>
  );
}

// An .ics file for the season's dates (all-day), for upcoming seasons.
export function calendarFile(e: HubEvent): string | null {
  if (!e.start || e.yearOnly) return null;
  const d = (iso: string, plus = 0) => {
    const t = new Date(`${iso}T00:00:00Z`);
    t.setUTCDate(t.getUTCDate() + plus);
    return t.toISOString().slice(0, 10).replace(/-/g, "");
  };
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NSU Games & Sports Club//Events//EN",
    "BEGIN:VEVENT",
    `UID:${e.id}@nsusc.org`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${d(e.start)}`,
    `DTEND;VALUE=DATE:${d(e.end ?? e.start, 1)}`,
    `SUMMARY:${e.name.replace(/[,;]/g, " ")}`,
    e.venue ? `LOCATION:${e.venue.replace(/[,;]/g, " ")}\\, North South University` : "",
    `URL:https://nsusc.org${e.href}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`;
}

function ShareAction({ e }: { e: HubEvent }) {
  const { copied, copy } = useCopy();
  const share = async () => {
    const url = `${window.location.origin}${e.href}`;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: e.name, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    copy(url);
  };
  const wa = `https://wa.me/?text=${encodeURIComponent(`${e.name} ${SITE_URL}${e.href}`)}`;
  return (
    <span className="flex flex-wrap gap-2">
      <button type="button" onClick={share} aria-live="polite" className={BTN_GHOST}>
        {copied ? <Check aria-hidden className="h-4 w-4 text-accent" /> : <Share2 aria-hidden className="h-4 w-4" />}
        {copied ? "Copied" : "Share"}
      </button>
      <a href={wa} target="_blank" rel="noopener noreferrer" className={BTN_GHOST}>
        WhatsApp
      </a>
    </span>
  );
}

/**
 * The programme cover: the poster blurred behind, sharp on the right (tilts toward the cursor,
 * opens full size), the code wordmark, the name, the status light and the facts on record.
 */
export function Cover({ e, organiser, categories, onPoster }: { e: HubEvent; organiser: string | null; categories: number; onPoster: () => void }) {
  const reduce = Boolean(useReducedMotion());
  const rx = useSpring(0, { stiffness: 140, damping: 18 });
  const ry = useSpring(0, { stiffness: 140, damping: 18 });
  const [fine] = useState(() => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  const tilt = (ev: ReactPointerEvent<HTMLButtonElement>) => {
    if (reduce || !fine) return;
    const r = ev.currentTarget.getBoundingClientRect();
    ry.set(((ev.clientX - r.left) / r.width - 0.5) * 14);
    rx.set(-((ev.clientY - r.top) / r.height - 0.5) * 14);
  };
  const range = dateRange(e);
  // The printed facts row: season, year, dates, sport, venue (whatever is on record).
  const facts = [
    e.season && { k: "Season", v: String(e.season) },
    e.year && { k: "Year", v: String(e.year) },
    range && !e.yearOnly && { k: "Dates", v: range },
    sportLabel(e.sport) && { k: "Sport", v: sportLabel(e.sport)! },
    e.venue && { k: "Venue", v: e.venue },
  ].filter(Boolean) as { k: string; v: string }[];
  const line = [typeLabel(e.type), categories > 1 ? `${categories} categories` : null, organiser ? `Organised by ${organiser}` : null].filter(Boolean).join(" · ");
  const ics = e.status === "upcoming" || e.status === "registration-open" ? calendarFile(e) : null;

  return (
    <header id="cover" data-theme="dark" className="relative isolate scroll-mt-40 overflow-hidden border-b border-hi/10">
      {/* Blurred by 40px, so the 160px copy (320px on sharp screens) looks the same as a full one. */}
      {e.poster && <Image src={e.poster} alt="" fill priority sizes="160px" placeholder="blur" blurDataURL={BLUR} className="-z-20 scale-110 object-cover blur-2xl" />}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[#0b1a18]/[0.88]" />

      <div className="mx-auto grid max-w-[1180px] gap-10 px-4 pb-10 pt-8 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,330px)] md:items-center lg:px-8 lg:pb-14 lg:pt-12">
        {/* Phones: the poster first. */}
        {e.poster && (
          <div className="md:order-2" style={{ perspective: 1000 }}>
            <motion.button
              type="button"
              data-cursor="view"
              onClick={onPoster}
              onPointerMove={tilt}
              onPointerLeave={() => (rx.set(0), ry.set(0))}
              aria-label={`${e.name}: open the poster`}
              style={{ rotateX: rx, rotateY: ry }}
              className="relative mx-auto block aspect-[4/5] w-[min(260px,70vw)] overflow-hidden rounded-md shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-hi/10 transition-shadow hover:shadow-[0_36px_70px_-20px_rgba(0,0,0,0.95),0_0_0_1px_rgba(63,207,202,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:w-full"
            >
              <Image src={e.poster} alt="" fill priority fetchPriority="high" decoding="sync" sizes="(min-width: 768px) 330px, 70vw" placeholder="blur" blurDataURL={BLUR} className="object-cover" />
            </motion.button>
          </div>
        )}

        <div className="min-w-0 md:order-1">
          <nav aria-label="Breadcrumb" className={cn(MONO, "flex flex-wrap items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-ink/60")}>
            <Link href="/events" className="tap-44 hover:text-ink">
              Events
            </Link>
            <ChevronRight aria-hidden className="h-3 w-3" />
            <Link href={`/events/${e.series.slug}`} className="tap-44 hover:text-ink">
              {e.series.name.replace(/^NSU(SC)? /, "")}
            </Link>
            <ChevronRight aria-hidden className="h-3 w-3" />
            <span aria-current="page" className="text-ink/85">
              {seasonLabel(e)}
            </span>
          </nav>

          <p className={cn(MONO, "mt-6 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ink/75")}>
            <SportIcon aria-hidden sport={sportIcon(e.sport)} strokeWidth={1.75} className="h-4 w-4" />
            {line}
          </p>
          <p aria-hidden className={cn(ANTON, "events-stencil mt-3 text-[72px] leading-[0.86] text-ink md:text-[110px] lg:text-[140px]")}>
            {e.code}
          </p>
          <h1 className={cn(ANTON, "mt-3 text-[28px] !leading-[1] text-accent md:text-[40px]")}>{e.name}</h1>
          <StatusLight e={e} className="mt-5" />

          {facts.length > 0 && (
            <dl className="mt-7 grid grid-cols-2 border-y border-hi/15 sm:flex sm:flex-wrap">
              {facts.map((f, i) => (
                <div key={f.k} className={cn("min-w-0 py-3 pr-4 sm:py-3", i % 2 === 1 && "border-l border-hi/15 pl-4 sm:pl-4", i > 0 && "sm:border-l sm:border-hi/15 sm:pl-5 sm:pr-5", i === 0 && "sm:pr-5", i >= 2 && "border-t border-hi/15 sm:border-t-0", f.k === "Venue" && facts.length % 2 === 1 && "col-span-2 border-l-0 pl-0 sm:col-span-1")}>
                  <dt className={cn(MONO, "text-[10px] font-bold uppercase tracking-[0.18em] text-ink/60")}>{f.k}</dt>
                  <dd className="mt-1 text-[15px] font-semibold text-ink">{f.v}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-2">
            {e.status === "registration-open" && e.registration.url && (
              <Magnetic>
                <a href={e.registration.url} target="_blank" rel="noopener noreferrer" data-haptic className={cn(BTN_PRIMARY, "min-h-[52px] px-7 text-[16px]")}>
                  Register now
                  <ArrowRight aria-hidden className="h-5 w-5" />
                </a>
              </Magnetic>
            )}
            {ics && (
              <a href={ics} download={`${e.series.slug}-${e.seasonSlug}.ics`} className={BTN_GHOST}>
                <CalendarPlus aria-hidden className="h-4 w-4" />
                Add to calendar
              </a>
            )}
            <ShareAction e={e} />
          </div>
        </div>
      </div>
    </header>
  );
}
