"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m as motion, type Variants } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowRight, Search, X } from "lucide-react";
import { DoubleRule, HRule, Kicker, Label, MONO, Mark, PrintedPhoto, SPOT, Scribble, Sheet, ThickThin, TurnLink, VRule } from "@/components/blog/paper/Paper";
import { CATEGORIES, categoryKey, dateline, newsDate, openingWords, pageOf, postHref, shortDate, type Category, type GazettePost } from "@/lib/blog";
import { cn } from "@/lib/utils";

export type ResultGroup = { id: string; event: string; href: string; lines: { category: string | null; names: string }[] };
export type Fixture = { name: string; href: string; date: string | null };
export type Weather = { temp: number; word: string } | null;

const SECTIONS: { label: string; cat: Category | null }[] = [
  { label: "Match Reports", cat: "Match report" },
  { label: "Results", cat: "Results" },
  { label: "Profiles", cat: "Profiles" },
  { label: "Club News", cat: "Club news" },
  { label: "Behind the Scenes", cat: "Behind the scenes" },
];

const CLASSIFIEDS = [
  { head: "Wanted", text: "Players for women's cricket. Trials soon. Apply at the club.", cta: "Join", href: "/contact?topic=trials&squad=Cricket%20Female#contact-form" },
  { head: "Notice", text: "Panel elections held every year. Ask the panel.", cta: "Contact", href: "/contact?topic=other&to=Panel#contact-form" },
  { head: "Sponsors welcome", text: "Back the next tournament.", cta: "Partner with us", href: "/contact?topic=partnership#contact-form" },
  { head: "Photographers", text: "Shot an event? Send us your photos.", cta: "Share", href: "/contact?topic=events#contact-form" },
];

// Masthead letters print in one by one, 20 ms apart, with a 1px ink-press jitter.
const press: Variants = {
  hidden: { opacity: 0, y: -1 },
  shown: (i: number) => ({ opacity: 1, y: [1.2, -0.8, 0], transition: { delay: 0.35 + i * 0.02, duration: 0.22 } }),
};

const sectionLabel = (p: GazettePost) => (p.sport && p.sport !== "Club" ? `${p.category} · ${p.sport}` : p.category);

// ---- Masthead

function Ear({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("border border-[#0b2524] px-3 py-2 text-center", className)}>{children}</div>;
}

