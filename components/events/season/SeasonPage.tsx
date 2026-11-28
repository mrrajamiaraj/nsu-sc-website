"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowRight, Radio } from "lucide-react";
import { FlapText } from "@/components/home/matchday/SplitFlap";
import { SportIcon } from "@/components/home/SportIcon";
import { BLUR } from "@/components/events/hub/shared";
import { AdminProvider, Ghost } from "@/components/events/season/Admin";
import { Cover, StatusLight } from "@/components/events/season/Cover";
import { ANTON, BTN_GHOST, BTN_PRIMARY, LABEL, Lightbox, MONO, Section } from "@/components/events/season/parts";
import { Awards, Numbers, Podium, PrizePool, ResultsBoard } from "@/components/events/season/Results";
import { dateRange, sportIcon, sportLabel, typeLabel, type HubEvent } from "@/lib/events-hub";
import { seasonLabel, type RecordCheck } from "@/lib/events-series";
import type { PrizeLine, ResultRow, RollRow } from "@/lib/season-view";
import { cn } from "@/lib/utils";

export interface SeasonProps {
  e: HubEvent;
  series: { slug: string; name: string; line: string; seasons: HubEvent[] };
  about: string[];
  description: string;
  organiser: string | null;
  rows: ResultRow[];
  prize: { total: string | null; lines: PrizeLine[] } | null;
  stats: { v: number; l: string }[];
  roll: { columns: string[]; rows: RollRow[] };
  older: HubEvent | null;
  newer: HubEvent | null;
  sameYear: HubEvent[];
  checks: RecordCheck[];
  archive: boolean;
}

const NAV_KEY = "season-switch";
const editHref = (e: HubEvent) => (e.archiveOnly ? "/admin/dashboard/events/new" : `/admin/dashboard/events/${e.id}/edit`);
const contactAbout = (e: HubEvent) => `/contact?topic=events&about=${encodeURIComponent(`${e.series.name}, ${seasonLabel(e)}`)}#contact-form`;

// ---- B. Season tickets

const NOTCHES = "radial-gradient(circle at 0 50%, transparent 7px, #000 7.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 7px, #000 7.5px) right / 51% 100% no-repeat";

