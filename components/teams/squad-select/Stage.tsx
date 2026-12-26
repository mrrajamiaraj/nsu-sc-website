"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { AnimatePresence, m as motion, useMotionValue, useSpring } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowRight } from "lucide-react";
import { Magnetic } from "@/components/contact/interaction/Pointer";
import { useRichPointer } from "@/components/contact/interaction/hooks";
import { CourtLines } from "@/components/teams/squad-select/CourtLines";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import { usePlayers } from "@/components/teams/deck/TeamsPlayers";
import { BLUR, EASE, trialsHref } from "@/components/teams/squad-select/shared";
import { GENDER_LABEL, sidesOf, type Gender, type SportGroup, type Squad, type SquadFace } from "@/lib/squads";
import { keepInside } from "@/lib/keep-inside";
import { cn } from "@/lib/utils";

export type ClubSignup = { open: boolean; formUrl: string | null };

const PRIMARY =
  "group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#3fcfca] px-6 text-[15px] font-semibold text-[#002e2c] hover:bg-[#6fe0dc]";
const OUTLINE =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-ink/40 px-6 text-[15px] font-semibold text-ink hover:-translate-y-0.5 hover:border-ink hover:bg-hi/[0.06]";

const athletesLabel = (n: number) => `${n} athlete${n === 1 ? "" : "s"}`;
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

// ---- Men / Women (or one "Open" tab for a mixed squad): a radiogroup with a sliding teal pill under the active option.

function GenderSwitch({ group, gender, onChange, idBase }: { group: SportGroup; gender: Gender; onChange: (g: Gender) => void; idBase: string }) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const sides = sidesOf(group);
  const available = sides.filter((g) => group.squads[g]);
  const onKey = (e: KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const i = available.indexOf(gender);
    const next = available[(i + (e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1) + available.length) % available.length];
    onChange(next);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={`${group.name} squad`} onKeyDown={onKey} className="relative inline-flex rounded-full border border-hi/15 bg-well p-1">
      {sides.map((g) => {
        const squad = group.squads[g];
        const active = g === gender;
        return (
          <button
            key={g}
            ref={(el) => {
              refs.current[g] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={!squad}
            tabIndex={active ? 0 : -1}
            onClick={() => squad && onChange(g)}
            className={cn(
              "relative z-0 min-h-[40px] rounded-full px-4 text-[14px] font-semibold disabled:opacity-40 sm:px-5",
              active ? "text-[#002e2c]" : "text-ink/75 hover:text-ink",
            )}
          >
            {active && (
              <motion.span
                layoutId={`${idBase}-gender-pill`}
                aria-hidden
                className="absolute inset-0 -z-10 rounded-full bg-[#3fcfca]"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            {GENDER_LABEL[g]} <span className={cn("tabular-nums", active ? "text-[#002e2c]/70" : "text-ink/45")}>{squad?.athletes ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}

// ---- Photo with cursor tilt (max 3 degrees) and the squad title over it.

function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const on = useRichPointer();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 20 });
  const sry = useSpring(ry, { stiffness: 180, damping: 20 });
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!on || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - box.left) / box.width - 0.5) * 6);
    rx.set(-((e.clientY - box.top) / box.height - 0.5) * 6);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };
  return (
    <div className="[perspective:1200px]" onPointerMove={move} onPointerLeave={reset}>
      <motion.div className={className} style={on ? { rotateX: srx, rotateY: sry } : undefined}>
        {children}
      </motion.div>
    </div>
  );
}

function PhotoContent({ squad, group, signup }: { squad: Squad; group: SportGroup; signup: ClubSignup }) {
  const heading = `${group.name} · ${GENDER_LABEL[squad.gender]}`;
  if (squad.athletes === 0) {
    // Recruiting moment instead of an empty roster.
    return (
      <CourtLines sport={group.slug}>
        <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-accent/80">{heading}</p>
        <h3 className="mt-3 font-display text-[30px] font-extrabold uppercase leading-[0.95] text-ink sm:text-[40px]">This squad is being built.</h3>
        <p className="mt-3 text-[15px] text-ink/70">
          {signup.open ? "Trials open: be one of the first." : "Ask the panel about trials and be one of the first."}
        </p>
      </CourtLines>
    );
  }
  return (
    <>
      {squad.photo ? (
        <Image
          src={squad.photo}
          alt={`NSU ${group.name.toLowerCase()} ${GENDER_LABEL[squad.gender].toLowerCase()} squad photo`}
          fill
          sizes="(min-width: 1280px) 820px, (min-width: 768px) 66vw, 100vw"
          placeholder="blur"
          blurDataURL={BLUR}
          loading="lazy"
          className="object-cover"
        />
      ) : (
        <CourtLines sport={group.slug}>
          <p className="-mt-10 text-[13px] font-semibold uppercase tracking-[0.18em] text-ink/55">No squad photo yet</p>
        </CourtLines>
      )}
      {/* Scrim under the title only, so the text reads on any photo. */}
      <div aria-hidden data-theme="dark" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-well/90 to-transparent" />
      <div data-theme="dark" className="absolute bottom-0 left-0 p-5 sm:p-7">
        <h3 className="font-display text-[28px] font-extrabold uppercase leading-none text-ink sm:text-[40px]">{heading}</h3>
        <p className="mt-1.5 text-[14px] font-medium text-ink/80">{athletesLabel(squad.athletes)}</p>
      </div>
    </>
  );
}

// ---- Info row, faces, actions

function InfoCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="py-4 md:px-5 md:py-1 md:first:pl-0">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/50">{label}</dt>
      <dd className="mt-2 text-[15px] font-medium leading-snug text-ink">{children}</dd>
    </div>
  );
}

