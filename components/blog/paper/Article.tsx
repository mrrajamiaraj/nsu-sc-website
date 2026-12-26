"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowLeft, Check, X } from "lucide-react";
import { DoubleRule, HRule, Kicker, Label, MONO, PrintedPhoto, SPOT, Scribble, Sheet, ThickThin, TurnLink, VRule } from "@/components/blog/paper/Paper";
import { categoryKey, dateline, newsDate, pageOf, postHref, type GazettePost } from "@/lib/blog";
import { cn } from "@/lib/utils";
import { copyText } from "@/lib/clipboard";
import { giveFocusBack, openedBy, useBackCloses, useLockPage } from "@/lib/popup";

export type Fact = { label: string; value: string; href?: string };
export type ResultRow = { category: string | null; champion: string; runnerUp: string | null };

function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useLockPage(true);
  useBackCloses(true, onClose);
  useEffect(() => {
    const from = openedBy();
    close.current?.focus();
    return () => giveFocusBack(from);
  }, []);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Photo" onKeyDown={(e) => (e.key === "Escape" || e.key === "Tab") && (e.preventDefault(), e.key === "Escape" && onClose())} className="fixed inset-0 z-[170] flex flex-col bg-[#050f0e]/95">
      <div className="flex justify-end p-3">
        <button ref={close} type="button" onClick={onClose} aria-label="Close photo" className="flex h-10 w-10 items-center justify-center text-[#f5f1e8] hover:bg-white/10">
          <X aria-hidden className="h-5 w-5" />
        </button>
      </div>
      <div className="relative min-h-0 flex-1" onClick={onClose}>
        <Image src={src} alt={alt} fill sizes="100vw" className="object-contain" />
      </div>
    </div>,
    document.body,
  );
}