function SeasonTickets({ seasons, current, onPick }: { seasons: HubEvent[]; current: HubEvent; onPick: (s: HubEvent) => void }) {
  const reduce = Boolean(useReducedMotion());
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = row.current;
    const el = list?.querySelector<HTMLElement>(`[data-season-id="${current.id}"]`);
    if (list && el) list.scrollLeft = el.offsetLeft - list.clientWidth / 2 + el.offsetWidth / 2;
  }, [current.id]);
  if (seasons.length < 2) return null;
  return (
    <nav aria-label="Seasons" className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
      <div ref={row} className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-4 pt-5">
        {seasons.map((s) => {
          const on = s.id === current.id;
          const incomplete = s.archiveOnly || (s.status === "finished" && !s.champions.length);
          return (
            <motion.button
              key={s.id}
              type="button"
              data-season-id={s.id}
              aria-current={on ? "page" : undefined}
              aria-label={`${seasonLabel(s)}${incomplete ? ", archive record" : ""}`}
              onClick={() => !on && onPick(s)}
              animate={on && !reduce ? { y: -10, rotate: -2 } : { y: 0, rotate: 0 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 380, damping: 24 }}
              className={cn("relative block w-[112px] shrink-0 snap-center text-left text-[#14201d] outline-offset-4", !on && "hover:-translate-y-1")}
            >
              <span className={cn("block rounded-t-[8px] border-2 border-b-0 bg-[#efeae0] px-3 pb-2 pt-2.5 shadow-[0_8px_18px_-10px_rgba(0,0,0,0.8)]", on ? "border-[#3fcfca]" : "border-transparent")}>
                <span className={cn(MONO, "block text-[9px] font-bold uppercase tracking-[0.2em] text-[#14201d]/60")}>Season</span>
                <span className={cn(ANTON, "mt-0.5 block text-[28px] !leading-none")}>{s.season ?? s.year ?? "—"}</span>
              </span>
              <motion.span
                animate={{ y: on && !reduce ? 6 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={cn("relative block rounded-b-[8px] border-2 border-t-0 bg-[#efeae0] px-3 pb-2 pt-2", on ? "border-[#3fcfca]" : "border-transparent")}
                style={{ WebkitMask: NOTCHES, mask: NOTCHES }}
              >
                <span aria-hidden className="absolute inset-x-3 top-0 border-t-2 border-dotted border-[#14201d]/35" />
                <span className={cn(MONO, "flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.12em]")}>
                  <span>{s.season && s.year ? s.year : ""}</span>
                  {incomplete && <span className="rounded-sm bg-[#14201d]/10 px-1 text-[8px] tracking-[0.14em] text-[#14201d]/70">Archive</span>}
                </span>
              </motion.span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}

// ---- C. Sticky section nav with scroll-spy

function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const reduce = Boolean(useReducedMotion());
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((x) => x.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  if (items.length < 2) return null;
  return (
    <nav aria-label="On this page" className="sticky top-[76px] z-30 border-y border-white/10 bg-[#0b2524]/95 backdrop-blur-md md:top-[84px]">
      <div className="no-scrollbar mx-auto flex max-w-[1280px] gap-6 overflow-x-auto px-4 sm:px-6 lg:px-8">
        {items.map((i) => (
          <a
            key={i.id}
            href={`#${i.id}`}
            onClick={(ev) => {
              ev.preventDefault();
              document.getElementById(i.id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
              history.replaceState(history.state, "", `#${i.id}`);
            }}
            aria-current={active === i.id ? "location" : undefined}
            className={cn("tap-44 relative shrink-0 py-3.5 text-[14px] font-semibold transition-colors", active === i.id ? "text-[#3fcfca]" : "text-[#f5f1e8]/65 hover:text-[#f5f1e8]")}
          >
            {i.label}
            {active === i.id && <motion.span layoutId="season-nav" aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#3fcfca]" />}
          </a>
        ))}
      </div>
    </nav>
  );
}

// ---- D2. Registration (upcoming / open)

function Countdown({ to }: { to: string }) {
  const reduce = Boolean(useReducedMotion());
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Date.parse(`${to}T23:59:59+06:00`) - Date.now()));
    tick();
    const t = window.setInterval(tick, 60000);
    return () => window.clearInterval(t);
  }, [to]);
  if (left === null) return null;
  const d = Math.floor(left / 86400000);
  const h = Math.floor((left % 86400000) / 3600000);
  return (
    <span className="flex items-end gap-3" aria-label={`${d} days and ${h} hours left`}>
      <span className="flex flex-col items-start gap-1">
        <FlapText text={String(d).padStart(2, "0")} charset="0123456789" still={reduce} className="text-[30px]" />
        <span className={LABEL}>Days</span>
      </span>
      <span className="flex flex-col items-start gap-1">
        <FlapText text={String(h).padStart(2, "0")} charset="0123456789" still={reduce} className="text-[30px]" />
        <span className={LABEL}>Hours</span>
      </span>
    </span>
  );
}

function Registration({ e }: { e: HubEvent }) {
  const open = e.status === "registration-open" && e.registration.url;
  const target = open ? e.registration.closes : e.start && !e.yearOnly ? e.start : null;
  if (!open && !target && !e.registration.opens) return null;
  return (
    <>
      <aside aria-label="Registration" className="rounded-xl border border-[#3fcfca]/40 bg-[#0f2724] p-6 lg:sticky lg:top-40">
        <p className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.18em] text-[#3fcfca]")}>{open ? "Registration open" : "Coming up"}</p>
        {target && (
          <div className="mt-4">
            <p className="mb-3 text-[14px] text-[#f5f1e8]/75">{open ? `Closes ${dateRange({ start: target, end: null, yearOnly: false })}` : `Starts ${dateRange({ start: target, end: null, yearOnly: false })}`}</p>
            <Countdown to={target} />
          </div>
        )}
        {!open && e.registration.opens && <p className="mt-4 text-[14px] text-[#f5f1e8]/75">Registration opens {dateRange({ start: e.registration.opens, end: null, yearOnly: false })}</p>}
        {open && (
          <a href={e.registration.url!} target="_blank" rel="noopener noreferrer" data-haptic className={cn(BTN_PRIMARY, "mt-6 w-full")}>
            Register now
            <ArrowRight aria-hidden className="h-4 w-4" />
          </a>
        )}
      </aside>
      {/* Phones: a bar along the bottom while registration is open. */}
      {open && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-white/10 bg-[#0b1a18]/95 px-4 pt-3 safe-bottom backdrop-blur lg:hidden">
          <span className="text-[13px] text-[#f5f1e8]/80">{e.registration.closes ? `Closes ${dateRange({ start: e.registration.closes, end: null, yearOnly: false })}` : "Registration open"}</span>
          <a href={e.registration.url!} target="_blank" rel="noopener noreferrer" className={cn(BTN_PRIMARY, "min-h-[40px]")}>
            Register
          </a>
        </div>
      )}
    </>
  );
}

// ---- F. Gallery

function Gallery({ e, onOpen }: { e: HubEvent; onOpen: (i: number) => void }) {
  const [first, ...rest] = e.gallery;
  // One or two photos: a simple row of frames. More: the first large, the rest as masonry.
  if (e.gallery.length <= 2)
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {e.gallery.map((src, i) => (
          <button key={src} type="button" data-cursor="view" onClick={() => onOpen(i)} aria-label={`Open photo ${i + 1} of ${e.gallery.length}`} className="group relative block aspect-[4/3] overflow-hidden rounded-lg bg-[#0f302e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3fcfca]">
            <Image src={src} alt={e.captions[src] ?? ""} fill sizes="(min-width: 640px) 600px, 100vw" placeholder="blur" blurDataURL={BLUR} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            {e.captions[src] && <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-[#071a19] to-transparent px-3 pb-2 pt-6 text-left text-[13px] text-[#f5f1e8] transition-transform duration-300 group-hover:translate-y-0">{e.captions[src]}</span>}
          </button>
        ))}
      </div>
    );
  const tile = (src: string, i: number, big = false) => (
    <button
      key={src}
      type="button"
      data-cursor="view"
      onClick={() => onOpen(i)}
      aria-label={`Open photo ${i + 1} of ${e.gallery.length}`}
      className={cn("group relative block w-full overflow-hidden rounded-lg bg-[#0f302e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3fcfca]", big ? "aspect-[16/9]" : "mb-3 break-inside-avoid")}
    >
      {big ? (
        <Image src={src} alt={e.captions[src] ?? ""} fill sizes="(min-width: 1280px) 1200px, 100vw" placeholder="blur" blurDataURL={BLUR} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      ) : (
        <Image src={src} alt={e.captions[src] ?? ""} width={600} height={i % 3 === 0 ? 760 : 450} sizes="(min-width: 1024px) 300px, 50vw" loading="lazy" placeholder="blur" blurDataURL={BLUR} className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
      )}
      {e.captions[src] && <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-[#071a19] to-transparent px-3 pb-2 pt-6 text-left text-[13px] text-[#f5f1e8] transition-transform duration-300 group-hover:translate-y-0">{e.captions[src]}</span>}
    </button>
  );
  return (
    <div>
      {tile(first, 0, true)}
      <div className="mt-3 columns-2 gap-3 lg:columns-3 xl:columns-4">{rest.map((src, i) => tile(src, i + 1))}</div>
    </div>
  );
}

// ---- I. Roll of honour

function RollOfHonour({ series, roll }: { series: SeasonProps["series"]; roll: SeasonProps["roll"] }) {
  const router = useRouter();
  return (
    <div>
      <p className={cn(MONO, "text-[12px] font-bold uppercase tracking-[0.16em] text-[#f5f1e8]/60")}>{series.line}</p>
      <div className="relative mt-4">
        {/* Phones: the table scrolls sideways with the season column frozen; a fade says there's more. */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-[2] w-10 bg-gradient-to-l from-[#0b2524] to-transparent md:hidden" />
      <div className="no-scrollbar overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className={cn(MONO, "border-b border-white/20 text-[10px] font-bold uppercase tracking-[0.18em] text-[#f5f1e8]/55")}>
              <th scope="col" className="sticky left-0 z-[1] bg-[#0b2524] py-3 pr-4">Season</th>
              <th scope="col" className="py-3 pr-4">Year</th>
              {roll.columns.map((c) => (
                <th key={c} scope="col" className="py-3 pr-4">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roll.rows.map((r) => (
              <tr
                key={r.id}
                onClick={() => !r.current && router.push(r.href)}
                className={cn("border-b border-white/10 transition-colors", r.current ? "bg-[#3fcfca]/[0.08]" : "cursor-pointer hover:bg-white/[0.04]")}
              >
                <th scope="row" className={cn("sticky left-0 z-[1] py-3.5 pr-4", r.current ? "bg-[#0f302e]" : "bg-[#0b2524]")}>
                  {r.current ? (
                    <span className={cn(ANTON, "text-[18px] text-[#3fcfca]")}>{r.label}</span>
                  ) : (
                    <Link href={r.href} className={cn(ANTON, "text-[18px] text-[#f5f1e8] hover:text-[#3fcfca]")}>
                      {r.label}
                    </Link>
                  )}
                </th>
                <td className="py-3.5 pr-4 text-[14px] tabular-nums text-[#f5f1e8]/70">{r.year ?? ""}</td>
                {r.cells.map((c, i) => (
                  <td key={i} className="py-3.5 pr-4 text-[15px] font-semibold text-[#f5f1e8]">
                    {c ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
    </div>
  );
}

// ---- J. Next / previous, and more

function EditionLink({ e, side }: { e: HubEvent; side: "older" | "newer" }) {
  return (
    <Link href={e.href} className={cn("group relative flex min-h-[160px] flex-col justify-end overflow-hidden rounded-xl border border-white/10 p-6 transition hover:border-[#3fcfca]/50", side === "newer" && "md:items-end md:text-right")}>
      {e.poster && <Image src={e.poster} alt="" fill sizes="600px" className="-z-10 object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-35" />}
      <span className={LABEL}>{side === "older" ? "← Previous event" : "Next event →"}</span>
      <span className={cn(ANTON, "mt-2 text-[28px] !leading-[1] text-[#f5f1e8] group-hover:text-[#3fcfca] md:text-[34px]")}>{e.code}</span>
      <span className="mt-1 text-[14px] text-[#f5f1e8]/75">{e.name}</span>
    </Link>
  );
}

function Strip({ title, list, label }: { title: string; list: HubEvent[]; label: (e: HubEvent) => string }) {
  if (!list.length) return null;
  return (
    <div className="mt-12">
      <h3 className={LABEL}>{title}</h3>
      <ul className="no-scrollbar -mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
        {list.map((e) => (
          <li key={e.id} className="w-[200px] shrink-0 snap-start">
            <Link href={e.href} data-cursor="view" className="group block">
              <span className="relative block aspect-[4/5] overflow-hidden rounded-lg bg-[#13312d]">
                {e.poster ? (
                  <Image src={e.poster} alt="" fill sizes="200px" placeholder="blur" blurDataURL={BLUR} className="object-cover grayscale transition duration-300 group-hover:scale-105 group-hover:grayscale-0" />
                ) : (
                  <SportIcon aria-hidden sport={sportIcon(e.sport)} strokeWidth={1.2} className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 text-[#f5f1e8]/20" />
                )}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#071a19] via-transparent to-transparent" />
                <span className={cn(ANTON, "absolute bottom-3 left-3 text-[30px] !leading-none text-[#f5f1e8]")}>{e.code}</span>
              </span>
              <span className="mt-2 block text-[14px] font-medium text-[#f5f1e8] group-hover:text-[#3fcfca]">{label(e)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---- K. CTA: an admission ticket

function Ticket({ e }: { e: HubEvent }) {
  return (
    <section aria-labelledby="next-season-heading" className="mx-auto mt-24 max-w-[1280px] px-4 sm:px-6 lg:px-8">
      <div className="group flex flex-col overflow-hidden rounded-2xl bg-[#efeae0] text-[#14201d] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] md:flex-row">
        <div className="flex-1 p-7 md:p-10">
          <p className={cn(MONO, "text-[10px] font-bold uppercase tracking-[0.24em] text-[#14201d]/60")}>Admit one · NSU SC · {e.series.code}</p>
          <h2 id="next-season-heading" className={cn(ANTON, "mt-3 text-[40px] !leading-[0.95] text-[#14201d] md:text-[64px]")}>
            Play in the next season
          </h2>
          <p className="mt-3 max-w-lg text-[16px] text-[#14201d]/75">Tell the panel you want in, and they&rsquo;ll let you know when {e.series.name} returns.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={contactAbout(e)} className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#14201d] px-6 text-[15px] font-semibold text-[#efeae0] transition hover:-translate-y-0.5 active:scale-[0.97]">
              Get notified
            </Link>
            <Link href="/contact?topic=trials#contact-form" className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-[#14201d]/70 px-6 text-[15px] font-semibold transition hover:-translate-y-0.5 hover:border-[#14201d] active:scale-[0.97]">
              Join the club
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="relative flex items-center justify-center border-t-2 border-dashed border-[#14201d]/30 p-6 transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[2deg] motion-reduce:transform-none md:w-48 md:border-l-2 md:border-t-0">
          <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full bg-[#0b2524] md:-left-3 md:top-1/2 md:-translate-y-1/2 md:translate-x-0" />
          <p className={cn(ANTON, "text-center text-[44px] !leading-none text-[#14201d] md:[writing-mode:vertical-rl]")}>{e.series.code}</p>
        </div>
      </div>
    </section>
  );
}

// ---- 3. The archive record (a season with almost nothing on record)

function ArchiveRecord({ e, latest }: { e: HubEvent; latest: HubEvent | null }) {
  const facts = [seasonLabel(e), sportLabel(e.sport), typeLabel(e.type), e.venue, e.start && !e.yearOnly ? dateRange(e) : null].filter(Boolean);
  return (
    <header className="mx-auto max-w-[1280px] px-4 pt-10 sm:px-6 lg:px-8 lg:pt-14">
      <div className="rounded-2xl border border-dashed border-white/20 bg-[#0b1a18] p-7 md:p-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className={cn(MONO, "flex flex-wrap items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#f5f1e8]/60")}>
            <Link href="/events" className="tap-44 hover:text-[#f5f1e8]">
              Events
            </Link>
            <span aria-hidden>›</span>
            <Link href={`/events/${e.series.slug}`} className="tap-44 hover:text-[#f5f1e8]">
              {e.series.name.replace(/^NSU(SC)? /, "")}
            </Link>
          </nav>
          <StatusLight e={{ ...e, archiveOnly: true }} />
        </div>
        <p aria-hidden className={cn(ANTON, "events-stencil mt-8 text-[72px] !leading-[0.86] text-[#f5f1e8]/90 md:text-[120px]")}>
          {e.code}
        </p>
        <h1 className={cn(ANTON, "mt-3 text-[28px] !leading-none text-[#3fcfca] md:text-[40px]")}>{e.series.name}</h1>
        <p className={cn(MONO, "mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-bold uppercase tracking-[0.14em] text-[#f5f1e8]/70")}>
          <SportIcon aria-hidden sport={sportIcon(e.sport)} strokeWidth={1.75} className="h-4 w-4" />
          {facts.join(" · ")}
        </p>
        <p className="mt-8 max-w-xl text-[18px] leading-relaxed text-[#f5f1e8]/80">This season is in our archive, but the full record hasn&rsquo;t been added yet.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={contactAbout(e)} className={BTN_PRIMARY}>
            Were you there? Send us results or photos
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
          {latest && latest.id !== e.id && (
            <Link href={latest.href} className={BTN_GHOST}>
              See the latest season
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

// ---- The page

function Body(p: SeasonProps & { onGallery: (i: number) => void }) {
  const { e } = p;
  const finished = e.status === "finished";
  const single = p.rows.length === 1;
  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
      {e.status === "live" && (
        <div role="status" className="mt-10 flex items-center gap-3 rounded-xl border border-[#3fcfca]/50 bg-[#3fcfca]/10 px-5 py-4">
          <Radio aria-hidden className="h-5 w-5 text-[#3fcfca]" />
          <span className={cn(ANTON, "text-[24px] text-[#3fcfca]")}>Live now</span>
          <span className="text-[15px] text-[#f5f1e8]/80">{dateRange(e)}</span>
        </div>
      )}

      <div className={cn((e.status === "registration-open" || e.status === "upcoming") && "lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12")}>
        <div className="min-w-0">
          {p.rows.length > 0 && (
            <Section id="results" title={single ? "Champions" : "Results"}>
              {single ? <Podium e={e} row={p.rows[0]} /> : <ResultsBoard e={e} rows={p.rows} />}
            </Section>
          )}
          {finished && !p.rows.length && <Ghost label="Add results" />}

          {e.bestPlayer && (
            <Section id="awards" title="Awards">
              <Awards e={e} />
            </Section>
          )}
          {finished && !e.bestPlayer && <Ghost label="Add awards" />}

          {p.stats.length > 0 && (
            <Section id="stats" title="By the numbers">
              <Numbers stats={p.stats} />
            </Section>
          )}
          {!p.stats.length && <Ghost label="Add teams, players and matches" />}

          {p.prize && (
            <Section id="prizes" title="Prize pool">
              <PrizePool total={p.prize.total} lines={p.prize.lines} />
            </Section>
          )}
          {!p.prize && <Ghost label="Add prize pool" />}

          {e.gallery.length > 0 && (
            <Section id="gallery" title="Gallery" aside={<span className={cn(MONO, "text-[12px] uppercase tracking-[0.14em] text-[#f5f1e8]/55")}>{e.gallery.length} {e.gallery.length === 1 ? "photo" : "photos"} · press G</span>}>
              <Gallery e={e} onOpen={p.onGallery} />
            </Section>
          )}
          {!e.gallery.length && <Ghost label="Add photos" />}
        </div>
        {(e.status === "registration-open" || e.status === "upcoming") && (
          <div className="pt-16">
            <Registration e={e} />
          </div>
        )}
      </div>

      <Section id="about" title={`About ${p.series.name}`}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="max-w-[64ch] space-y-4 text-[17px] leading-[1.75] text-[#f5f1e8]/85">
            {p.description
              .split("\n\n")
              .filter(Boolean)
              .map((para, i) => (
                <p key={i} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            {!p.description && <Ghost label="Add a description of this season" className="mt-0" />}
          </div>
          <div className="space-y-3 border-l-2 border-[#3fcfca]/40 pl-5 text-[16px] leading-relaxed text-[#f5f1e8]/75">
            {p.about.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
}

export function SeasonPage(p: SeasonProps) {
  const { e, series } = p;
  const router = useRouter();
  const [photo, setPhoto] = useState<number | null>(null);
  const [poster, setPoster] = useState(false);
  const [announce, setAnnounce] = useState("");
  const index = series.seasons.findIndex((s) => s.id === e.id);
  const latest = series.seasons[series.seasons.length - 1] ?? null;
  const statusWord = e.archiveOnly ? "archive record" : e.status === "finished" ? "completed" : e.status === "registration-open" ? "registration open" : e.status;

  // Announce the season after switching to it from a ticket or the keyboard.
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(NAV_KEY)) {
        window.sessionStorage.removeItem(NAV_KEY);
        setAnnounce(`Showing ${seasonLabel(e)}, ${statusWord}.`);
      }
    } catch {
      /* storage blocked */
    }
  }, [e, statusWord]);

  const pick = (s: HubEvent) => {
    try {
      window.sessionStorage.setItem(NAV_KEY, "1");
    } catch {
      /* storage blocked */
    }
    router.push(s.href, { scroll: false });
  };

  // ←/→ previous / next season; G opens the gallery.
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const t = ev.target;
      if (ev.metaKey || ev.ctrlKey || ev.altKey || photo !== null || poster || (t instanceof Element && t.closest("input, textarea, select, [role='dialog'], [role='radiogroup']"))) return;
      if (ev.key === "ArrowLeft" && index > 0) pick(series.seasons[index - 1]);
      if (ev.key === "ArrowRight" && index < series.seasons.length - 1) pick(series.seasons[index + 1]);
      if ((ev.key === "g" || ev.key === "G") && e.gallery.length) setPhoto(0);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, photo, poster, e.gallery.length]);

  const nav = useMemo(
    () =>
      [
        p.rows.length && { id: "results", label: "Results" },
        e.bestPlayer && { id: "awards", label: "Awards" },
        p.stats.length && { id: "stats", label: "Stats" },
        p.prize && { id: "prizes", label: "Prizes" },
        e.gallery.length && { id: "gallery", label: "Gallery" },
        { id: "about", label: "About" },
        { id: "honours", label: "Roll of honour" },
      ].filter(Boolean) as { id: string; label: string }[],
    [p.rows.length, e.bestPlayer, p.stats.length, p.prize, e.gallery.length],
  );

  return (
    <AdminProvider editHref={editHref(e)} checks={p.checks}>
      <article className="pb-6">
        <p aria-live="polite" className="sr-only">
          {announce}
        </p>

        {p.archive ? (
          <ArchiveRecord e={e} latest={latest} />
        ) : (
          <Cover e={e} organiser={p.organiser} categories={p.rows.length} onPoster={() => setPoster(true)} />
        )}

        <SeasonTickets seasons={series.seasons} current={e} onPick={pick} />
        {!p.archive && <SectionNav items={nav} />}
        {!p.archive && <Body {...p} onGallery={setPhoto} />}

        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {(series.seasons.length > 1 || p.roll.columns.length > 0) && (
            <Section id="honours" title="Roll of honour">
              <RollOfHonour series={series} roll={p.roll} />
            </Section>
          )}

          {(p.older || p.newer) && (
            <nav aria-label="More events" className="mt-20 grid gap-3 md:grid-cols-2">
              {p.older ? <EditionLink e={p.older} side="older" /> : <span />}
              {p.newer && <EditionLink e={p.newer} side="newer" />}
            </nav>
          )}
          <Strip title={`More ${series.name} seasons`} list={series.seasons.filter((s) => s.id !== e.id).reverse()} label={seasonLabel} />
          {e.year && <Strip title={`More events in ${e.year}`} list={p.sameYear} label={(x) => x.name} />}
        </div>

        <Ticket e={e} />
      </article>

      {photo !== null && <Lightbox photos={e.gallery} index={photo} captions={e.captions} name={e.name} onIndex={setPhoto} onClose={() => setPhoto(null)} />}
      {poster && e.poster && <Lightbox photos={[e.poster]} index={0} captions={{}} name={`${e.name} poster`} onIndex={() => undefined} onClose={() => setPoster(false)} />}
    </AdminProvider>
  );
}
