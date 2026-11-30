"use client";

import { useEffect, useMemo, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { m as motion, useMotionValue, useSpring } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowDown, ArrowUp, ArrowUpDown, LayoutGrid, List, Search, Users, X } from "lucide-react";
import { useRichPointer } from "@/components/contact/interaction/hooks";
import { Cutout, initials } from "@/components/teams/announcement/Cutout";
import { useRoster } from "@/components/teams/announcement/RosterContext";
import { OfficialsSection } from "@/components/teams/announcement/Officials";
import { TacticsStrip } from "@/components/teams/announcement/TacticsStrip";
import { GroupStage } from "@/components/teams/announcement/GroupStage";
import { ANTON } from "@/components/achievements/report/shared";
import type { PanelPerson } from "@/lib/members-sheet";
import type { SheetGroup, SheetPerson } from "@/lib/team-sheet";
import { cn } from "@/lib/utils";

const roleText = (p: SheetPerson) => p.role ?? "";
const label = (p: SheetPerson) => `${p.name}${p.role ? `, ${p.role}` : ""}${p.captain === "C" ? ", Captain" : p.captain === "VC" ? ", Vice-Captain" : ""}`;

function matches(p: SheetPerson, q: string) {
  if (!q) return true;
  const needle = q.toLowerCase();
  return [p.name, p.role ?? "", p.number ?? ""].some((v) => v.toLowerCase().includes(needle));
}

// ---- Card

function PlayerCard({ person, dim, hit }: { person: SheetPerson; dim: boolean; hit: boolean }) {
  const { open } = useRoster();
  const rich = useRichPointer();
  const reduce = Boolean(useReducedMotion());
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 18 });
  const sry = useSpring(ry, { stiffness: 200, damping: 18 });
  const tilt = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!rich || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - box.left) / box.width - 0.5) * 12);
    rx.set(-((e.clientY - box.top) / box.height - 0.5) * 12);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <div className={cn("[perspective:900px] transition-opacity duration-200", dim && "opacity-25")}>
      <motion.button
        type="button"
        data-cursor="view"
        onClick={(e) => open(person.slug, "card", e.currentTarget)}
        onPointerMove={tilt}
        onPointerLeave={reset}
        whileTap={reduce ? undefined : { scale: 0.98 }}
        style={rich ? { rotateX: srx, rotateY: sry } : undefined}
        className="group relative block aspect-[3/4] w-full text-left"
      ><span className="sr-only">{label(person)} </span>
        {/* Background and the big number (or role initials), clipped to the card. */}
        <span aria-hidden className="absolute inset-0 overflow-hidden rounded-xl bg-gradient-to-b from-raised to-surface-2 ring-1 ring-inset ring-hi/[0.06] transition-[box-shadow] duration-200 group-hover:ring-accent/30">
          <span className="absolute -right-1 top-1 select-none font-display text-[96px] font-extrabold leading-[0.85] text-ink/[0.08] transition-colors duration-200 group-hover:text-ink/[0.16] sm:text-[120px]">
            {person.number ?? person.mark}
          </span>
        </span>

        {/* The cut-out may lift out over the top edge. */}
        <span aria-hidden className="absolute inset-0 [clip-path:inset(-16%_0_0_0_round_12px)]">
          <motion.span layoutId={`card-${person.slug}`} className="absolute inset-0 block" transition={{ duration: 0.5 }}>
            <span className="absolute inset-0 block origin-bottom transition-transform duration-300 ease-out group-hover:-translate-y-2.5 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none">
              <Cutout person={person} boxRatio={3 / 4} fill={0.8} sizes="(min-width: 1024px) 240px, 50vw" />
              {!person.photo && (
                <span className="absolute inset-x-0 top-[44%] text-center font-display text-[40px] font-extrabold text-ink/45">{initials(person.name)}</span>
              )}
            </span>
          </motion.span>
        </span>

        {person.captain && (
          <span aria-hidden className="absolute right-2.5 top-2.5 z-10 flex h-8 min-w-8 items-center justify-center rounded-full bg-[#3fcfca] px-1.5 font-display text-[15px] font-extrabold text-[#002e2c]">
            {person.captain}
          </span>
        )}

        {/* Name block; a stats line slides up under it on hover. */}
        <span aria-hidden className="absolute inset-x-0 bottom-0 overflow-hidden rounded-b-xl">
          <span data-theme="dark" className="block bg-gradient-to-t from-page via-page/85 to-transparent px-3.5 pb-3 pt-10 transition-transform duration-200 group-hover:-translate-y-7 sm:px-4">
            {person.role && <span className="block truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-accent/80 sm:text-[12px]">{person.role}</span>}
            <span className={cn("mt-1 block font-display text-[20px] font-extrabold uppercase leading-[0.95] sm:text-[24px]", hit ? "text-accent" : "text-ink")}>
              {person.name}
            </span>
          </span>
          <span className="absolute inset-x-0 bottom-0 block translate-y-full bg-page px-3.5 py-1.5 text-[12px] text-ink/65 transition-transform duration-200 group-hover:translate-y-0 sm:px-4">
            {person.photo ? "Stats coming soon" : "Photo coming soon"}
          </span>
        </span>
      </motion.button>
    </div>
  );
}

