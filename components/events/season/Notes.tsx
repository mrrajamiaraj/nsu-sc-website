"use client";

import Link from "@/components/ui/WarmLink";
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { m as motion, useInView } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { Ghost, useAdmin } from "@/components/events/season/Admin";
import { calendarFile } from "@/components/events/season/Cover";
import { MONO, Stamp } from "@/components/events/season/parts";
import { dateRange, typeLabel, type HubEvent } from "@/lib/events-hub";
import { httpsUrl } from "@/lib/safe-url";
import { taka } from "@/lib/season-view";
import { cn } from "@/lib/utils";

// B. Programme notes: the season's write-up as a printed programme article, an "at a glance"
// panel of practical facts beside it, and the FAQ underneath.

// ---- A small, safe markdown reader: paragraphs, **bold**, [links](https://…), "- " lists.
// It builds React elements (no HTML strings), and links must be web addresses or site paths.

type Block = { kind: "p"; text: string } | { kind: "ul"; items: string[] };

function blocks(src: string): Block[] {
  return src
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      const lines = b.split("\n");
      if (lines.every((l) => /^\s*[-*•]\s+/.test(l))) return { kind: "ul" as const, items: lines.map((l) => l.replace(/^\s*[-*•]\s+/, "")) };
      return { kind: "p" as const, text: b };
    });
}

const safeHref = (raw: string) => (/^\/(?!\/)/.test(raw) ? raw : httpsUrl(raw));