const TBA = <span className="text-ink/55">Not named yet</span>;

function InfoRow({ squad }: { squad: Squad }) {
  return (
    <dl className="grid divide-y divide-hi/10 border-y border-hi/10 md:grid-cols-3 md:divide-x md:divide-y-0 md:border-y-0">
      <InfoCell label="Captain">
        {squad.captain ? (
          <span className="flex items-center gap-3">
            {squad.captain.photo ? (
              <Image src={squad.captain.photo} alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-full object-cover" />
            ) : (
              <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-chip text-[13px] font-semibold">
                {initials(squad.captain.name)}
              </span>
            )}
            {squad.captain.name}
          </span>
        ) : (
          TBA
        )}
      </InfoCell>
      <InfoCell label={squad.staff?.role ?? "Head coach / manager"}>{squad.staff ? squad.staff.names.join(", ") : TBA}</InfoCell>
      <InfoCell label="Last result">
        {squad.lastResult ? (
          <Link href={squad.lastResult.href} className="text-ink underline decoration-accent/50 underline-offset-4 hover:text-accent hover:decoration-accent">
            {squad.lastResult.title}
          </Link>
        ) : (
          <span className="text-ink/55">No results yet</span>
        )}
      </InfoCell>
    </dl>
  );
}

// ---- The roster: up to 10 faces (56px, overlapping), then "+N more" opens the whole squad.
// Faces and portraits open the player card (the same profile drawer as the squad pages).

const SHOWN = 10;
const FACE_CROP = { objectPosition: "center 20%" } as const;

/** Opens a player's card by their id (the players list loads after the page paints). */
function useOpenPlayer() {
  const players = usePlayers();
  const { open } = useRoster();
  return (id: string, el: HTMLElement) => {
    const slug = players?.find((p) => p.id === id)?.slug;
    if (slug) open(slug, "card", el);
  };
}