function useCopied() {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(async (text: string) => {
    try {
      if (!(await copyText(text))) throw new Error("copy failed");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  }, []);
  return { copied, copy };
}

// The body: printed HTML. Photos in it open full size on click or Enter.
function Body({ html, onImage }: { html: string; onImage: (src: string, alt: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const off: (() => void)[] = [];
    root.querySelectorAll<HTMLImageElement>("img:not([data-thumb])").forEach((img) => {
      img.dataset.cursor = "view";
      img.tabIndex = 0;
      const open = () => onImage(img.src, img.alt);
      const key = (e: KeyboardEvent) => e.key === "Enter" && open();
      img.addEventListener("click", open);
      img.addEventListener("keydown", key);
      off.push(() => (img.removeEventListener("click", open), img.removeEventListener("keydown", key)));
    });
    return () => off.forEach((f) => f());
  }, [html, onImage]);
  return <div ref={ref} className="gz-body" dangerouslySetInnerHTML={{ __html: html }} />;
}

function Results({ code, rows }: { code: string; rows: ResultRow[] }) {
  return (
    <div className="gz-results not-prose mt-8">
      <p className="gz-results-title">The results · {code}</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Champions</th>
            <th scope="col">Runners-up</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td>{r.category ?? ""}</td>
              <td>{r.champion}</td>
              <td>{r.runnerUp ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// "Send congrats": one per visitor, as a line of type. Hidden until the count table exists.
function Clap({ id, initial }: { id: string; initial: number | null }) {
  const reduce = Boolean(useReducedMotion());
  const [count, setCount] = useState(initial);
  const [sent, setSent] = useState(false);
  const key = `clap-${id}`;
  useEffect(() => {
    try {
      setSent(window.localStorage.getItem(key) === "1");
    } catch {
      /* storage blocked */
    }
  }, [key]);
  if (count === null) return null;
  const send = async () => {
    if (sent) return;
    setSent(true);
    setCount((c) => (c ?? 0) + 1);
    try {
      window.localStorage.setItem(key, "1");
    } catch {
      /* storage blocked */
    }
    const res = await fetch(`/api/blog/${id}/clap`, { method: "POST" }).catch(() => null);
    const data = res && res.ok ? ((await res.json()) as { count: number }) : null;
    if (data) setCount(data.count);
  };
  return (
    <p className={cn(MONO, "text-[11px]")}>
      <button type="button" onClick={send} disabled={sent} aria-pressed={sent} className={cn(SPOT, "tap-44 font-bold hover:underline disabled:no-underline")}>
        <motion.span key={String(sent)} initial={sent && !reduce ? { scale: 1.3 } : false} animate={{ scale: 1 }} className="inline-block">
          {sent ? (
            <>
              <Check aria-hidden className="mr-1 inline h-3 w-3 align-[-1px]" strokeWidth={2.5} />
              Congrats sent
            </>
          ) : (
            "Send congrats"
          )}
        </motion.span>
      </button>{" "}
      <span aria-live="polite" className="font-normal">
        ({count})
      </span>
    </p>
  );
}

function ShareLine({ title }: { title: string }) {
  const { copied, copy } = useCopied();
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.href.split("#")[0]), []);
  return (
    <p className={cn(MONO, "flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]")}>
      <span>Share:</span>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className={cn(SPOT, "tap-44 hover:underline")}>
        Facebook
      </a>
      <span aria-hidden>·</span>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer" className={cn(SPOT, "tap-44 hover:underline")}>
        WhatsApp
      </a>
      <span aria-hidden>·</span>
      <button type="button" onClick={() => copy(url)} aria-live="polite" className={cn(SPOT, "tap-44 uppercase hover:underline")}>
        {copied ? (
          <>
            Link copied
            <Check aria-hidden className="ml-1 inline h-3 w-3 align-[-1px]" strokeWidth={2.5} />
          </>
        ) : (
          "Copy link"
        )}
      </button>
    </p>
  );
}

function FactFile({ facts }: { facts: Fact[] }) {
  if (facts.length === 0) return null;
  return (
    <aside aria-labelledby="fact-file" className="mt-10 border border-[#0b2524] p-[16px] md:p-5">
      <Label id="fact-file">Fact file</Label>
      <DoubleRule className="mt-2" />
      <dl className="mt-2 grid grid-cols-[min(7.5rem,52%)_minmax(0,1fr)] [overflow-wrap:anywhere] font-[family-name:var(--font-type)] text-[12px] leading-snug">
        {facts.map((f, i) => (
          <div key={i} className="contents">
            <dt className="border-b border-dotted border-[#0b2524]/40 py-2 pr-[12px] uppercase tracking-[0.08em] text-[#0b2524]/70">{f.label}</dt>
            <dd className="border-b border-dotted border-[#0b2524]/40 py-2 font-bold">
              {f.href ? (
                <Link href={f.href} className={cn(SPOT, "tap-44 hover:underline")}>
                  {f.value} →
                </Link>
              ) : (
                f.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

function More({ posts, indexOf }: { posts: GazettePost[]; indexOf: (p: GazettePost) => number }) {
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby="more-heading" className="mt-14">
      <ThickThin />
      <h2 id="more-heading" className="py-3 text-center text-[30px] md:text-[38px]">
        More from the Gazette
      </h2>
      <HRule />
      <div className="mt-6 grid gap-8 md:grid-cols-3 md:gap-0">
        {posts.map((p, i) => (
          <article key={p.id} className={cn("group relative", i > 0 && "md:pl-6", i < posts.length - 1 && "md:pr-6")}>
            {i > 0 && <VRule className="hidden md:block" delay={0.1 * i} />}
            <Kicker className="text-[10px]">{p.category}</Kicker>
            {p.cover && (
              <TurnLink href={postHref(p)} tabIndex={-1} aria-hidden className="mt-2 block">
                <PrintedPhoto src={p.cover} sizes="(min-width: 768px) 320px, 100vw" className="aspect-[3/2]" />
              </TurnLink>
            )}
            <TurnLink href={postHref(p)} className="mt-3 block focus-visible:outline-none">
              <h3 className="text-[21px] !leading-[1.12] [text-wrap:balance]">{p.title}</h3>
              <Scribble />
            </TurnLink>
            <p className={cn(MONO, "mt-2 flex justify-between text-[10px] font-normal text-[#0b2524]/65")}>
              <time dateTime={p.date}>{dateline(p.date)}</time>
              <span>P.{pageOf(indexOf(p))}</span>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

// ---- The inside page

export function Article({
  post,
  html,
  index,
  results,
  resultsCode,
  facts,
  more,
  allIndex,
  older,
  newer,
  claps,
}: {
  post: GazettePost;
  html: string;
  index: number;
  results: ResultRow[];
  resultsCode: string | null;
  facts: Fact[];
  more: GazettePost[];
  allIndex: Record<string, number>;
  older: GazettePost | null;
  newer: GazettePost | null;
  claps: number | null;
}) {
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);
  const onImage = useCallback((src: string, alt: string) => setZoom({ src, alt }), []);
  const indexOf = (p: GazettePost) => allIndex[p.id] ?? 0;
  const section = post.category;

  // ←/→: previous (older) / next (newer) edition.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (zoom || e.metaKey || e.ctrlKey || e.altKey || (t instanceof Element && t.closest("input, textarea, select, [role='dialog']"))) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") document.querySelector<HTMLAnchorElement>(`a[data-edition="${e.key === "ArrowLeft" ? "older" : "newer"}"]`)?.click();
    };
    void older;
    void newer;
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [older, newer, zoom]);

  return (
    <>
      <div className="mx-auto mb-4 max-w-[1320px] px-4 sm:px-6">
        <Link href="/blog" className={cn(MONO, "group inline-flex min-h-[40px] items-center gap-2 text-[11px] text-ink/75 hover:text-ink")}>
          <ArrowLeft aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          The Gazette · Front page
        </Link>
      </div>
      <Sheet aria-labelledby="story-headline">
        <article>
          {/* Running head */}
          <div className={cn(MONO, "flex flex-wrap items-center justify-between gap-2 text-[10px] font-normal")}>
            <span>
              The NSU SC Gazette · {section} · <time dateTime={post.date}>{newsDate(post.date)}</time>
            </span>
            <span>Page {pageOf(index)}</span>
          </div>
          <DoubleRule className="mt-2" />

          <header className="mx-auto mt-10 max-w-[1040px]">
            <Kicker>
              <Link href={`/blog?cat=${categoryKey(post.category)}#archive`} className="hover:underline">
                {post.category}
              </Link>
              {post.sport && post.sport !== "Club" && (
                <>
                  {" · "}
                  <Link href={`/blog?sport=${encodeURIComponent(post.sport)}#archive`} className="hover:underline">
                    {post.sport}
                  </Link>
                </>
              )}
            </Kicker>
            <h1 id="story-headline" className="mt-3 max-w-[22ch] text-[38px] !leading-[1.05] text-[#0b2524] [text-wrap:balance] md:text-[52px] xl:text-[64px]">
              {post.title}
            </h1>
            <p className="mt-4 max-w-[46ch] font-[family-name:var(--font-head)] text-[20px] italic leading-[1.35] text-[#0b2524]/85 md:text-[24px]">{post.standfirst}</p>
            <div className="mt-6 inline-flex flex-wrap items-center gap-x-4 gap-y-1 border border-[#0b2524] px-4 py-2.5">
              <span>
                <span className="block font-[family-name:var(--font-head)] text-[16px] font-bold leading-tight">By {post.author.name}</span>
                {post.author.role && <span className="block text-[14px] italic leading-tight text-[#0b2524]/75">{post.author.role}</span>}
              </span>
              <span aria-hidden className="hidden h-8 w-px bg-[#0b2524]/30 sm:block" />
              <span className={cn(MONO, "text-[10px] font-normal")}>
                <time dateTime={post.date}>{dateline(post.date)}</time>
                {post.updated && (
                  <>
                    {" · Updated "}
                    <time dateTime={post.updated}>{dateline(post.updated)}</time>
                  </>
                )}
                {" · "}
                {post.readTime} min read
              </span>
            </div>
          </header>

          <div className="mx-auto mt-8 max-w-[1040px]">
            {post.cover && (
              <figure className="group">
                <button type="button" data-cursor="view" onClick={() => setZoom({ src: post.cover!, alt: post.coverCaption ?? post.title })} aria-label="Open the photo full size" className="block w-full">
                  <PrintedPhoto src={post.cover} alt={post.coverCaption ?? post.title} sizes="(min-width: 1100px) 1040px, 100vw" className="aspect-[16/9]" />
                </button>
                <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#0b2524]/30 pb-2">
                  <span className="font-[family-name:var(--font-head)] text-[14px] italic text-[#0b2524]/85">{post.coverCaption ?? post.title}</span>
                  <span className={cn(MONO, "ml-auto text-[10px] font-normal text-[#0b2524]/65")}>Photo: {post.coverCredit}</span>
                </figcaption>
              </figure>
            )}

            <div className="mx-auto mt-8 max-w-[680px] min-[1200px]:max-w-none">
              <Body html={html} onImage={onImage} />
              {resultsCode && results.length > 0 && <Results code={resultsCode} rows={results} />}
            </div>

            <div className="mx-auto max-w-[680px] min-[1200px]:max-w-none">
              <FactFile facts={facts} />
              <footer className="mt-8 space-y-3 border-t border-[#0b2524]/40 pt-4">
                {post.tags.length > 0 && (
                  <p className={cn(MONO, "flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-normal")}>
                    <span>Filed under:</span>
                    {post.tags.map((t) => (
                      <Link key={t} href={`/blog?tag=${encodeURIComponent(t)}#archive`} className={cn(SPOT, "tap-44 hover:underline")}>
                        #{t}
                      </Link>
                    ))}
                  </p>
                )}
                <Clap id={post.id} initial={claps} />
                <ShareLine title={post.title} />
              </footer>
            </div>
          </div>
        </article>

        <More posts={more} indexOf={indexOf} />

        {(older || newer) && (
          <nav aria-label="Other editions" className="mt-12 grid gap-4 border-t-[3px] border-[#0b2524] pt-4 md:grid-cols-2">
            {older ? (
              <TurnLink href={postHref(older)} edition="older" className="group block">
                <span className={cn(MONO, "block text-[11px]")}>← Previous edition</span>
                <span className="mt-1 block font-[family-name:var(--font-head)] text-[20px] font-bold leading-snug group-hover:text-[#006663]">{older.title}</span>
              </TurnLink>
            ) : (
              <span />
            )}
            {newer && (
              <TurnLink href={postHref(newer)} edition="newer" className="group block md:text-right">
                <span className={cn(MONO, "block text-[11px]")}>Next edition →</span>
                <span className="mt-1 block font-[family-name:var(--font-head)] text-[20px] font-bold leading-snug group-hover:text-[#006663]">{newer.title}</span>
              </TurnLink>
            )}
          </nav>
        )}
      </Sheet>
      {zoom && <Lightbox src={zoom.src} alt={zoom.alt} onClose={() => setZoom(null)} />}
    </>
  );
}
