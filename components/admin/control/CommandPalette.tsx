"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search, Zap } from "lucide-react";
import { NAV_ITEMS, QUICK_ACTIONS, visibleTo, type NavItem } from "@/lib/admin/nav";
import type { Access } from "@/lib/admin/permissions";
import { NAV_ICONS } from "@/components/admin/control/icons";
import { searchRecords, type SearchHit } from "@/app/admin/dashboard/search-actions";
import { cn } from "@/lib/utils";

type Entry = { key: string; label: string; detail: string; href: string; kind: "page" | "action" | "record" | "recent"; icon?: NavItem["icon"] };

const RECENT_KEY = "nsusc-admin-recent";
const readRecent = (): Entry[] => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as Entry[];
  } catch {
    return [];
  }
};
const remember = (entry: Entry) => {
  try {
    const list = [{ ...entry, kind: "recent" as const }, ...readRecent().filter((e) => e.href !== entry.href)].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    // Private mode: no recent list.
  }
};

const matches = (item: NavItem, q: string) => `${item.label} ${item.keywords ?? ""}`.toLowerCase().includes(q);

/**
 * ⌘K / Ctrl+K: jump to any section or record ("Eraj", "NCC"), or run a quick action
 * ("New event season"). Arrow keys move, Enter opens, Esc closes.
 */
export function CommandPalette({ open, onClose, access }: { open: boolean; onClose: () => void; access: Access | null }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [cursor, setCursor] = useState(0);
  const [recent, setRecent] = useState<Entry[]>([]);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setHits([]);
    setCursor(0);
    setRecent(readRecent());
    requestAnimationFrame(() => input.current?.focus());
  }, [open]);

  // Record search, debounced (250 ms after the last keystroke).
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setHits([]);
      return;
    }
    let live = true;
    const t = window.setTimeout(() => {
      searchRecords(q)
        .then((r) => live && setHits(r))
        .catch(() => live && setHits([]));
    }, 250);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [query]);

  const entries = useMemo<Entry[]>(() => {
    const q = query.trim().toLowerCase();
    const pages = NAV_ITEMS.filter((i) => visibleTo(i, access));
    const actions = QUICK_ACTIONS.filter((i) => visibleTo(i, access, "edit"));
    const page = (i: NavItem, kind: "page" | "action"): Entry => ({ key: `${kind}:${i.href}`, label: i.label, detail: kind === "page" ? "Go to" : "Action", href: i.href, kind, icon: i.icon });
    if (!q) return [...recent.map((r) => ({ ...r, key: `recent:${r.href}` })), ...actions.map((i) => page(i, "action")), ...pages.map((i) => page(i, "page"))];
    return [
      ...pages.filter((i) => matches(i, q)).map((i) => page(i, "page")),
      ...actions.filter((i) => matches(i, q)).map((i) => page(i, "action")),
      ...hits.map((h) => ({ key: h.id, label: h.label, detail: h.detail, href: h.href, kind: "record" as const })),
    ];
  }, [query, hits, recent, access]);

  useEffect(() => setCursor((c) => Math.min(c, Math.max(0, entries.length - 1))), [entries.length]);

  const go = (entry: Entry | undefined) => {
    if (!entry) return;
    remember(entry);
    onClose();
    router.push(entry.href);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-page/70 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-hi/15 bg-surface shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-hi/10 px-4">
          <Search aria-hidden className="h-4 w-4 text-ink/50" />
          <input
            ref={input}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setCursor((c) => Math.min(entries.length - 1, c + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setCursor((c) => Math.max(0, c - 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                go(entries[cursor]);
              } else if (e.key === "Escape") {
                onClose();
              }
            }}
            placeholder="Jump to a section or a name, or run an action…"
            aria-label="Search the admin"
            aria-controls="palette-list"
            aria-activedescendant={entries[cursor] ? `palette-${cursor}` : undefined}
            className="min-h-[52px] flex-1 bg-transparent text-[15px] text-hi placeholder:text-ink/45 focus:outline-none"
          />
          <kbd className="rounded border border-hi/15 px-1.5 py-0.5 font-mono text-[10px] text-ink/50">Esc</kbd>
        </div>
        <ul id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {entries.length === 0 && <li className="px-3 py-6 text-center text-sm text-ink/55">{query.trim().length < 2 ? "Type to search." : "Nothing found."}</li>}
          {entries.map((entry, i) => {
            const Icon = entry.icon ? NAV_ICONS[entry.icon] : entry.kind === "action" ? Zap : Search;
            return (
              <li
                key={entry.key}
                id={`palette-${i}`}
                role="option"
                aria-selected={i === cursor}
                onMouseEnter={() => setCursor(i)}
                onClick={() => go(entry)}
                className={cn("flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5", i === cursor ? "bg-accent/10 text-hi" : "text-ink/80")}
              >
                <Icon aria-hidden className={cn("h-4 w-4 shrink-0", i === cursor ? "text-accent" : "text-ink/50")} />
                <span className="min-w-0 flex-1 truncate text-sm">{entry.label}</span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-ink/45">{entry.kind === "recent" ? "Recent" : entry.detail}</span>
                {i === cursor && <CornerDownLeft aria-hidden className="h-3.5 w-3.5 shrink-0 text-ink/50" />}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