// ---- List view

type SortKey = "name" | "role" | "number";

function RosterTable({ players, query }: { players: SheetPerson[]; query: string }) {
  const { open } = useRoster();
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean } | null>(null);
  const rows = useMemo(() => {
    if (!sort) return players;
    const value = (p: SheetPerson) => (sort.key === "number" ? Number(p.number ?? 1e6) : sort.key === "role" ? roleText(p) || "~" : p.name);
    const list = [...players].sort((a, b) => {
      const va = value(a);
      const vb = value(b);
      return typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb));
    });
    return sort.desc ? list.reverse() : list;
  }, [players, sort]);
  const head = (key: SortKey, text: string) => {
    const active = sort?.key === key;
    const Icon = !active ? ArrowUpDown : sort.desc ? ArrowDown : ArrowUp;
    return (
      <th scope="col" aria-sort={active ? (sort.desc ? "descending" : "ascending") : "none"} className="px-3 py-2">
        <button
          type="button"
          onClick={() => setSort((s) => (s?.key === key ? { key, desc: !s.desc } : { key, desc: false }))}
          className={cn("inline-flex min-h-[40px] items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] hover:text-ink", active ? "text-accent" : "text-ink/55")}
        >
          {text}
          <Icon aria-hidden className="h-3.5 w-3.5" />
        </button>
      </th>
    );
  };
  return (
    <div className="no-scrollbar overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <caption className="sr-only">Players. Column headers sort the list.</caption>
        <thead>
          <tr className="border-b border-hi/15">
            <th scope="col" className="w-14 py-2">
              <span className="sr-only">Photo</span>
            </th>
            {head("name", "Name")}
            {head("role", "Role")}
            {head("number", "No.")}
            <th scope="col" className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">
              Key stat
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => {
            const hit = Boolean(query) && matches(p, query);
            return (
              <tr key={p.id} className={cn("border-b border-hi/10 transition-[opacity,background-color] duration-150 hover:bg-hi/[0.04]", query && !hit && "opacity-25")}>
                <td className="py-2">
                  <span className="relative block h-11 w-11 overflow-hidden rounded-full bg-surface-2">
                    <Cutout person={p} boxRatio={1} fill={1.6} align="top" sizes="48px" />
                  </span>
                </td>
                <th scope="row" className="px-3 py-2 font-normal">
                  <button type="button" data-cursor="view" onClick={(e) => open(p.slug, "list", e.currentTarget)} className={cn("text-left text-[15px] font-semibold hover:text-accent", hit ? "text-accent" : "text-ink")}>
                    {p.name}
                    {p.captain && <span className="ml-2 rounded-full bg-[#3fcfca] px-1.5 py-0.5 font-display text-[12px] font-extrabold text-[#002e2c]">{p.captain}</span>}
                  </button>
                </th>
                <td className="px-3 py-2 text-[14px] text-ink/75">{p.role ?? "—"}</td>
                <td className="px-3 py-2 font-mono text-[14px] tabular-nums text-ink/75">{p.number ?? "—"}</td>
                <td className="px-3 py-2 text-[14px] text-ink/45">Coming soon</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ---- Sheet

function Section({ id, title, count, children }: { id: string; title: string; count: number; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} data-spy={id} className="scroll-mt-44">
      <h2 id={`${id}-heading`} className="flex items-baseline gap-3 text-[32px] !font-extrabold leading-none text-ink md:text-[40px]">
        {title}
        <span className="font-sans text-[16px] font-medium tabular-nums text-ink/45">{count}</span>
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

// Order: the sticky sub-nav (Officials, then each player group), Officials, the squad
// controls (search, Grid / List), then the player groups. Officials are never in the player
// count, the search or the Grid / List views.
export function TeamSheet({ sport, groups, officials, cards }: { sport: string; groups: SheetGroup[]; officials: SheetPerson[]; cards: Record<string, PanelPerson> }) {
  const reduce = Boolean(useReducedMotion());
  const [query, setQuery] = useState("");
  // "Line-up": each group on its own stage (the default); "Grid": cards; "List": a table.
  const [view, setView] = useState<"lineup" | "grid" | "list">("lineup");
  const sections = useMemo(
    () => [...(officials.length ? [{ id: "officials", label: "Officials", count: null }] : []), ...groups.map((g) => ({ id: g.key, label: g.label, count: g.people.length as number | null }))],
    [groups, officials],
  );
  const [current, setCurrent] = useState(sections[0]?.id ?? "");
  const players = useMemo(() => groups.flatMap((g) => g.people), [groups]);
  const q = query.trim();
  const found = players.filter((p) => matches(p, q)).length;

  // Highlight the group in the middle band of the screen.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-spy]"));
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setCurrent((hit.target as HTMLElement).dataset.spy ?? "");
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [view, sections]);


  const jump = (id: string) => {
    setCurrent(id);
    // The list view is one table, so a group link switches back to the line-up first.
    const toGrid = view === "list" && id !== "officials";
    if (toGrid) setView("lineup");
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), toGrid ? 60 : 0);
  };

  // A dot on the strip: straight to that player's card, which flashes once.
  const toPlayer = (p: SheetPerson) => {
    const switching = view === "list" || Boolean(q);
    if (view === "list") setView("lineup");
    if (q) setQuery("");
    window.setTimeout(() => {
      // The visible one (line-up stages render a phone and a desktop layout).
      const card = Array.from(document.querySelectorAll<HTMLElement>(`[data-player="${p.slug}"]`)).find((el) => el.offsetParent !== null);
      if (!card) return;
      card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      card.classList.remove("player-flash");
      void card.offsetWidth; // restart the flash
      card.classList.add("player-flash");
      window.setTimeout(() => card.classList.remove("player-flash"), 1700);
    }, switching ? 80 : 0);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
      {/* The tactics strip: zones per position group on the sport's field; sticks while scrolling. */}
      <TacticsStrip sport={sport} groups={groups} officials={officials} current={current} onJump={jump} onPlayer={toPlayer} />

      {officials.length > 0 && (
        <div className="mt-10">
          <OfficialsSection officials={officials} cards={cards} />
        </div>
      )}

      {/* Search and view (players only). */}
      <div className={cn("flex flex-wrap items-center justify-between gap-3", officials.length > 0 ? "mt-16" : "mt-8")}>
        <label className="relative flex min-w-0 flex-1 items-center sm:max-w-sm">
          <span className="sr-only">Search players</span>
          <Search aria-hidden className="pointer-events-none absolute left-4 h-4 w-4 text-ink/45" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search player…"
            className="min-h-[44px] w-full rounded-full border border-hi/15 bg-well pl-10 pr-10 text-[15px] text-ink placeholder:text-ink/40 focus:border-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-full text-ink/60 hover:bg-hi/10 hover:text-ink">
              <X aria-hidden className="h-4 w-4" />
            </button>
          )}
        </label>
        <div role="group" aria-label="View" className="inline-flex rounded-full border border-hi/15 bg-well p-1">
          {(
            [
              { v: "lineup", text: "Line-up", Icon: Users },
              { v: "grid", text: "Grid", Icon: LayoutGrid },
              { v: "list", text: "List", Icon: List },
            ] as const
          ).map(({ v, text, Icon }) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn("relative z-0 inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold", view === v ? "text-[#002e2c]" : "text-ink/70 hover:text-ink")}
            >
              {view === v && <motion.span layoutId="view-pill" aria-hidden className="absolute inset-0 -z-10 rounded-full bg-[#3fcfca]" />}
              <Icon aria-hidden className="h-4 w-4" />
              {text}
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {q ? `${found} of ${players.length} players match` : ""}
      </p>

      <div className="mt-10 space-y-16">
        {view === "lineup" ? (
          groups.map((g) => (
            // One stage per group; the tactics strip jumps to these ids.
            <section key={g.key} id={g.key} aria-labelledby={`${g.key}-heading`} data-spy={g.key} className="scroll-mt-44">
              <h2 id={`${g.key}-heading`} className="flex items-baseline gap-3">
                <span className={cn(ANTON, "text-[32px] leading-none text-ink")}>{g.label}</span>
                <span className="text-[14px] text-ink/60">
                  {g.people.length} player{g.people.length === 1 ? "" : "s"}
                </span>
              </h2>
              <div className="mt-5">
                <GroupStage people={g.people} query={q} matches={matches} />
              </div>
            </section>
          ))
        ) : view === "grid" ? (
          groups.map((g) => (
            <Section key={g.key} id={g.key} title={g.label} count={g.people.length}>
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
                {g.people.map((p) => {
                  const hit = matches(p, q);
                  return (
                    <li key={p.id} data-player={p.slug} className="scroll-mt-48 rounded-xl">
                      <PlayerCard person={p} dim={Boolean(q) && !hit} hit={Boolean(q) && hit} />
                    </li>
                  );
                })}
              </ul>
            </Section>
          ))
        ) : (
          <Section id={groups[0]?.key ?? "players"} title="Players" count={players.length}>
            <RosterTable players={players} query={q} />
          </Section>
        )}
      </div>
    </div>
  );
}