function Face({ face, openPlayer }: { face: SquadFace; openPlayer: (id: string, el: HTMLElement) => void }) {
  const [tapped, setTapped] = useState(false);
  const touch = useRef(false);
  const tip = useRef<HTMLSpanElement>(null);
  const label = [face.name, face.position].filter(Boolean).join(" · ");
  return (
    <li
      // The first and last faces sit at the edge: the label moves in until it can be read.
      onPointerEnter={() => keepInside(tip.current)}
      onFocus={() => keepInside(tip.current)}
      className={cn("group/face relative -ml-[10px] hover:z-20 focus-within:z-20", tapped && "z-20")}
    >
      <button
        type="button"
        data-cursor="view"
        aria-label={`${label}. Open the player card`}
        onPointerDown={(e) => (touch.current = e.pointerType === "touch")}
        onBlur={() => setTapped(false)}
        onClick={(e) => {
          // Touch: the first tap shows the name, the second opens the card.
          if (touch.current && !tapped) {
            setTapped(true);
            return;
          }
          setTapped(false);
          openPlayer(face.id, e.currentTarget);
        }}
        className={cn(
          "block h-14 w-14 overflow-hidden rounded-full bg-chip ring-2 ring-deep transition-transform duration-150 group-hover/face:-translate-y-1.5 focus-visible:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-accent",
          tapped && "-translate-y-1.5",
        )}
      >
        {face.photo ? (
          <Image src={face.photo} alt="" width={56} height={56} loading="lazy" className="h-full w-full object-cover" style={FACE_CROP} />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[14px] font-semibold text-ink">{initials(face.name)}</span>
        )}
      </button>
      <span
        ref={tip}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute bottom-full left-1/2 mb-2 w-max max-w-[14rem] -translate-x-1/2 translate-y-1 rounded-md bg-[#f5f1e8] px-2.5 py-1.5 text-center text-[12px] font-semibold leading-tight text-[#0b2524] opacity-0 shadow-lg transition duration-150 group-hover/face:translate-y-0 group-hover/face:opacity-100 group-focus-within/face:translate-y-0 group-focus-within/face:opacity-100",
          tapped && "translate-y-0 opacity-100",
        )}
      >
        {label}
      </span>
    </li>
  );
}

