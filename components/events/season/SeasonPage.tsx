"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowRight, Radio } from "lucide-react";
import { SportIcon } from "@/components/home/SportIcon";
import { BLUR } from "@/components/events/hub/shared";
import { AdminProvider, Ghost } from "@/components/events/season/Admin";
import { Cover, StatusLight } from "@/components/events/season/Cover";
import { ContactSheet } from "@/components/events/season/Gallery";
import { ProgrammeNotes } from "@/components/events/season/Notes";
import { ANTON, BTN_GHOST, BTN_PRIMARY, LABEL, Lightbox, MONO, Section, WRAP } from "@/components/events/season/parts";
import { Awards, Numbers, PrizeVoucher, Results } from "@/components/events/season/Results";
import { dateRange, sportIcon, sportLabel, typeLabel, type HubEvent } from "@/lib/events-hub";
import { seasonLabel, type RecordCheck } from "@/lib/events-series";
import type { PrizeLine, ResultRow, RollRow } from "@/lib/season-view";
import { cn } from "@/lib/utils";
import { useCurrentInView } from "@/lib/use-current-in-view";

export interface SeasonProps {
  e: HubEvent;
  series: { slug: string; name: string; line: string; seasons: HubEvent[] };
  /** The series write-up (admin's event_series text, else the evergreen lines). */
  seriesText: string;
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
    <nav aria-label="Seasons" className={WRAP}>
      <div ref={row} className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 pt-5">
        {seasons.map((s) => {
          const on = s.id === current.id;
          const incomplete = s.archiveOnly || (s.status === "finished" && !s.champions.length);
          return (
            <motion.button
              key={s.id}
              type="button"
              data-season-id={s.id}
              aria-current={on ? "page" : undefined}
              onClick={() => !on && onPick(s)}
              animate={on && !reduce ? { y: -10, rotate: -2 } : { y: 0, rotate: 0 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 380, damping: 24 }}
              className={cn("relative block w-[112px] shrink-0 snap-center text-left text-[#14201d] outline-offset-4", !on && "hover:-translate-y-1")}
            >
              <span className={cn("block rounded-t-[6px] border-2 border-b-0 bg-[#efeae0] px-3 pb-2 pt-2.5", on ? "border-accent" : "border-transparent")}>
                <span className={cn(MONO, "block text-[9px] font-bold uppercase tracking-[0.2em] text-[#14201d]/75")}>Season</span>
                <span className={cn(ANTON, "mt-0.5 block text-[28px] !leading-none")}>{s.season ?? s.year ?? ""}</span>
              </span>
              <motion.span
                animate={{ y: on && !reduce ? 6 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={cn("relative block rounded-b-[6px] border-2 border-t-0 bg-[#efeae0] px-3 pb-2 pt-2", on ? "border-accent" : "border-transparent")}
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

// ---- Sticky section nav with scroll-spy: every letter A–H; letters with nothing on record are dimmed.

type NavItem = { id: string; letter: string; label: string; present: boolean; data: boolean };

function SectionNav({ items }: { items: NavItem[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const row = useRef<HTMLDivElement>(null);
  useCurrentInView(row, active);
  const reduce = Boolean(useReducedMotion());
  useEffect(() => {
    const els = items.filter((i) => i.present).map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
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
  return (
    <nav aria-label="On this page" className="sticky top-[4.75rem] z-30 border-y border-hi/10 bg-page md:top-[5.25rem]">
      <div ref={row} className={cn(WRAP, "no-scrollbar flex gap-5 overflow-x-auto md:gap-7")}>
        {items.map((i) => {
          const body = (
            <>
              <span className={cn(ANTON, "mr-1.5 text-[15px]")}>{i.letter}</span>
              {i.label}
              {!i.data && <span className={cn(MONO, "ml-1.5 text-[9px] font-bold tracking-[0.18em] text-accent/70")}>TBA</span>}
            </>
          );
          if (!i.present)
            return (
              <span key={i.id} aria-disabled="true" className="relative flex shrink-0 items-center py-3.5 text-[14px] font-semibold text-ink/35">
                {body}
              </span>
            );
          return (
            <a
              key={i.id}
              href={`#${i.id}`}
              onClick={(ev) => {
                ev.preventDefault();
                document.getElementById(i.id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
                history.replaceState(history.state, "", `#${i.id}`);
              }}
              aria-current={active === i.id ? "location" : undefined}
              className={cn("tap-44 relative flex shrink-0 items-center py-3.5 text-[14px] font-semibold transition-colors", active === i.id ? "text-accent" : i.data ? "text-ink/70 hover:text-ink" : "text-ink/40 hover:text-ink/70")}
            >
              {body}
              {active === i.id && <motion.span layoutId="season-nav" aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-[#3fcfca]" />}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

// ---- Registration: a bar along the bottom on phones while registration is open (the cover has the button).

function RegisterBar({ e }: { e: HubEvent }) {
  if (e.status !== "registration-open" || !e.registration.url) return null;
  return (
    <div data-bottom-bar className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-hi/10 bg-deep px-4 pt-3 safe-bottom lg:hidden">
      <span className="text-[13px] text-ink/80">{e.registration.closes ? `Closes ${dateRange({ start: e.registration.closes, end: null, yearOnly: false })}` : "Registration open"}</span>
      <a href={e.registration.url} target="_blank" rel="noopener noreferrer" className={cn(BTN_PRIMARY, "min-h-[40px]")}>
        Register
      </a>
    </div>
  );
}

// ---- I. Roll of honour

function RollOfHonour({ series, roll }: { series: SeasonProps["series"]; roll: SeasonProps["roll"] }) {
  const router = useRouter();
  return (
    <div>
      <p className={cn(MONO, "text-[12px] font-bold uppercase tracking-[0.16em] text-ink/60")}>{series.line}</p>
      <div className="relative mt-4">
        {/* Phones: the table scrolls sideways with the season column frozen; the edge fades out. */}
      <div className="no-scrollbar overflow-x-auto [mask-image:linear-gradient(90deg,#000_85%,transparent)] md:[mask-image:none]">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className={cn(MONO, "border-b border-hi/20 text-[10px] font-bold uppercase tracking-[0.18em] text-ink/60")}>
              <th scope="col" className="sticky left-0 z-[1] bg-page py-3 pr-4">Season</th>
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
                className={cn("border-b border-hi/10 transition-colors", r.current ? "bg-surface" : "cursor-pointer hover:bg-hi/[0.04]")}
              >
                <th scope="row" className={cn("sticky left-0 z-[1] py-3.5 pr-4", r.current ? "bg-surface" : "bg-page")}>
                  {r.current ? (
                    <span className={cn(ANTON, "text-[18px] text-accent")}>{r.label}</span>
                  ) : (
                    <Link href={r.href} className={cn(ANTON, "tap-44 text-[18px] text-ink hover:text-accent")}>
                      {r.label}
                    </Link>
                  )}
                </th>
                <td className="py-3.5 pr-4 text-[14px] tabular-nums text-ink/70">{r.year ?? ""}</td>
                {r.cells.map((c, i) => (
                  <td key={i} className="py-3.5 pr-4 text-[15px] font-semibold text-ink">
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
    <Link href={e.href} className={cn("group relative flex min-h-[160px] flex-col justify-end overflow-hidden rounded-[6px] border border-hi/10 p-6 transition hover:border-accent/50", side === "newer" && "md:items-end md:text-right")}>
      {e.poster && <Image src={e.poster} alt="" fill sizes="600px" className="-z-10 object-cover opacity-0 [@media(hover:none)]:hidden transition-opacity duration-500 group-hover:opacity-35" />}
      <span className={LABEL}>{side === "older" ? "← Previous event" : "Next event →"}</span>
      <span className={cn(ANTON, "mt-2 text-[28px] !leading-[1] text-ink group-hover:text-accent md:text-[34px]")}>{e.code}</span>
      <span className="mt-1 text-[14px] text-ink/75">{e.name}</span>
    </Link>
  );
}

function Strip({ title, list, label }: { title: string; list: HubEvent[]; label: (e: HubEvent) => string }) {
  if (!list.length) return null;
  return (
    <div className="mt-12">
      <h3 className={cn(ANTON, "text-[24px] !leading-none text-ink")}>{title}</h3>
      <ul className="no-scrollbar -mx-4 mt-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2">
        {list.map((e) => (
          <li key={e.id} className="w-[200px] shrink-0 snap-start">
            <Link href={e.href} data-cursor="view" className="group block">
              <span data-theme="dark" className="relative block aspect-[4/5] overflow-hidden rounded-[6px] bg-surface-2">
                {e.poster ? (
                  <Image src={e.poster} alt="" fill sizes="200px" placeholder="blur" blurDataURL={BLUR} className="object-cover grayscale transition duration-300 group-hover:scale-105 group-hover:grayscale-0" />
                ) : (
                  <SportIcon aria-hidden sport={sportIcon(e.sport)} strokeWidth={1.2} className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 text-ink/20" />
                )}
                <span className={cn(ANTON, "absolute inset-x-0 bottom-0 bg-[#0b1a18]/85 px-3 py-2 text-[26px] !leading-none text-ink")}>{e.code}</span>
              </span>
              <span className="mt-2 block text-[14px] font-medium text-ink group-hover:text-accent">{label(e)}</span>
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
    <section aria-labelledby="next-season-heading" className={cn(WRAP, "mt-20 md:mt-[120px]")}>
      <div className="group flex flex-col overflow-hidden rounded-[6px] bg-[#efeae0] text-[#14201d] md:flex-row">
        <div className="flex-1 p-7 md:p-10">
          <p className={cn(MONO, "text-[10px] font-bold uppercase tracking-[0.24em] text-[#14201d]/75")}>Admit one · NSU SC · {e.series.code}</p>
          <h2 id="next-season-heading" className={cn(ANTON, "mt-3 text-[40px] !leading-[0.95] text-[#14201d] md:text-[64px]")}>
            Play in the next season
          </h2>
          <p className="mt-3 max-w-lg text-[16px] text-[#14201d]/75">Tell the panel you want in, and they&rsquo;ll let you know when {e.series.name} returns.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={contactAbout(e)} className="inline-flex min-h-[48px] items-center gap-2 rounded-[6px] bg-[#14201d] px-6 text-[15px] font-semibold text-[#efeae0] transition hover:-translate-y-0.5 active:scale-[0.97]">
              Get notified
            </Link>
            <Link href="/contact?topic=trials#contact-form" className="inline-flex min-h-[48px] items-center gap-2 rounded-[6px] border-2 border-[#14201d]/70 px-6 text-[15px] font-semibold transition hover:-translate-y-0.5 hover:border-[#14201d] active:scale-[0.97]">
              Join the club
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="relative flex items-center justify-center border-t-2 border-dashed border-[#14201d]/30 p-6 transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[2deg] motion-reduce:transform-none md:w-48 md:border-l-2 md:border-t-0">
          <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full bg-page md:-left-3 md:top-1/2 md:-translate-y-1/2 md:translate-x-0" />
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
    <header className={cn(WRAP, "pt-10 lg:pt-14")}>
      <div className="rounded-[6px] border border-dashed border-hi/20 bg-surface p-7 md:p-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className={cn(MONO, "flex flex-wrap items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-ink/60")}>
            <Link href="/events" className="tap-44 hover:text-ink">
              Events
            </Link>
            <span aria-hidden>›</span>
            <Link href={`/events/${e.series.slug}`} className="tap-44 hover:text-ink">
              {e.series.name.replace(/^NSU(SC)? /, "")}
            </Link>
          </nav>
          <StatusLight e={{ ...e, archiveOnly: true }} />
        </div>
        <p aria-hidden className={cn(ANTON, "events-stencil mt-8 text-[72px] !leading-[0.86] text-ink/90 md:text-[120px]")}>
          {e.code}
        </p>
        <h1 className={cn(ANTON, "mt-3 text-[28px] !leading-none text-accent md:text-[40px]")}>{e.series.name}</h1>
        <p className={cn(MONO, "mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-bold uppercase tracking-[0.14em] text-ink/70")}>
          <SportIcon aria-hidden sport={sportIcon(e.sport)} strokeWidth={1.75} className="h-4 w-4" />
          {facts.join(" · ")}
        </p>
        <p className="mt-8 max-w-xl text-[18px] leading-relaxed text-ink/80">This season is in our archive, but the full record hasn&rsquo;t been added yet.</p>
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

// ---- The page: A cover · B notes · C numbers · D prize · E results · F awards · G gallery · H honours

function Body(p: SeasonProps & { onGallery: (i: number) => void; show: Record<string, boolean> }) {
  const { e, show } = p;
  const finished = e.status === "finished";
  return (
    <div className={WRAP}>
      {e.status === "live" && (
        <div role="status" className="mt-10 flex items-center gap-3 rounded-[6px] border border-accent/50 px-5 py-4">
          <Radio aria-hidden className="h-5 w-5 text-accent" />
          <span className={cn(ANTON, "text-[24px] text-accent")}>Live now</span>
          <span className="text-[15px] text-ink/80">{dateRange(e)}</span>
        </div>
      )}

      <Section id="notes" letter="B" kicker="Programme notes" title={["Programme", "Notes"]} page={2}>
        <ProgrammeNotes e={e} description={p.description} seriesText={p.seriesText} />
      </Section>

      {show.numbers ? (
        <Section id="numbers" letter="C" kicker="By the numbers" title={["By the", "Numbers"]} page={3}>
          <Numbers stats={p.stats} pending={!finished} />
        </Section>
      ) : (
        <Ghost label="Add teams, players, matches and spectators" />
      )}

      {show.prize ? (
        <Section id="prize" letter="D" kicker="Prize purse" title={["Prize", "Purse"]} page={4}>
          <PrizeVoucher e={e} total={p.prize?.total ?? null} />
        </Section>
      ) : (
        <Ghost label="Add prize money" />
      )}

      {show.results ? (
        <Section id="results" letter="E" kicker="Results" title={finished ? ["Final", "Standings"] : ["The", "Podium"]} page={5}>
          <Results e={e} rows={p.rows} />
        </Section>
      ) : (
        <Ghost label="Add results" />
      )}

      {show.awards ? (
        <Section id="awards" letter="F" kicker="Awards" title={["Individual", "Awards"]} page={6}>
          <Awards e={e} />
        </Section>
      ) : (
        finished && <Ghost label="Add awards" />
      )}

      {show.gallery ? (
        <Section
          id="gallery"
          letter="G"
          kicker="Gallery"
          title={["Contact", "Sheet"]}
          page={7}
          aside={
            <span className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60")}>
              {e.gallery.length} {e.gallery.length === 1 ? "photo" : "photos"}
              <span className="hidden md:inline"> · press G</span>
            </span>
          }
        >
          <ContactSheet e={e} onOpen={p.onGallery} />
        </Section>
      ) : (
        <Ghost label="Add photos" />
      )}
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

  // Upcoming seasons always print C, D and E (as pending); finished seasons only what's on record.
  const finished = e.status === "finished";
  const honours = series.seasons.length > 1 || p.roll.columns.length > 0;
  const show = {
    numbers: p.stats.length > 0 || !finished,
    prize: Boolean(p.prize) || !finished,
    results: p.rows.length > 0 || !finished,
    awards: Boolean(e.bestPlayer),
    gallery: e.gallery.length > 0,
  };
  const nav = useMemo<NavItem[]>(
    () => [
      { id: "cover", letter: "A", label: "Cover", present: true, data: true },
      { id: "notes", letter: "B", label: "Notes", present: true, data: Boolean(p.description || p.seriesText) },
      { id: "numbers", letter: "C", label: "Numbers", present: show.numbers, data: p.stats.length > 0 },
      { id: "prize", letter: "D", label: "Prize", present: show.prize, data: Boolean(p.prize) },
      { id: "results", letter: "E", label: "Results", present: show.results, data: p.rows.length > 0 },
      { id: "awards", letter: "F", label: "Awards", present: show.awards, data: show.awards },
      { id: "gallery", letter: "G", label: "Gallery", present: show.gallery, data: show.gallery },
      { id: "honours", letter: "H", label: "Honours", present: honours, data: p.roll.columns.length > 0 },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [p.description, p.seriesText, p.stats.length, p.prize, p.rows.length, e.bestPlayer, e.gallery.length, honours, finished],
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
        {!p.archive && <Body {...p} onGallery={setPhoto} show={show} />}
        {!p.archive && <RegisterBar e={e} />}

        <div className={WRAP}>
          {honours && (
            <Section id="honours" letter="H" kicker="Roll of honour" title={["Roll of", "Honour"]} page={8}>
              <RollOfHonour series={series} roll={p.roll} />
            </Section>
          )}

          {(p.older || p.newer) && (
            <nav aria-label="More events" className="mt-20 grid gap-3 md:mt-[120px] md:grid-cols-2">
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
