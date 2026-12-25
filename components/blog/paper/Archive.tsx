"use client";

import { AnimatePresence, m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { HRule, Kicker, MONO, Mark, PrintedPhoto, SPOT, Scribble, Sheet, ThickThin, TurnLink } from "@/components/blog/paper/Paper";
import { CATEGORIES, categoryKey, dateline, pageOf, postHref, type GazettePost } from "@/lib/blog";
import { cn } from "@/lib/utils";

export const PER_SHEET = 6;
export type ArchiveState = { cat: string; year: string; sport: string; tag: string; page: number };

const LABEL: Record<string, string> = { "Match report": "Match Reports", Results: "Results", Profiles: "Profiles", "Club news": "Club News", "Behind the scenes": "Behind the Scenes", Announcements: "Announcements" };

export function matchesQuery(p: GazettePost, q: string) {
  const needle = q.trim().toLowerCase();
  return !needle || `${p.title} ${p.standfirst} ${p.paragraphs.join(" ")} ${p.tags.join(" ")} ${p.sport ?? ""}`.toLowerCase().includes(needle);
}

export function filterArchive(posts: GazettePost[], s: ArchiveState, q: string) {
  return posts.filter(
    (p) =>
      (!s.cat || categoryKey(p.category) === s.cat) &&
      (!s.year || p.date.startsWith(s.year)) &&
      (!s.sport || p.sport?.toLowerCase() === s.sport.toLowerCase()) &&
      (!s.tag || p.tags.some((t) => t.toLowerCase() === s.tag.toLowerCase())) &&
      matchesQuery(p, q),
  );
}

/** Sheet numbers: the front page is page 1, the archive sheets are 2, 3, … */
export const sheetCount = (n: number) => Math.max(1, Math.ceil(n / PER_SHEET));

// A sentence from the story that contains the search, when the headline and deck don't.
function snippet(p: GazettePost, q: string): string | null {
  const needle = q.trim().toLowerCase();
  if (!needle || `${p.title} ${p.standfirst}`.toLowerCase().includes(needle)) return null;
  const para = p.paragraphs.find((x) => x.toLowerCase().includes(needle));
  if (!para) return null;
  const at = para.toLowerCase().indexOf(needle);
  const start = Math.max(0, para.lastIndexOf(" ", Math.max(0, at - 60)));
  return `${start > 0 ? "…" : ""}${para.slice(start, at + needle.length + 80).trim()}…`;
}

/** One story on an archive sheet (the admin's live card shows it on its own). */
export function Story({ post, index, q }: { post: GazettePost; index: number; q: string }) {
  const extra = snippet(post, q);
  return (
    <article className="group mb-6 flow-root break-inside-avoid border-b border-[#0b2524]/25 pb-6">
      <Kicker className="text-[10px]">{post.sport && post.sport !== "Club" ? `${post.category} · ${post.sport}` : post.category}</Kicker>
      <TurnLink href={postHref(post)} story className="mt-2 block focus-visible:outline-none">
        <h3 className="text-[22px] !leading-[1.1] text-[#0b2524] [text-wrap:balance]">
          <Mark text={post.title} q={q} />
        </h3>
        <Scribble />
      </TurnLink>
      {post.cover && index % 2 === 0 && (
        <TurnLink href={postHref(post)} tabIndex={-1} aria-hidden className="float-right mb-1 ml-3 mt-2 block w-[38%]">
          <PrintedPhoto src={post.cover} sizes="160px" className="aspect-[4/3]" />
        </TurnLink>
      )}
      <p className="mt-2 text-[15px] leading-snug text-[#0b2524]/85">
        <Mark text={post.standfirst} q={q} />
      </p>
      {extra && (
        <p className="mt-2 text-[14px] italic leading-snug text-[#0b2524]/75">
          <Mark text={extra} q={q} />
        </p>
      )}
      <p className={cn(MONO, "mt-3 flex items-center justify-between gap-2 text-[10px] font-normal text-[#0b2524]/65")}>
        <time dateTime={post.date}>{dateline(post.date)}</time>
        <span>P.{pageOf(index)}</span>
      </p>
    </article>
  );
}

function IndexLink({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={cn(MONO, "tap-44 group relative shrink-0 px-2 py-2 text-[11px]", active ? "text-[#006663]" : "hover:text-[#006663]")}>
      {children}
      <span aria-hidden className={cn("absolute inset-x-2 bottom-1 h-px origin-left bg-[#006663] transition-transform duration-200", active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
    </button>
  );
}

// Page 2 onward: the back issues on a second sheet, filtered like a newspaper index and
// paged sheet by sheet (?page=2, 3…), each turn sliding the old sheet off to the left.
export function Archive({ posts, q, state, onState, direction }: { posts: GazettePost[]; q: string; state: ArchiveState; onState: (next: Partial<ArchiveState>) => void; direction: number }) {
  const reduce = Boolean(useReducedMotion());
  const filtered = filterArchive(posts, state, q);
  const pages = sheetCount(filtered.length);
  const page = Math.min(Math.max(state.page, 2), pages + 1);
  const visible = filtered.slice((page - 2) * PER_SHEET, (page - 1) * PER_SHEET);
  const years = Array.from(new Set(posts.map((p) => p.date.slice(0, 4)))).sort().reverse();
  const cats = CATEGORIES.filter((c) => posts.some((p) => p.category === c));
  const indexOf = (p: GazettePost) => posts.findIndex((x) => x.id === p.id);
  const go = (n: number) => {
    onState({ page: n });
    document.getElementById("archive")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <section id="archive" aria-labelledby="archive-heading" className="mt-12 scroll-mt-28 [@media(max-height:31rem)]:scroll-mt-0">
      <Sheet onView rotate={0.2} className="gz-archive">
        <div className={cn(MONO, "flex flex-wrap items-center justify-between gap-2 text-[10px] font-normal")}>
          <span>The NSU SC Gazette · Archive · Page {page}</span>
          <span>
            {filtered.length} {filtered.length === 1 ? "story" : "stories"}
          </span>
        </div>
        <HRule className="mt-2" />

        <ThickThin className="mt-8" />
        <h2 id="archive-heading" className="py-3 text-center text-[40px] md:text-[56px]">
          Back issues
        </h2>
        <ThickThin flip />

        <nav aria-label="Filter the back issues" className="no-scrollbar -mx-2 mt-2 flex items-center overflow-x-auto">
          <IndexLink active={!state.cat} onClick={() => onState({ cat: "", page: 2 })}>
            All
          </IndexLink>
          {cats.map((c) => (
            <IndexLink key={c} active={state.cat === categoryKey(c)} onClick={() => onState({ cat: state.cat === categoryKey(c) ? "" : categoryKey(c), page: 2 })}>
              {LABEL[c] ?? c}
            </IndexLink>
          ))}
          <span aria-hidden className="mx-2 h-4 w-px shrink-0 bg-[#0b2524]/40" />
          {years.map((y) => (
            <IndexLink key={y} active={state.year === y} onClick={() => onState({ year: state.year === y ? "" : y, page: 2 })}>
              {y}
            </IndexLink>
          ))}
        </nav>
        {(state.sport || state.tag || q.trim()) && (
          <p className={cn(MONO, "mt-1 text-[11px] font-normal")}>
            Filed under {[state.sport, state.tag && `#${state.tag}`, q.trim() && `“${q.trim()}”`].filter(Boolean).join(" · ")}{" "}
            {(state.sport || state.tag) && (
              <button type="button" onClick={() => onState({ sport: "", tag: "", page: 2 })} className={cn(SPOT, "font-bold hover:underline")}>
                × clear
              </button>
            )}
          </p>
        )}
        <HRule className="mt-2" />

        <div className="mt-8" style={{ perspective: 1600 }}>
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={`${page}|${state.cat}|${state.year}|${state.sport}|${state.tag}`}
              custom={direction}
              variants={{
                enter: (d: number) => (reduce ? { opacity: 0 } : { x: d >= 0 ? 80 : -80, rotateY: d >= 0 ? -8 : 8, opacity: 0 }),
                center: { x: 0, rotateY: 0, opacity: 1, transition: { duration: reduce ? 0.15 : 0.45, ease: [0.25, 0.7, 0.25, 1] } },
                exit: (d: number) => (reduce ? { opacity: 0, transition: { duration: 0.1 } } : { x: d >= 0 ? -80 : 80, rotateY: d >= 0 ? 8 : -8, opacity: 0, transition: { duration: 0.3 } }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
            >
              {visible.length === 0 ? (
                <p className="py-10 text-center font-[family-name:var(--font-head)] text-[22px] italic">{q.trim() ? `No story mentions “${q.trim()}”.` : "No stories filed here yet."}</p>
              ) : (
                <div className="gap-10 [column-rule:1px_solid_rgba(11,37,36,0.25)] md:columns-2 lg:columns-3">
                  {visible.map((p) => (
                    <Story key={p.id} post={p} index={indexOf(p)} q={q} />
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* "← Page 1 · 2 · 3 →": page 1 is the front page. */}
        <nav aria-label="Pages" className={cn(MONO, "mt-6 flex flex-wrap items-center justify-center gap-x-1 gap-y-2 border-t border-[#0b2524]/40 pt-4 text-[12px]")}>
          <button type="button" onClick={() => (page > 2 ? go(page - 1) : window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }))} className="tap-44 px-2 py-1 hover:text-[#006663]" aria-label="Previous page">
            ←
          </button>
          <span>Page</span>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })} className="tap-44 px-1.5 py-1 hover:text-[#006663]" aria-label="Page 1, the front page">
            1
          </button>
          {Array.from({ length: pages }, (_, i) => i + 2).map((n) => (
            <span key={n} className="flex items-center">
              <span aria-hidden>·</span>
              <button type="button" onClick={() => go(n)} aria-current={n === page ? "page" : undefined} className={cn("tap-44 px-1.5 py-1", n === page ? "text-[#006663] underline underline-offset-4" : "hover:text-[#006663]")}>
                {n}
              </button>
            </span>
          ))}
          <button type="button" onClick={() => page <= pages && go(page + 1)} disabled={page > pages} className="tap-44 px-2 py-1 hover:text-[#006663] disabled:opacity-30" aria-label="Next page">
            →
          </button>
        </nav>
      </Sheet>
    </section>
  );
}
