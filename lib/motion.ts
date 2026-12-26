"use client";

import { useSyncExternalStore } from "react";

// Reduced motion for the whole site: the visitor's own setting, or a phone that asked to save
// data (Android Data Saver) or has little memory (2 GB or less). On those, loops (the orbit,
// card shuffles, tickers, confetti, parallax) stay still. The flag is set before first paint
// by the small script in app/layout.tsx (html[data-lite]); CSS animations read it there too.

export function isLiteDevice(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.lite === "1";
}

const list = () => window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(onChange: () => void) {
  const query = list();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
/** The answer right now, in the browser: for an effect that plays something once, on load. */
export const prefersReducedMotion = () => list().matches || isLiteDevice();

// The server can't know, so the first render in the browser says "no" like the server did, and
// the real answer follows at once. Answering straight away made that render differ from the
// HTML, and React then threw the page away and built it again.
// So anything that reads this only once, on that first render, would keep the wrong answer: give a
// motion element whose starting pose depends on it a `key` that changes with it, and let an effect
// that runs once on load ask prefersReducedMotion() instead.
const onServer = () => false;

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, onServer);
}
