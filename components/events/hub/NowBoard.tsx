"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, m as motion, useInView } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowRight, CalendarPlus, Check, Share2 } from "lucide-react";
import { Magnetic } from "@/components/contact/interaction/Pointer";
import { FlapText } from "@/components/home/matchday/SplitFlap";
import { PosterStack } from "@/components/home/matchday/PosterStack";
import { BLUR, SportType, StatusMark, eventHref } from "@/components/events/hub/shared";
import { dateRange, googleCalendarUrl, icsFor, type HubEvent } from "@/lib/events-hub";
import type { BoardEvent } from "@/lib/matchday";
import { cn } from "@/lib/utils";
import { copyText } from "@/lib/clipboard";

const PRIMARY =
  "group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#3fcfca] px-7 text-[16px] font-semibold text-[#002e2c] hover:bg-[#6fe0dc]";
const QUIET =
  "inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-4 text-[14px] font-semibold text-[#f5f1e8]/85 hover:-translate-y-0.5 hover:border-white/50 hover:text-[#f5f1e8] disabled:opacity-40";

// ---- Countdown: split-flap days / hours / minutes to a moment.

function Countdown({ to, label }: { to: string; label: string }) {
  const reduce = Boolean(useReducedMotion());
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const ms = Math.max(0, Date.parse(to) - (now ?? Date.parse(to)));
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const cells = [
    { v: String(d).padStart(2, "0"), u: "Days" },
    { v: String(h).padStart(2, "0"), u: "Hrs" },
    { v: String(m).padStart(2, "0"), u: "Min" },
  ];
  return (
    <div>
      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#f5f1e8]/55">{label}</p>
      <div className="mt-2 flex gap-4" role="timer" aria-label={`${d} days, ${h} hours, ${m} minutes`}>
        {cells.map((c) => (
          <div key={c.u} className="flex flex-col items-start">
            <FlapText text={c.v} charset="0123456789" play={now !== null} still={reduce} cycle={false} className="text-[32px] md:text-[40px]" />
            <span aria-hidden className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f5f1e8]/55">
              {c.u}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Calendar and share

function CalendarButtons({ event }: { event: HubEvent }) {
  const [open, setOpen] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}${eventHref(event)}` : eventHref(event);
  const google = googleCalendarUrl(event, url);
  if (!event.start) return null;
  const download = () => {
    const blob = new Blob([icsFor(event, url)], { type: "text/calendar" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${event.slug}.ics`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={QUIET}>
        <CalendarPlus aria-hidden className="h-4 w-4" />
        Add to calendar
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className="absolute left-0 top-full z-20 mt-2 flex w-56 flex-col rounded-lg border border-white/15 bg-[#082120] p-1.5 shadow-xl">
            <button type="button" onClick={download} className="rounded-md px-3 py-2 text-left text-[14px] hover:bg-white/10">
              Apple / Outlook (.ics)
            </button>
            {google && (
              <a href={google} target="_blank" rel="noopener noreferrer" className="rounded-md px-3 py-2 text-[14px] hover:bg-white/10">
                Google Calendar
              </a>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ShareButton({ path, title }: { path: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}${path}`;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* cancelled: fall through to copy */
      }
    }
    try {
      if (!(await copyText(url))) throw new Error("copy failed");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };
  return (
    <button type="button" onClick={share} className={QUIET} aria-live="polite">
      {copied ? <Check aria-hidden className="h-4 w-4 text-[#3fcfca]" /> : <Share2 aria-hidden className="h-4 w-4" />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}

// ---- A) Live

function LiveBoard({ event }: { event: HubEvent }) {
  const router = useRouter();
  // Results come from the admin; refresh the page data every minute while it's on.
  useEffect(() => {
    const t = window.setInterval(() => router.refresh(), 60000);
    return () => window.clearInterval(t);
  }, [router]);
  return (
    <section aria-labelledby="now-heading" className="relative isolate overflow-hidden">
      {event.poster && <Image src={event.poster} alt="" fill priority sizes="100vw" placeholder="blur" blurDataURL={BLUR} className="-z-10 object-cover" />}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071a19] via-[#071a19]/85 to-[#071a19]/40" />
      <div className="mx-auto max-w-[1280px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <StatusMark status="live" className="text-[15px]" />
        <h1 id="now-heading" className="mt-4 max-w-4xl text-[52px] !font-extrabold leading-[0.9] text-[#f5f1e8] md:text-[96px]">
          {event.name}
        </h1>
        <p className="mt-5 text-[17px] text-[#f5f1e8]/80">{[dateRange(event), event.venue].filter(Boolean).join(" · ")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Magnetic>
            <Link href={eventHref(event)} data-haptic className={PRIMARY}>
              Fixtures &amp; results
              <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Magnetic>
          <ShareButton path={eventHref(event)} title={event.name} />
        </div>
      </div>
    </section>
  );
}

// ---- B) Upcoming / registration open

const toBoard = (e: HubEvent): BoardEvent => ({
  id: e.id,
  name: e.name,
  status: "upcoming",
  dateLabel: e.start ? new Date(`${e.start}T00:00:00+06:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "Asia/Dhaka" }).toUpperCase() : "TBA",
  startsAt: e.start ? `${e.start}T00:00:00+06:00` : null,
  venue: e.venue,
  poster: e.poster,
  champions: [],
  registerUrl: e.status === "registration-open" ? e.registration.url : null,
  stage: null,
  href: eventHref(e),
});

function UpcomingBoard({ events }: { events: HubEvent[] }) {
  const [active, setActive] = useState(0);
  const boards = useMemo(() => events.map(toBoard), [events]);
  const e = events[active];
  const open = e.status === "registration-open" && e.registration.url;
  const countdownTo = open && e.registration.closes ? `${e.registration.closes}T23:59:00+06:00` : e.start ? `${e.start}T00:00:00+06:00` : null;
  const hero = useRef<HTMLElement>(null);
  const inView = useInView(hero, { amount: 0.2 });
  return (
    <section ref={hero} aria-labelledby="now-heading" className="mx-auto max-w-[1280px] px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-14">
      <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#3fcfca]/80">Events · What&rsquo;s next</p>
      {events.length > 1 && (
        <div role="tablist" aria-label="Upcoming events" className="mt-4 flex flex-wrap gap-1">
          {events.map((x, i) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={cn("relative px-3 py-2 font-display text-[20px] font-extrabold uppercase", i === active ? "text-[#3fcfca]" : "text-[#f5f1e8]/55 hover:text-[#f5f1e8]")}
            >
              {x.code}
              {i === active && <motion.span layoutId="now-tab" aria-hidden className="absolute inset-x-3 bottom-0 h-[2px] bg-[#3fcfca]" />}
            </button>
          ))}
        </div>
      )}
      <div className="mt-8 grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <PosterStack events={boards} active={active} swipe onSelect={setActive} />
        </div>
        <div className="lg:col-span-7">
          <StatusMark status={e.status} />
          <h1 id="now-heading" className="mt-3 text-[48px] !font-extrabold leading-[0.9] text-[#f5f1e8] md:text-[80px]">
            {e.name}
          </h1>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-[15px] sm:grid-cols-3">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f5f1e8]/50">Dates</dt>
              <dd className="mt-1 text-[#f5f1e8]">{dateRange(e) ?? "To be announced"}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f5f1e8]/50">Venue</dt>
              <dd className="mt-1 text-[#f5f1e8]">{e.venue ?? "To be announced"}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f5f1e8]/50">Sport</dt>
              <dd className="mt-1">
                <SportType event={e} className="text-[14px] normal-case tracking-normal" />
              </dd>
            </div>
          </dl>
          {countdownTo && (
            <div className="mt-8">
              <Countdown to={countdownTo} label={open && e.registration.closes ? "Registration closes in" : "Starts in"} />
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {open ? (
              <Magnetic>
                <a href={e.registration.url!} target="_blank" rel="noopener noreferrer" data-haptic className={PRIMARY}>
                  Register now
                  <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </a>
              </Magnetic>
            ) : (
              <Link href={eventHref(e)} className={PRIMARY}>
                Event details
                <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
            <CalendarButtons event={e} />
            <ShareButton path={eventHref(e)} title={e.name} />
          </div>
        </div>
      </div>
      {/* Phones: a sticky Register bar while the board is on screen. */}
      {open && inView && (
        <div className="fixed inset-x-3 bottom-3 z-40 md:hidden">
          <a href={e.registration.url!} target="_blank" rel="noopener noreferrer" className={cn(PRIMARY, "w-full shadow-xl")}>
            Register for {e.code}
            <ArrowRight aria-hidden className="h-5 w-5" />
          </a>
        </div>
      )}
    </section>
  );
}


// Above the season: the live event, or what's coming up. Nothing in between seasons.
export function NowBoard({ events }: { events: HubEvent[] }) {
  const live = events.find((e) => e.status === "live");
  const upcoming = events.filter((e) => e.status === "upcoming" || e.status === "registration-open").sort((a, b) => (a.start ?? "9").localeCompare(b.start ?? "9"));
  if (live) return <LiveBoard event={live} />;
  if (upcoming.length) return <UpcomingBoard events={upcoming} />;
  return null;
}