function Inline({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  const plain = (s: string) =>
    s.split("\n").forEach((line, i) => {
      if (i) out.push(<br key={`br${k++}`} />);
      if (line) out.push(<Fragment key={`t${k++}`}>{line}</Fragment>);
    });
  while ((m = re.exec(text))) {
    plain(text.slice(last, m.index));
    if (m[1] !== undefined) out.push(<strong key={`b${k++}`} className="font-semibold text-ink">{m[1]}</strong>);
    else {
      const href = safeHref(m[3]);
      if (!href) plain(m[2]);
      else if (href.startsWith("/"))
        out.push(
          <Link key={`a${k++}`} href={href} className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
            {m[2]}
          </Link>,
        );
      else
        out.push(
          <a key={`a${k++}`} href={href} target="_blank" rel="noopener noreferrer" className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
            {m[2]}
          </a>,
        );
    }
    last = m.index + m[0].length;
  }
  plain(text.slice(last));
  return <>{out}</>;
}

/** The first sentence of the first paragraph is the lede; the rest is the body. */
function splitLede(src: string): { lede: string | null; body: Block[] } {
  const all = blocks(src);
  const first = all[0];
  if (!first || first.kind !== "p") return { lede: null, body: all };
  const m = /^([\s\S]+?[.!?])(?:["'”’)]*)(\s+|$)/.exec(first.text);
  const lede = m ? first.text.slice(0, m[0].length).trim() : first.text;
  // A "sentence" running past ~260 characters isn't a lede: keep it in the body.
  if (lede.length > 260) return { lede: null, body: all };
  const restText = first.text.slice(lede.length).trim();
  return { lede, body: restText ? [{ kind: "p", text: restText }, ...all.slice(1)] : all.slice(1) };
}

// ---- Drop cap: three lines on desktop, two on phones. Draws in (stroke), then fills.

function DropCap({ char, drawn }: { char: string; drawn: boolean }) {
  return (
    <span aria-hidden data-drawn={drawn} className="season-dropcap float-left mr-3 mt-[0.06em] text-[58px] leading-[0.82] md:text-[88px]">
      {char}
    </span>
  );
}

function Body({ body, drawn, dropCap }: { body: Block[]; drawn: boolean; dropCap: boolean }) {
  let capped = !dropCap;
  return (
    <>
      {body.map((b, i) => {
        if (b.kind === "ul")
          return (
            <ul key={i} className="my-5 space-y-2">
              {b.items.map((item, j) => (
                <li key={j} className="relative pl-5">
                  <span aria-hidden className="absolute left-0 top-[0.8em] h-px w-2.5 bg-accent" />
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          );
        if (!capped && /^[A-Za-z0-9]/.test(b.text)) {
          capped = true;
          return (
            <p key={i} className="mb-5">
              <span className="sr-only">{b.text.charAt(0)}</span>
              <DropCap char={b.text.charAt(0)} drawn={drawn} />
              <Inline text={b.text.slice(1)} />
            </p>
          );
        }
        return (
          <p key={i} className="mb-5">
            <Inline text={b.text} />
          </p>
        );
      })}
    </>
  );
}

// ---- At a glance

type GlanceRow = { k: string; v: ReactNode | null };

function Glance({ e }: { e: HubEvent }) {
  const d = e.details;
  const finished = e.status === "finished";
  const day = (iso: string | null) => (iso ? dateRange({ start: iso, end: null, yearOnly: false }) : null);
  const format = [typeLabel(e.type), d.teamSize].filter(Boolean).join(" · ") || null;
  const fee = d.registrationFee ? (/^0+$/.test(d.registrationFee.trim()) ? "Free" : taka(d.registrationFee)) : null;
  const slots =
    d.slots !== null ? (
      <span className="block">
        <span className="tabular-nums">
          {Math.min(d.slotsTaken ?? 0, d.slots)} / {d.slots} filled
        </span>
        <span aria-hidden className="mt-2 block h-px w-full bg-hi/15">
          <span className="block h-px bg-[#3fcfca]" style={{ width: `${Math.min(100, Math.round(((d.slotsTaken ?? 0) / Math.max(1, d.slots)) * 100))}%` }} />
        </span>
      </span>
    ) : null;
  const rows: GlanceRow[] = [
    { k: "Venue", v: e.venue },
    { k: "Dates", v: dateRange(e) },
    { k: "Format / team size", v: format && !d.teamSize && !finished ? <>{format} · <Stamp className="ml-1 align-middle" /></> : format },
    { k: "Entry fee", v: fee },
    { k: "Slots", v: slots },
    ...(finished ? [] : [{ k: "Registration closes", v: day(e.registration.closes) }]),
  ].filter((r) => !finished || r.v);
  const ics = e.status === "upcoming" || e.status === "registration-open" ? calendarFile(e) : null;
  const links = [
    d.rulesUrl && { href: d.rulesUrl, label: "Rules & regulations ↗", ext: true },
    d.highlightsUrl && { href: d.highlightsUrl, label: "Watch highlights ↗", ext: true },
  ].filter(Boolean) as { href: string; label: string; ext: boolean }[];
  if (!rows.length && !links.length && !ics) return null;
  return (
    <aside aria-label="At a glance" className="border-t-2 border-ink/80 pt-3">
      <p className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.2em] text-ink")}>At a glance</p>
      <dl className="mt-2">
        {rows.map((r) => (
          <div key={r.k} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] items-baseline gap-3 border-b border-hi/10 py-3">
            <dt className={cn(MONO, "text-[10px] font-bold uppercase tracking-[0.18em] text-ink/60")}>{r.k}</dt>
            <dd className="text-[15px] font-semibold leading-snug text-ink">{r.v ?? <Stamp />}</dd>
          </div>
        ))}
      </dl>
      {(links.length > 0 || ics) && (
        <ul className="mt-4 space-y-1">
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" className={cn(MONO, "tap-44 inline-flex min-h-[36px] items-center text-[12px] font-bold uppercase tracking-[0.14em] text-accent hover:underline")}>
                {l.label}
              </a>
            </li>
          ))}
          {ics && (
            <li>
              <a href={ics} download={`${e.series.slug}-${e.seasonSlug}.ics`} className={cn(MONO, "tap-44 inline-flex min-h-[36px] items-center text-[12px] font-bold uppercase tracking-[0.14em] text-accent hover:underline")}>
                Add to calendar +
              </a>
            </li>
          )}
        </ul>
      )}
    </aside>
  );
}

// ---- FAQ

function Faq({ faqs }: { faqs: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [all, setAll] = useState(false);
  const base = useId();
  const shown = all ? faqs : faqs.slice(0, 6);
  return (
    <div className="mt-16 md:mt-20">
      <p className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.2em] text-ink")}>Questions</p>
      <ul className="mt-3 border-t border-hi/10">
        {shown.map((f, i) => {
          const on = open === i;
          return (
            <li key={i} className="border-b border-hi/10">
              <h3>
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`${base}-a${i}`}
                  id={`${base}-q${i}`}
                  onClick={() => setOpen(on ? null : i)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-6 py-4 text-left text-[16px] font-semibold text-ink hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {f.q}
                  <span aria-hidden className={cn(MONO, "w-4 shrink-0 text-center text-[18px] font-bold text-accent")}>
                    {on ? "−" : "+"}
                  </span>
                </button>
              </h3>
              <div id={`${base}-a${i}`} role="region" aria-labelledby={`${base}-q${i}`} hidden={!on} className="max-w-[68ch] pb-5 text-[16px] leading-[1.7] text-ink/80">
                <Inline text={f.a} />
              </div>
            </li>
          );
        })}
      </ul>
      {faqs.length > 6 && (
        <button type="button" aria-expanded={all} onClick={() => setAll((x) => !x)} className={cn(MONO, "mt-4 min-h-[44px] text-[12px] font-bold uppercase tracking-[0.14em] text-accent hover:underline")}>
          {all ? "Show fewer" : `Show all ${faqs.length} questions`}
        </button>
      )}
    </div>
  );
}

// ---- The section body

export function ProgrammeNotes({ e, description, seriesText }: { e: HubEvent; description: string; seriesText: string }) {
  const reduce = Boolean(useReducedMotion());
  const { on: admin } = useAdmin();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const clip = useRef<HTMLDivElement>(null);
  const [long, setLong] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const bodyId = useId();

  const own = Boolean(description.trim());
  const source = own ? description : seriesText;
  const { lede, body } = splitLede(source);
  const kicker = own ? ["Programme notes", e.season ? `Season ${e.season}` : null, e.year].filter(Boolean).join(" · ") : "About the series";

  // The clamp: about ten lines, then a fade and a toggle (only when the text runs longer).
  const measure = () => {
    const el = clip.current;
    if (el) setLong(el.scrollHeight > el.clientHeight + 8);
  };
  useLayoutEffect(measure, [source]);
  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <div ref={ref}>
      <div className="grid grid-cols-1 gap-x-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        <div className="lg:col-span-7 lg:row-start-1">
          {!source.trim() ? (
            <div className="flex flex-wrap items-center gap-4 border-y border-dashed border-hi/20 py-5">
              <p className={cn(MONO, "text-[12px] font-bold uppercase tracking-[0.16em] text-ink/75")}>Programme notes to be published</p>
              <Stamp />
              {admin && <Ghost label="Add a description of this season" className="mt-0 min-h-[44px] w-full px-4" />}
            </div>
          ) : (
            <>
              <p className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.2em] text-ink/70")}>{kicker}</p>
              {lede && (
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={seen || reduce ? { opacity: 1, y: 0 } : undefined}
                  transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
                  className="mt-4 max-w-[68ch] text-[22px] font-medium leading-[1.35] text-ink md:text-[26px]"
                >
                  <Inline text={lede} />
                </motion.p>
              )}
            </>
          )}
        </div>

        <div className="mt-8 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <Glance e={e} />
        </div>

        <div className="min-w-0 lg:col-span-7 lg:row-start-2">
          {body.length > 0 && (
            <div className="mt-8">
              <div
                ref={clip}
                id={bodyId}
                className={cn("max-w-[68ch] overflow-hidden text-[16px] leading-[1.7] text-ink/[0.82] md:text-[17px]", !expanded && "max-h-[17em]")}
                style={!expanded && long ? { WebkitMaskImage: "linear-gradient(#000 70%, transparent)", maskImage: "linear-gradient(#000 70%, transparent)" } : undefined}
              >
                <Body body={body} drawn={seen} dropCap={own} />
              </div>
              {long && (
                <button type="button" aria-expanded={expanded} aria-controls={bodyId} onClick={() => setExpanded((x) => !x)} className={cn(MONO, "mt-3 min-h-[44px] text-[12px] font-bold uppercase tracking-[0.14em] text-accent hover:underline")}>
                  {expanded ? "Show less −" : "Read the full notes +"}
                </button>
              )}
            </div>
          )}
          {!own && source.trim() && <Ghost label="Add a description of this season" className="mt-6 min-h-[56px]" />}
        </div>
      </div>
      {e.details.faqs.length > 0 && <Faq faqs={e.details.faqs} />}
    </div>
  );
}
