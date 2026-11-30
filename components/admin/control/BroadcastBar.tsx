"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, LogOut, Menu, Search, ShieldCheck } from "lucide-react";
import { logoutAction } from "@/lib/auth-actions";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { cn } from "@/lib/utils";

/**
 * The Broadcast bar across the top of the Control Room: the phone menu button, the ⌘K
 * search, a LIVE light linking to the public site, the theme switch and the profile menu.
 */
export function BroadcastBar({ email, menuOpen, onMenuClick, onSearch }: { email: string; menuOpen: boolean; onMenuClick: () => void; onSearch: () => void }) {
  const [profile, setProfile] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [mac, setMac] = useState(false);

  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);
  useEffect(() => {
    if (!profile) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setProfile(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setProfile(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [profile]);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-hi/10 bg-surface/80 px-3 py-2.5 backdrop-blur sm:gap-3 sm:px-5">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open the menu"
        aria-expanded={menuOpen}
        aria-controls="admin-menu"
        className="flex h-11 w-11 items-center justify-center rounded-lg text-ink/75 hover:text-hi md:hidden"
      >
        <Menu aria-hidden className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={onSearch}
        className="flex min-h-[40px] min-w-0 flex-1 items-center gap-2 rounded-lg border border-hi/10 bg-hi/5 px-3 text-left text-sm text-ink/55 hover:border-hi/20 hover:text-ink/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:max-w-md"
      >
        <Search aria-hidden className="h-4 w-4 shrink-0" />
        <span className="truncate">Search or jump to…</span>
        <kbd className="ml-auto hidden rounded border border-hi/15 px-1.5 py-0.5 font-mono text-[10px] sm:inline">{mac ? "⌘" : "Ctrl"} K</kbd>
      </button>

      <a
        href="/"
        target="_blank"
        rel="noopener"
        className="ml-auto hidden items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300 hover:bg-emerald-400/15 sm:flex"
        title="Open the public site in a new tab"
      >
        <span aria-hidden className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_2px_rgba(52,211,153,0.6)]" />
        Live
        <ExternalLink aria-hidden className="h-3 w-3" />
      </a>

      <ThemeToggle size="sm" className="shrink-0" />

      <div ref={box} className="relative shrink-0">
        <button
          type="button"
          onClick={() => setProfile((v) => !v)}
          aria-expanded={profile}
          aria-haspopup="menu"
          aria-label="Account"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-hi/15 bg-hi/5 font-display text-base font-semibold uppercase text-hi hover:bg-hi/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {email.charAt(0) || "?"}
        </button>
        <div role="menu" className={cn("absolute right-0 top-12 w-64 rounded-xl border border-hi/15 bg-surface p-2 shadow-xl", !profile && "hidden")}>
          <p className="truncate px-3 pt-2 text-sm text-hi">{email}</p>
          <p className="flex items-center gap-1.5 px-3 pb-2 pt-1 text-xs text-emerald-300">
            <ShieldCheck aria-hidden className="h-3.5 w-3.5" />
            Two-step sign-in on
          </p>
          <form action={logoutAction}>
            <button type="submit" role="menuitem" className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 text-sm text-ink/80 hover:bg-hi/5 hover:text-hi">
              <LogOut aria-hidden className="h-4 w-4" />
              Log out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
