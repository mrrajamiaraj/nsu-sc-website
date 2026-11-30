"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { ArrowRight, Mail, UserRound, X } from "lucide-react";
import { FacebookIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import type { PanelPerson } from "@/lib/about";
import type { MemberTier } from "@/lib/types";
import { cn } from "@/lib/utils";

type Filter = "all" | MemberTier;
const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Executive", label: "Executive" },
  { value: "Sub-Executive", label: "Sub-executive" },
  { value: "General", label: "General members" },
  { value: "Faculty Advisor", label: "Faculty advisor" },
];

const iconLink = "flex h-9 w-9 items-center justify-center rounded-full text-ink/70 transition-colors hover:text-accent";
// The portrait cards' social row: 32px targets, 8px apart.
const cardIcon = "flex h-8 w-8 items-center justify-center rounded-full border border-hi/10 text-ink/70 transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

function Links({ person, card = false }: { person: PanelPerson; card?: boolean }) {
  const cls = card ? cardIcon : iconLink;
  return (
    <span className={cn("flex items-center", card && "gap-2")}>
      {person.email && (
        <a href={`mailto:${person.email}`} aria-label={`Email ${person.name}`} className={cls}>
          <Mail aria-hidden className="h-4 w-4" />
        </a>
      )}
      {person.linkedin && (
        <a href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on LinkedIn`} className={cls}>
          <LinkedinIcon className="h-4 w-4" />
        </a>
      )}
      {person.facebook && (
        <a href={person.facebook} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on Facebook`} className={cls}>
          <FacebookIcon className="h-4 w-4" />
        </a>
      )}
    </span>
  );
}

// Large portrait: always in colour. Hover zooms the photo a touch from the bottom and lifts
// the card's background. Name, role and links each get their own line under the photo.
function Portrait({ person }: { person: PanelPerson }) {
  const hasLinks = Boolean(person.email || person.linkedin || person.facebook);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl bg-surface transition-colors duration-200 hover:bg-surface-2 focus-within:bg-surface-2">
      <div data-cursor="view" className="relative aspect-[3/4] overflow-hidden">
        {person.photo ? (
          <Image
            src={person.photo}
            alt={person.name}
            fill
            sizes="(min-width: 1024px) 300px, (min-width: 360px) 50vw, 100vw"
            className="origin-bottom object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
            style={{ objectPosition: "50% 20%" }}
          />
        ) : (
          <UserRound aria-hidden className="absolute inset-0 m-auto h-12 w-12 text-ink/30" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[18px] font-semibold leading-snug text-ink">{person.name}</h3>
        <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.1em] text-accent/80">{person.role}</p>
        {hasLinks && (
          <div className="mt-3">
            <Links person={person} card />
          </div>
        )}
      </div>
    </article>
  );
}

// Small face on the wall: name and role on hover/focus; a click opens a mini profile.
function Face({ person, dim, open, onToggle }: { person: PanelPerson; dim: boolean; open: boolean; onToggle: () => void }) {
  const [tip, setTip] = useState(false);
  const wrap = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && onToggle();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onToggle();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onToggle]);

  return (
    <li ref={wrap} className={cn("relative transition duration-300", dim ? "scale-90 opacity-30" : "opacity-100")}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${person.name}, ${person.role}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && setTip(true)}
        onPointerLeave={() => setTip(false)}
        onFocus={() => setTip(true)}
        onBlur={() => setTip(false)}
        onClick={onToggle}
        className="relative block h-12 w-12 overflow-hidden rounded-full border-2 border-transparent bg-raised transition hover:-translate-y-0.5 hover:border-accent md:h-14 md:w-14"
      >
        {person.photo ? (
          <Image src={person.photo} alt="" fill sizes="56px" className="object-cover" />
        ) : (
          <UserRound aria-hidden className="absolute inset-0 m-auto h-5 w-5 text-ink/40" />
        )}
      </button>
      <AnimatePresence>
        {tip && !open && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.12 }}
            className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-[14rem] -translate-x-1/2 rounded-md border border-hi/15 bg-shade px-2.5 py-1.5 text-center"
          >
            <span className="block text-[13px] font-semibold text-ink">{person.name}</span>
            <span className="block text-[12px] text-ink/60">{person.role}</span>
          </motion.span>
        )}
        {open && (
          <motion.div
            role="dialog"
            aria-label={person.name}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute left-1/2 top-full z-30 mt-2 w-60 -translate-x-1/2 rounded-lg border border-hi/15 bg-shade p-3 shadow-[0_16px_30px_-12px_rgba(0,0,0,0.8)]"
          >
            <div className="flex items-center gap-3">
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-raised">
                {person.photo && <Image src={person.photo} alt="" fill sizes="48px" className="object-cover" />}
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold leading-snug text-ink">{person.name}</span>
                <span className="block text-[13px] text-ink/60">{person.role}</span>
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <Links person={person} />
              <button type="button" onClick={onToggle} aria-label="Close profile" className={iconLink}>
                <X aria-hidden className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

// "The panel": the people who run the club, from the current panel list.
export function ThePanel({ people, panelName }: { people: PanelPerson[]; panelName: string }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(null);
  const executives = people.filter((p) => p.tier === "Executive");
  const advisors = people.filter((p) => p.tier === "Faculty Advisor").length;
  const students = people.length - advisors;

  return (
    <section aria-labelledby="panel-heading" className="mx-auto max-w-[1280px] px-[clamp(16px,4vw,32px)] pt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="panel-heading" className="text-[44px] !font-extrabold uppercase leading-none text-ink md:text-[64px]">
            The {panelName.replace(/-/g, "–")}
          </h2>
          <p className="mt-3 text-[17px] text-ink/65">
            {students} students{advisors > 0 ? ` and ${advisors === 1 ? "a faculty advisor" : `${advisors} faculty advisors`}` : ""} run this club.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/members" className="group inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-accent underline-offset-4 hover:underline">
            Meet all members
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link href="/alumni" className="group inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-accent underline-offset-4 hover:underline">
            Our alumni
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* Executive panel as portraits: 4 across on desktop, 2 on tablets and phones, 1 under 360px. */}
      <ul className="mt-10 grid grid-cols-2 gap-4 max-[359px]:grid-cols-1 sm:gap-5 lg:grid-cols-4">
        {executives.map((person) => (
          <li key={person.id}>
            <Portrait person={person} />
          </li>
        ))}
      </ul>

      <div role="tablist" aria-label="Filter the panel" className="no-scrollbar mt-14 flex gap-1 overflow-x-auto">
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="panel-wall"
              onClick={() => setFilter(f.value)}
              className={cn("relative min-h-[44px] shrink-0 px-3.5 text-[15px] font-medium transition-colors", active ? "text-accent" : "text-ink/70 hover:text-ink")}
            >
              {f.label}
              {active && <motion.span layoutId="panel-tab" className="absolute inset-x-2 bottom-1 h-[2px] rounded-full bg-[#3fcfca]" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
            </button>
          );
        })}
      </div>

      <div id="panel-wall" role="tabpanel">
      <ul className="mt-6 grid grid-cols-5 justify-items-center gap-3 sm:flex sm:flex-wrap sm:gap-2.5">
        {people.map((person) => (
          <Face
            key={person.id}
            person={person}
            dim={filter !== "all" && person.tier !== filter}
            open={open === person.id}
            onToggle={() => setOpen((o) => (o === person.id ? null : person.id))}
          />
        ))}
      </ul>
      </div>
    </section>
  );
}
