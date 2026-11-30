"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { RosterProvider, useRoster } from "@/components/teams/announcement/RosterContext";
import { ProfileDrawer } from "@/components/teams/announcement/ProfileDrawer";
import { FacebookIcon } from "@/components/ui/SocialIcons";
import type { DeckPlayer } from "@/lib/teams-deck";

// Every player, loaded once after the page paints (a small cached JSON), so the Squad Select
// roster faces can open their player cards in the profile drawer.

const Ctx = createContext<DeckPlayer[] | null>(null);
/** null while loading. */
export const usePlayers = () => useContext(Ctx);

// Opens the profile a shared link asks for, once (no remount of the page).
function OpenFromUrl({ slug, ready }: { slug: string | null; ready: boolean }) {
  const { open, people } = useRoster();
  const done = useRef(false);
  useEffect(() => {
    if (done.current || !ready || !slug || !people.some((p) => p.slug === slug)) return;
    done.current = true;
    open(slug, "url");
  }, [slug, ready, people, open]);
  return null;
}

export function TeamsPlayers({ children }: { children: ReactNode }) {
  const [players, setPlayers] = useState<DeckPlayer[] | null>(null);
  // A shared link (?player=football-men--name) opens that profile once the players are in.
  const [initial, setInitial] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/teams/deck")
      .then((r) => (r.ok ? r.json() : { players: [] }))
      .then((d: { players: DeckPlayer[] }) => {
        if (!alive) return;
        setPlayers(d.players);
        setInitial(new URLSearchParams(window.location.search).get("player"));
      })
      .catch(() => alive && setPlayers([]));
    return () => {
      alive = false;
    };
  }, []);
  const people = players ?? [];
  const bySlug = new Map(people.map((p) => [p.slug, p]));
  return (
    <Ctx.Provider value={players}>
      <RosterProvider people={people} initialPlayer={null}>
        <OpenFromUrl slug={initial} ready={people.length > 0} />
        {children}
        <ProfileDrawer
          squadLabel="NSU Games & Sports Club"
          heading="Players"
          honours={[]}
          details={(person) => {
            const p = bySlug.get(person.slug);
            return (
              <div className="mt-4 space-y-4">
                {p && (
                  <Link href={`/teams/${p.squad.slug}?player=${person.slug.split("--")[1] ?? ""}`} className="group inline-flex min-h-[40px] items-center gap-1.5 text-[15px] font-semibold text-[#f5f1e8] hover:text-[#3fcfca]">
                    {p.squad.label}
                    <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
                {person.bio && <p className="max-w-prose text-[15px] leading-relaxed text-[#f5f1e8]/75">{person.bio}</p>}
                {person.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center gap-2 text-[14px] font-semibold text-[#f5f1e8]/85 hover:text-[#3fcfca]">
                    <FacebookIcon className="h-4 w-4" />
                    Facebook
                  </a>
                ))}
              </div>
            );
          }}
        />
      </RosterProvider>
    </Ctx.Provider>
  );
}
