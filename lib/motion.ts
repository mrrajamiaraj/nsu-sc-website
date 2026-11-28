"use client";

import { useReducedMotion as useSystemReducedMotion } from "framer-motion";

// Reduced motion for the whole site: the visitor's own setting, or a phone that asked to save
// data (Android Data Saver) or has little memory (2 GB or less). On those, loops (the orbit,
// card shuffles, tickers, confetti, parallax) stay still. The flag is set before first paint
// by the small script in app/layout.tsx (html[data-lite]); CSS animations read it there too.

export function isLiteDevice(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.lite === "1";
}

export function useReducedMotion(): boolean {
  const system = useSystemReducedMotion();
  return Boolean(system) || isLiteDevice();
}
