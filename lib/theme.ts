// Dark is the club's brand theme and the default for first-time visitors (whatever the
// system setting); a visitor's choice is kept in localStorage. THEME_SCRIPT runs inline in
// <head> before anything paints, so a light-theme reload never flashes dark.

export type Theme = "dark" | "light";
export const THEME_KEY = "nsusc-theme";

export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");var d=document.documentElement;d.dataset.theme=t==="light"?"light":"dark";d.style.colorScheme=d.dataset.theme}catch(e){}`;

export function readTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

/** Switches the page theme; `origin` is where the circular reveal starts (the toggle). */
export function applyTheme(next: Theme, origin?: { x: number; y: number }) {
  const root = document.documentElement;
  const set = () => {
    root.dataset.theme = next;
    root.style.colorScheme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private mode or blocked storage: the theme still changes for this visit.
    }
    window.dispatchEvent(new CustomEvent("nsusc:theme", { detail: next }));
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished?: Promise<unknown> } };
  if (reduce) {
    set();
    return;
  }
  if (doc.startViewTransition && origin) {
    const r = Math.hypot(Math.max(origin.x, window.innerWidth - origin.x), Math.max(origin.y, window.innerHeight - origin.y));
    root.style.setProperty("--reveal-x", `${origin.x}px`);
    root.style.setProperty("--reveal-y", `${origin.y}px`);
    root.style.setProperty("--reveal-r", `${Math.ceil(r)}px`);
    // The switch's own "rise" waits for this (globals.css): an element that grows while Safari's
    // engine is changing the view can crash the page.
    root.dataset.themeTurning = "";
    const done = () => delete root.dataset.themeTurning;
    Promise.resolve(doc.startViewTransition(set)?.finished).then(done, done);
    return;
  }
  // No View Transitions (older Safari, Firefox, in-app browsers): a short colour cross-fade.
  root.classList.add("theme-fading");
  set();
  window.setTimeout(() => root.classList.remove("theme-fading"), 280);
}
