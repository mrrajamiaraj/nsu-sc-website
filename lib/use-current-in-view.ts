"use client";

import { useEffect, type RefObject } from "react";

/** A row of tabs that scrolls sideways: brings the current one ([aria-current]) into sight when it changes. */
export function useCurrentInView(row: RefObject<HTMLElement | null>, current: string) {
  useEffect(() => {
    const list = row.current;
    const tab = list?.querySelector<HTMLElement>("[aria-current]:not([aria-current=false])");
    if (!list || !tab || list.scrollWidth <= list.clientWidth + 1) return;
    const a = list.getBoundingClientRect();
    const b = tab.getBoundingClientRect();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left: list.scrollLeft + b.left - a.left - (a.width - b.width) / 2, behavior: still ? "auto" : "smooth" });
  }, [row, current]);
}
