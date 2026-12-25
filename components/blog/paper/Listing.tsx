"use client";

import { useEffect, useState } from "react";
import { Archive, filterArchive, sheetCount, type ArchiveState } from "@/components/blog/paper/Archive";
import { FrontPage, type Fixture, type ResultGroup, type Weather } from "@/components/blog/paper/FrontPage";
import type { GazettePost } from "@/lib/blog";

// /blog: the front page sheet and the archive sheet under it. Filters and the archive page are
// kept in the address (?cat, ?year, ?sport, ?tag, ?page); the search filters live.
// Keys: / search, J/K next/previous story, ←/→ previous/next archive page.
export function Listing({
  posts,
  results,
  weather,
  fixture,
  logo,
  volume,
  initial,
}: {
  posts: GazettePost[];
  results: ResultGroup[];
  weather: Weather;
  fixture: Fixture | null;
  logo: string | null;
  volume: number;
  initial: ArchiveState;
}) {
  const [state, setState] = useState<ArchiveState>(initial);
  const [q, setQ] = useState("");
  const [direction, setDirection] = useState(1);
  const update = (next: Partial<ArchiveState>) =>
    setState((s) => {
      if (next.page !== undefined) setDirection(next.page >= s.page ? 1 : -1);
      return { ...s, ...next };
    });

  useEffect(() => {
    // Only once a reader has changed something. The first run comes before the link's own filters
    // are read (FromUrl), and would clear them from the address.
    if (state === initial) return;
    const url = new URL(window.location.href);
    for (const key of ["cat", "year", "sport", "tag", "page"] as const) url.searchParams.delete(key);
    if (state.cat) url.searchParams.set("cat", state.cat);
    if (state.year) url.searchParams.set("year", state.year);
    if (state.sport) url.searchParams.set("sport", state.sport);
    if (state.tag) url.searchParams.set("tag", state.tag);
    if (state.page > 2) url.searchParams.set("page", String(state.page));
    window.history.replaceState(window.history.state, "", url);
  }, [state, initial]);

  // A new search starts on the first archive sheet.
  const onQ = (value: string) => {
    setQ(value);
    if (state.page !== 2) update({ page: 2 });
  };

  const matches = filterArchive(posts, state, q).length;
  const lastPage = sheetCount(matches) + 1;

  useEffect(() => {
    let active = -1;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (e.metaKey || e.ctrlKey || e.altKey || (t instanceof Element && t.closest("input, textarea, select, [role='dialog']"))) return;
      if (e.key === "j" || e.key === "k") {
        const stories = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[data-story]"));
        if (stories.length === 0) return;
        const current = stories.indexOf(document.activeElement as HTMLAnchorElement);
        active = Math.max(0, Math.min(stories.length - 1, (current >= 0 ? current : active) + (e.key === "j" ? 1 : -1)));
        stories[active].focus({ preventScroll: true });
        stories[active].scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        setState((s) => {
          const page = Math.min(Math.max(s.page + (e.key === "ArrowRight" ? 1 : -1), 2), lastPage);
          if (page === s.page) return s;
          setDirection(page > s.page ? 1 : -1);
          document.getElementById("archive")?.scrollIntoView({ block: "start" });
          return { ...s, page };
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lastPage]);

  const onSection = (cat: string | null) => {
    update({ cat: cat ?? "", page: 2 });
    document.getElementById("archive")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="gazette-listing">
      <FrontPage posts={posts} results={results} weather={weather} fixture={fixture} logo={logo} volume={volume} q={q} onQ={onQ} onSection={onSection} matches={matches} />
      <Archive posts={posts} q={q} state={state} onState={update} direction={direction} />
    </div>
  );
}