function Masthead({ count, volume, weather, fixture, logo }: { count: number; volume: number; weather: Weather; fixture: Fixture | null; logo: string | null }) {
  const reduce = Boolean(useReducedMotion());
  const [today, setToday] = useState("");
  useEffect(() => setToday(newsDate(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }))), []);
  const title = "The NSU SC Gazette";

  const left = fixture ? (
    <>
      <span className={cn(MONO, "block text-[10px]")}>Match of the week</span>
      <Link href={fixture.href} className="mt-1 block font-[family-name:var(--font-head)] text-[14px] font-bold leading-tight hover:underline">
        {fixture.name}
      </Link>
      {fixture.date && <span className={cn(MONO, "mt-1 block text-[10px] text-[#0b2524]/70")}>{dateline(fixture.date)}</span>}
    </>
  ) : (
    <>
      <span className={cn(MONO, "block text-[10px]")}>Weather at NSU</span>
      {weather ? (
        <span data-weather className="mt-1 block font-[family-name:var(--font-head)] text-[22px] font-black leading-none">
          {weather.temp}°C <span className="text-[15px] font-bold italic">{weather.word}</span>
        </span>
      ) : (
        <span className="mt-1 block font-[family-name:var(--font-head)] text-[15px] italic">Bashundhara, Dhaka</span>
      )}
    </>
  );
  const right = (
    <div className="flex items-center justify-center gap-2">
      {logo && (
        <span className="relative h-8 w-8 shrink-0 grayscale">
          <Image src={logo} alt="" fill sizes="32px" className="object-contain" />
        </span>
      )}
      <span className={cn(MONO, "text-left text-[10px] leading-snug")}>
        Price: free
        <br />
        for NSUers
      </span>
    </div>
  );

  return (
    <header>
      <div className="grid items-center gap-4 md:grid-cols-[130px_minmax(0,1fr)_130px] xl:grid-cols-[160px_minmax(0,1fr)_160px]">
        <Ear className="hidden md:block">{left}</Ear>
        {/* The nameplate fills its column: sized to the column's width (it sets about 8.2em wide). */}
        <div className="text-center [container-type:inline-size]">
          <h1 className="gz-mast text-[#0b2524]">
            <span className="sr-only">{title}</span>
            <span aria-hidden className="whitespace-nowrap">
              {Array.from(title).map((ch, i) => (
                <motion.span key={i} custom={i} initial={false} variants={reduce ? undefined : press} className="inline-block">
                  {ch === " " ? " " : ch}
                </motion.span>
              ))}
            </span>
          </h1>
          <HRule weight={2} delay={0.5} className="mx-auto mt-1 w-[min(520px,70%)] text-[#006663]" />
        </div>
        <Ear className="hidden md:block">{right}</Ear>
      </div>
      {/* Phones: the ears as one line under the nameplate. */}
      <div className={cn(MONO, "mt-3 flex items-center justify-between gap-3 text-[10px] md:hidden")}>
        <span data-weather>{fixture ? `Match of the week: ${fixture.name}` : weather ? `NSU ${weather.temp}°C · ${weather.word}` : "Bashundhara, Dhaka"}</span>
        <span>Free for NSUers</span>
      </div>

      <DoubleRule className="mt-4" delay={0.2} />
      <p className={cn(MONO, "flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-[11px]")}>
        <span>Vol. {volume}</span>
        <span aria-hidden>·</span>
        <span>No. {count}</span>
        <span aria-hidden>·</span>
        <span>Dhaka</span>
        <span aria-hidden>·</span>
        <time suppressHydrationWarning>{today || " "}</time>
        <span aria-hidden>·</span>
        <motion.span
          initial={false}
          animate={{ scale: 1, rotate: -3, opacity: 1 }}
          transition={{ delay: 1, type: "spring", stiffness: 300, damping: 14 }}
          className="inline-block border-2 border-[#006663] px-1.5 py-0.5 text-[#006663]"
        >
          Late edition
        </motion.span>
      </p>
      <DoubleRule delay={0.3} />
    </header>
  );
}

// ---- Section index with the inline search line

