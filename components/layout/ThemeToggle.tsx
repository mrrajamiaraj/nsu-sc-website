"use client";

import { useEffect, useState } from "react";
import { Moon as MoonIcon, Sun as SunIcon } from "lucide-react";
import { NavIconButton } from "@/components/layout/NavIconLink";
import { applyTheme, readTheme, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

// The crescent: one path, drawn on a 24px grid.
function Moon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8Z" />
    </svg>
  );
}

const SIZES = {
  sm: "h-7 w-[52px]", // phones
  md: "h-8 w-[60px]", // the header
  lg: "h-16 w-[120px]", // a showcase size
};

// The current theme, and the press that swaps it (the reveal starts from the pressed control).
function useTheme() {
  // The server renders dark (the default); the real theme is read once mounted.
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => {
    setTheme(readTheme());
    const onTheme = (e: Event) => setTheme((e as CustomEvent<Theme>).detail);
    window.addEventListener("nsusc:theme", onTheme);
    return () => window.removeEventListener("nsusc:theme", onTheme);
  }, []);
  const light = theme === "light";
  const toggle = (el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    const next: Theme = light ? "dark" : "light";
    setTheme(next);
    applyTheme(next, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };
  return { light, toggle };
}

/** The theme switch in the desktop header: one more icon in the row, a moon or a sun. */
export function ThemeNavIcon() {
  const { light, toggle } = useTheme();
  return (
    <NavIconButton
      role="switch"
      aria-checked={light}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      label={light ? "Light mode" : "Dark mode"}
      icon={light ? SunIcon : MoonIcon}
      gesture={{ rotate: [0, -18, 10, 0], transition: { duration: 0.5 } }}
      onClick={(e) => toggle(e.currentTarget)}
    />
  );
}

/**
 * Dark / light theme switch, built like a socket: in the dark theme the pill is pressed into
 * the surface with a glowing moon "LED"; in the light theme it pops up, glossy, with a
 * graphite moon. Pure CSS (.theme-socket in app/globals.css) and one inline SVG.
 */
export function ThemeToggle({ size = "md", atEdge = false, className }: { size?: keyof typeof SIZES; /** The switch sits at the right edge of the page. */ atEdge?: boolean; className?: string }) {
  const { light, toggle } = useTheme();
  const [pulse, setPulse] = useState(0);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={light}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      data-state={light ? "light" : "dark"}
      onClick={(e) => {
        setPulse((p) => p + 1);
        toggle(e.currentTarget);
      }}
      className={cn("theme-socket group relative inline-flex shrink-0 items-center justify-center rounded-full", SIZES[size], className)}
    >
      <span aria-hidden className="theme-socket-floor" />
      {/* key: each press replays the ripple and the moon's turn. */}
      <span key={`r${pulse}`} aria-hidden className={cn("theme-socket-ripple", pulse > 0 && "is-on")} />
      <span key={`m${pulse}`} className={cn("theme-socket-moon", pulse > 0 && "is-turning")}>
        <Moon className={size === "lg" ? "h-7 w-7" : size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </span>
      <span
        aria-hidden
        // Centred under a switch at the edge, the label sticks out and makes the page scroll sideways,
        // even while it can't be seen.
        className={cn(atEdge ? "right-0" : "left-1/2 -translate-x-1/2", "pointer-events-none absolute top-[calc(100%+10px)] hidden -translate-y-1 whitespace-nowrap rounded-lg border border-hi/10 bg-deep/95 px-2.5 py-1 text-xs font-medium text-ink opacity-0 shadow-panel transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 md:block")}
      >
        {light ? "Light mode" : "Dark mode"}
      </span>
    </button>
  );
}