function Faces({ squad }: { squad: Squad }) {
  const reduce = Boolean(useReducedMotion());
  const openPlayer = useOpenPlayer();
  const [all, setAll] = useState(false);
  const more = squad.faces.length - SHOWN;
  const gridId = `roster-${squad.slug}`;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pt-8">
        <ul aria-label={`Players in the ${squad.teamName} squad`} className="flex flex-wrap gap-y-2 pl-[10px]">
          {squad.faces.slice(0, SHOWN).map((face) => (
            <Face key={face.id} face={face} openPlayer={openPlayer} />
          ))}
        </ul>
        {more > 0 && (
          <button
            type="button"
            aria-expanded={all}
            aria-controls={gridId}
            onClick={() => setAll((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-hi/15 px-4 text-[14px] font-semibold text-ink/85 hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {all ? "Show less" : `+${more} more`}
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {all && (
          <motion.div
            id={gridId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0.15 } : { duration: 0.4, ease: EASE }}
            className="overflow-hidden"
          >
            <ul aria-label={`Full ${squad.teamName} squad`} className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-x-3 gap-y-5 pt-6">
              {squad.faces.map((face) => (
                <li key={face.id} className="flex flex-col items-center text-center">
                  <button
                    type="button"
                    data-cursor="view"
                    aria-label={`${[face.name, face.position].filter(Boolean).join(", ")}. Open the player card`}
                    onClick={(e) => openPlayer(face.id, e.currentTarget)}
                    className="group/p block h-24 w-24 overflow-hidden rounded-full bg-chip ring-2 ring-deep transition-transform duration-150 hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline-none focus-visible:ring-accent"
                  >
                    {face.photo ? (
                      <Image src={face.photo} alt="" width={96} height={96} loading="lazy" className="h-full w-full object-cover" style={FACE_CROP} />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-[20px] font-semibold text-ink">{initials(face.name)}</span>
                    )}
                  </button>
                  <span className="mt-2 block text-[14px] font-semibold leading-tight text-ink">{face.name}</span>
                  {face.position && <span className="mt-0.5 block text-[12px] text-ink/60">{face.position}</span>}
                </li>
              ))}
            </ul>
            <button
              type="button"
              aria-controls={gridId}
              aria-expanded
              onClick={() => setAll(false)}
              className="mt-5 inline-flex min-h-[44px] items-center text-[14px] font-semibold text-accent underline-offset-4 hover:underline"
            >
              Show less
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SignupButton({ squad, signup, label = "Sign up for trials" }: { squad: Squad; signup: ClubSignup; label?: string }) {
  const inner = (
    <>
      {label}
      <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
    </>
  );
  return (
    <Magnetic>
      {signup.formUrl ? (
        <a href={signup.formUrl} target="_blank" rel="noopener noreferrer" data-haptic className={PRIMARY}>
          {inner}
          <span className="sr-only">(opens the sign-up form)</span>
        </a>
      ) : (
        <Link href={trialsHref(squad)} data-haptic className={PRIMARY}>
          {inner}
        </Link>
      )}
    </Magnetic>
  );
}

function Actions({ squad, signup }: { squad: Squad; signup: ClubSignup }) {
  const full = `/teams/${squad.slug}`;
  if (squad.athletes === 0) {
    return (
      <div className="flex flex-col gap-3 sm:flex-row">
        <SignupButton squad={squad} signup={signup} />
        <Link href={trialsHref(squad)} className={OUTLINE}>
          Ask about this squad
        </Link>
      </div>
    );
  }
  if (squad.spotsOpen) {
    return (
      <div className="flex flex-col gap-3 sm:flex-row">
        <SignupButton squad={squad} signup={signup} />
        <Link href={full} className={OUTLINE}>
          View full squad
        </Link>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Magnetic>
        <Link href={full} data-haptic className={PRIMARY}>
          View full squad
          <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </Magnetic>
      <Link href={trialsHref(squad)} className={OUTLINE}>
        Trials for this squad
      </Link>
    </div>
  );
}

// Thin squad: show who's there and how many places are open.
function ThinSquad({ squad }: { squad: Squad }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <ul aria-label={`Players in the ${squad.teamName} squad`} className="flex flex-wrap gap-4">
        {squad.faces.map((face) => (
          <li key={face.id} className="flex items-center gap-3">
            {face.photo ? (
              <Image src={face.photo} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover ring-2 ring-accent/40" />
            ) : (
              <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-chip text-[13px] font-semibold">
                {initials(face.name)}
              </span>
            )}
            <span>
              <span className="block text-[15px] font-semibold text-ink">{face.name}</span>
              {face.position && <span className="block text-[13px] text-ink/60">{face.position}</span>}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-[15px] font-semibold text-accent">
        Looking for players: {squad.spotsOpen} spot{squad.spotsOpen === 1 ? "" : "s"} open
      </p>
    </div>
  );
}

// ---- The stage

export function Stage({
  group,
  gender,
  onGender,
  dir,
  animateIn,
  idBase,
  signup,
}: {
  group: SportGroup;
  gender: Gender;
  onGender: (g: Gender) => void;
  /** Direction of travel for the photo slide: 1 forward, -1 back. */
  dir: number;
  /** False on the first render, so server-rendered content shows without waiting for scripts. */
  animateIn: boolean;
  idBase: string;
  signup: ClubSignup;
}) {
  const reduce = Boolean(useReducedMotion());
  const squad = group.squads[gender] ?? Object.values(group.squads)[0];
  const swipe = useRef<{ x: number; y: number } | null>(null);
  if (!squad) return null;

  const slide = {
    enter: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: 48 * d }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: -48 * d }),
  };
  const rise = (step: number) =>
    animateIn
      ? {
          initial: reduce ? { opacity: 0 } : { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: reduce ? { duration: 0.15 } : { duration: 0.35, delay: 0.05 * step, ease: EASE },
        }
      : {};

  // Phones: swipe the photo left for Women, right for Men.
  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType === "touch") swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(e.clientY - start.y)) return;
    if (squad.gender === "open") return;
    const next: Gender = dx < 0 ? "women" : "men";
    if (next !== squad.gender && group.squads[next]) onGender(next);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <GenderSwitch group={group} gender={squad.gender} onChange={onGender} idBase={idBase} />
      </div>

      <Tilt className="relative">
        <div
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipe.current = null)}
          className="relative aspect-[4/3] w-full touch-pan-y overflow-hidden rounded-xl bg-raised sm:aspect-video"
        >
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.div
              key={squad.slug}
              custom={dir}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={reduce ? { duration: 0.15 } : { duration: 0.45, ease: EASE }}
              className="absolute inset-0"
            >
              <PhotoContent squad={squad} group={group} signup={signup} />
            </motion.div>
          </AnimatePresence>
        </div>
      </Tilt>

      <div key={squad.slug} className="flex flex-col gap-6">
        {squad.athletes > 0 && (
          <motion.div {...rise(2)}>
            <InfoRow squad={squad} />
          </motion.div>
        )}
        {squad.athletes > 0 && (
          <motion.div {...rise(3)}>{squad.spotsOpen ? <ThinSquad squad={squad} /> : <Faces squad={squad} />}</motion.div>
        )}
        <motion.div {...rise(4)}>
          <Actions squad={squad} signup={signup} />
        </motion.div>
      </div>
    </div>
  );
}