function SectionIndex({ counts, q, onQ, onSection, matches }: { counts: Record<string, number>; q: string; onQ: (q: string) => void; onSection: (cat: string | null) => void; matches: number }) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (e.key !== "/" || (t instanceof Element && t.closest("input, textarea, select"))) return;
      e.preventDefault();
      setOpen(true);
      window.setTimeout(() => input.current?.focus(), 30);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const link = (key: string, label: string, onClick: () => void) => (
    <button key={key} type="button" onClick={onClick} className={cn(MONO, "tap-44 group relative shrink-0 px-2 py-2 text-[11px] hover:text-[#006663]")}>
      {label}
      <span aria-hidden className="absolute inset-x-2 bottom-1 h-px origin-left scale-x-0 bg-[#006663] transition-transform duration-200 group-hover:scale-x-100" />
    </button>
  );
  return (
    <div>
      <nav aria-label="Sections" className="flex items-center justify-between gap-2">
        <div className="no-scrollbar -mx-2 flex min-w-0 overflow-x-auto">
          {link("front", "Front Page", () => window.scrollTo({ top: 0, behavior: "smooth" }))}
          {SECTIONS.filter((s) => s.cat && counts[s.cat]).map((s) => link(s.label, s.label, () => onSection(categoryKey(s.cat!))))}
          {link("archive", "Archive", () => onSection(null))}
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="gazette-search"
          aria-label={open ? "Close search" : "Search the Gazette"}
          aria-keyshortcuts="/"
          onClick={() => {
            if (open) onQ("");
            setOpen((o) => !o);
            window.setTimeout(() => input.current?.focus(), 30);
          }}
          className="flex h-9 w-9 shrink-0 items-center justify-center hover:text-[#006663]"
        >
          {open ? <X aria-hidden className="h-4 w-4" /> : <Search aria-hidden className="h-4 w-4" />}
        </button>
      </nav>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id="gazette-search" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
            <label className="flex items-baseline gap-3 pb-2 pt-1">
              <span className={cn(MONO, "shrink-0 text-[11px]")}>Search:</span>
              <input
                ref={input}
                type="search"
                value={q}
                onChange={(e) => onQ(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && (onQ(""), setOpen(false))}
                placeholder="a name, a team, a tournament…"
                className="w-full border-0 border-b border-dashed border-[#0b2524]/60 bg-transparent px-0 py-1 font-[family-name:var(--font-head)] text-[18px] italic text-[#0b2524] placeholder:text-[#0b2524]/40 focus:border-solid focus:border-[#006663] focus:outline-none focus:ring-0 [&::-webkit-search-cancel-button]:hidden"
              />
            </label>
            {q.trim() && (
              <p aria-live="polite" className={cn(MONO, "pb-2 text-[11px] text-[#0b2524]/75")}>
                {matches === 0 ? `No story mentions “${q.trim()}”.` : `${matches} ${matches === 1 ? "story" : "stories"} in the archive below`}{" "}
                {matches > 0 && (
                  <a href="#archive" className={cn(SPOT, "hover:underline")}>
                    ↓ Read them
                  </a>
                )}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <HRule />
    </div>
  );
}

// ---- Stories

function Headline({ post, className, as: Tag = "h2", q = "" }: { post: GazettePost; className?: string; as?: "h2" | "h3"; q?: string }) {
  return (
    <TurnLink href={postHref(post)} story className="block focus-visible:outline-none">
      <Tag className={cn("text-[#0b2524] [text-wrap:balance]", className)}>
        <Mark text={post.title} q={q} />
      </Tag>
      <Scribble />
    </TurnLink>
  );
}

function Continued({ post, index, label = "Continued on Page" }: { post: GazettePost; index: number; label?: string }) {
  return (
    <TurnLink href={postHref(post)} className={cn(MONO, SPOT, "tap-44 group/c inline-flex items-center gap-1 whitespace-nowrap text-[11px] hover:underline")}>
      {label} {pageOf(index)}
      <ArrowRight aria-hidden className="h-3 w-3 transition-transform group-hover/c:translate-x-0.5" />
    </TurnLink>
  );
}

function Caption({ post }: { post: GazettePost }) {
  return (
    <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <span className="font-[family-name:var(--font-head)] text-[14px] italic text-[#0b2524]/85">{post.coverCaption ?? post.title}</span>
      <span className={cn(MONO, "ml-auto text-[10px] font-normal text-[#0b2524]/65")}>Photo: {post.coverCredit}</span>
    </figcaption>
  );
}

function Lead({ post }: { post: GazettePost }) {
  const text = openingWords(post, 150);
  return (
    <article className="group">
      <Kicker>{sectionLabel(post)}</Kicker>
      <div className="mt-3">
        <Headline post={post} className="text-[38px] !leading-[1.04] md:text-[54px] xl:text-[64px]" />
      </div>
      <p className="mt-4 font-[family-name:var(--font-head)] text-[20px] italic leading-[1.35] text-[#0b2524]/85 md:text-[24px]">{post.standfirst}</p>
      <p className={cn(MONO, "mt-4 text-[11px]")}>
        By {post.author.name} · Dhaka, {shortDate(post.date)}
      </p>
      {post.cover && (
        <figure className="mt-5">
          <TurnLink href={postHref(post)} tabIndex={-1} aria-hidden className="block">
            <PrintedPhoto src={post.cover} sizes="(min-width: 1280px) 820px, (min-width: 768px) 100vw, calc(100vw - 56px)" className="aspect-[16/9]" />
          </TurnLink>
          <Caption post={post} />
        </figure>
      )}
      <div className="gz-columns mt-5 md:columns-2">
        {text.map((para, i) => (
          <p key={i} className={cn("gz-copy", i === 0 && "gz-first")}>
            {i === 0 && <span className="gz-dateline">Dhaka: </span>}
            {para}
          </p>
        ))}
        <p className="mt-3 [text-indent:0]">
          <Continued post={post} index={0} />
        </p>
      </div>
    </article>
  );
}

function Second({ post, index }: { post: GazettePost; index: number }) {
  const text = openingWords(post, 80);
  return (
    <article className="group flow-root">
      <Kicker>{sectionLabel(post)}</Kicker>
      <div className="mt-2">
        <Headline post={post} as="h3" className="text-[26px] !leading-[1.08] md:text-[28px]" />
      </div>
      {post.cover && (
        <TurnLink href={postHref(post)} tabIndex={-1} aria-hidden className="float-right mb-2 ml-3 mt-3 block w-[42%]">
          <PrintedPhoto src={post.cover} sizes="200px" className="aspect-square" />
        </TurnLink>
      )}
      <div className="mt-3">
        {text.map((para, i) => (
          <p key={i} className={cn("gz-copy text-[15px]", i === 0 && "[text-indent:0]")}>
            {para}
          </p>
        ))}
      </div>
      <p className="mt-2">
        <Continued post={post} index={index} label="Continued on P." />
      </p>
    </article>
  );
}

function InsideToday({ posts }: { posts: GazettePost[] }) {
  const list = posts.slice(1, 6);
  if (list.length === 0) return null;
  return (
    <section aria-labelledby="inside-heading" className="border border-[#0b2524] p-4">
      <Label id="inside-heading">Inside today</Label>
      <DoubleRule className="mt-2" />
      <ol className="mt-2">
        {list.map((p, i) => (
          <li key={p.id} className="border-b border-[#0b2524]/20 last:border-0">
            <TurnLink href={postHref(p)} story className="group grid grid-cols-[3.2rem_minmax(0,1fr)] gap-2 py-2">
              <span className={cn(MONO, SPOT, "pt-0.5 text-[11px]")}>P.{pageOf(i + 1)}</span>
              <span>
                <span className={cn(MONO, "block text-[10px] text-[#0b2524]/65")}>{p.category}</span>
                <span className="block font-[family-name:var(--font-head)] text-[15px] font-bold leading-snug group-hover:text-[#006663]">{p.title}</span>
              </span>
            </TurnLink>
          </li>
        ))}
      </ol>
      {posts.length > 6 && (
        <a href="#archive" className={cn(MONO, SPOT, "tap-44 mt-2 inline-block text-[11px] hover:underline")}>
          More in the archive ↓
        </a>
      )}
    </section>
  );
}

function Scoreboard({ results }: { results: ResultGroup[] }) {
  if (results.length === 0) return null;
  return (
    <section aria-labelledby="scoreboard-heading" className="border border-[#0b2524] p-4">
      <Label id="scoreboard-heading">Scoreboard</Label>
      <DoubleRule className="mt-2" />
      {results.map((group) => (
        <table key={group.id} className="mt-3 w-full border-collapse font-[family-name:var(--font-type)] text-[12px] leading-snug">
          <caption className="text-left">
            <Link href={group.href} className="tap-44 font-bold uppercase tracking-[0.06em] hover:text-[#006663] hover:underline">
              {group.event}
            </Link>
          </caption>
          <tbody>
            {group.lines.map((line, i) => (
              <tr key={i} className="border-b border-dotted border-[#0b2524]/40 align-top">
                <th scope="row" className="py-1.5 pr-2 text-left font-normal text-[#0b2524]/75">
                  {line.category ?? "Champions"}
                </th>
                <td className="py-1.5 text-right font-bold">{line.names}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </section>
  );
}

function BelowFold({ post, index }: { post: GazettePost; index: number }) {
  return (
    <article className="group">
      <Kicker className="text-[10px]">{post.category}</Kicker>
      <div className="mt-2">
        <Headline post={post} as="h3" className="text-[22px] !leading-[1.1] md:text-[24px]" />
      </div>
      <p className="mt-2 line-clamp-2 text-[15px] leading-snug text-[#0b2524]/85">{post.standfirst}</p>
      <p className={cn(MONO, "mt-2 flex items-center justify-between gap-2 text-[10px] font-normal text-[#0b2524]/65")}>
        <time dateTime={post.date}>{dateline(post.date)}</time>
        <span>P.{pageOf(index)}</span>
      </p>
    </article>
  );
}

// A row of three stories with column rules between them.
function Row({ posts, offset }: { posts: GazettePost[]; offset: number }) {
  if (posts.length === 0) return null;
  return (
    <div className="grid gap-8 md:grid-cols-3 md:gap-0">
      {posts.map((p, i) => (
        <div key={p.id} className={cn("relative", i > 0 && "md:pl-6", i < posts.length - 1 && "md:pr-6")}>
          {i > 0 && <VRule className="hidden md:block" delay={0.1 * i} />}
          <BelowFold post={p} index={offset + i} />
        </div>
      ))}
    </div>
  );
}

function PullQuote({ post, index }: { post: GazettePost; index: number }) {
  if (!post.quote) return null;
  return (
    <figure className="my-10">
      <ThickThin />
      <blockquote className="px-2 py-6 text-center font-[family-name:var(--font-head)] text-[28px] italic leading-[1.2] md:px-16 md:text-[40px]">“{post.quote}”</blockquote>
      <figcaption className={cn(MONO, "pb-3 text-center text-[10px] font-normal")}>
        From{" "}
        <TurnLink href={postHref(post)} className={cn(SPOT, "tap-44 font-bold hover:underline")}>
          {post.title}
        </TurnLink>
        , page {pageOf(index)}
      </figcaption>
      <ThickThin flip />
    </figure>
  );
}

function Classifieds() {
  return (
    <section aria-labelledby="classifieds-heading" className="mt-12">
      <ThickThin />
      <Label id="classifieds-heading" className="py-2 text-center">
        Classifieds
      </Label>
      <HRule />
      <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {CLASSIFIEDS.map((ad) => (
          <li key={ad.head}>
            <Link href={ad.href} className="group flex h-full flex-col border border-[#0b2524]/45 p-3 font-[family-name:var(--font-type)] text-[12px] leading-snug transition-colors hover:border-[#0b2524] hover:bg-[#0b2524]/[0.03]">
              <span className="font-bold uppercase tracking-[0.08em]">{ad.head}:</span>
              <span className="mt-1 flex-1">{ad.text}</span>
              <span className={cn(SPOT, "mt-2 inline-flex items-center gap-1 font-bold uppercase tracking-[0.08em]")}>
                → {ad.cta}
                <ArrowRight aria-hidden className="h-3 w-3 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---- The front page

export function FrontPage({
  posts,
  results,
  weather,
  fixture,
  logo,
  volume,
  q,
  onQ,
  onSection,
  matches,
}: {
  posts: GazettePost[];
  results: ResultGroup[];
  weather: Weather;
  fixture: Fixture | null;
  logo: string | null;
  volume: number;
  q: string;
  onQ: (q: string) => void;
  onSection: (cat: string | null) => void;
  matches: number;
}) {
  const [lead, second] = posts;
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, posts.filter((p) => p.category === c).length]));
  const row1 = posts.slice(2, 5);
  const row2 = posts.slice(5, 8);
  const quoted = [lead, ...posts.slice(1)].findIndex((p) => p?.quote);

  return (
    <Sheet aria-label="The NSU SC Gazette, front page" className="gz-front">
      <Masthead count={posts.length} volume={volume} weather={weather} fixture={fixture} logo={logo} />
      <SectionIndex counts={counts} q={q} onQ={onQ} onSection={onSection} matches={matches} />

      {lead ? (
        <>
          {/* Above the fold: the lead across four columns, the rail across two. */}
          <div className="mt-6 grid gap-10 lg:grid-cols-6 lg:gap-0">
            <div className="lg:col-span-4 lg:pr-8">
              <Lead post={lead} />
            </div>
            <aside aria-label="Also in this edition" className="relative flex flex-col gap-8 lg:col-span-2 lg:pl-8">
              <VRule className="hidden lg:block" delay={0.4} />
              <InsideToday posts={posts} />
              {second && (
                <div className="order-3 lg:order-none">
                  <Second post={second} index={1} />
                </div>
              )}
              <Scoreboard results={results} />
            </aside>
          </div>

          {/* The fold of the broadsheet. */}
          <div aria-hidden className="gz-fold my-10 max-lg:my-8 max-lg:!bg-none max-lg:h-px max-lg:!bg-[#0b2524]/20" />

          <Row posts={row1} offset={2} />
          {quoted >= 0 && row1.length > 0 && <PullQuote post={posts[quoted]} index={quoted} />}
          <Row posts={row2} offset={5} />
        </>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-6">
          <div className="lg:col-span-4">
            <Kicker>Today&rsquo;s edition</Kicker>
            <p className="mt-3 font-[family-name:var(--font-head)] text-[36px] font-black leading-[1.05] md:text-[52px]">The first stories are being written.</p>
            <p className="mt-3 font-[family-name:var(--font-head)] text-[20px] italic">Match reports, results and profiles from NSU Games &amp; Sports Club will be printed here.</p>
          </div>
          <div className="lg:col-span-2">
            <Scoreboard results={results} />
          </div>
        </div>
      )}

      <Classifieds />
    </Sheet>
  );
}
