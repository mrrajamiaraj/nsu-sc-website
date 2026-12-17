"use client";

import { useEffect, useRef, useState } from "react";

/**
 * For decorative loops (a shuffling deck, a flipping scoreboard): true only once the page has
 * finished loading and gone idle, while the element is on screen and the tab is visible. Loops
 * that wait for this stay off the main thread while the page is loading, and stop when nobody
 * can see them.
 */
export function useLive<T extends HTMLElement>(): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [idle, setIdle] = useState(false);
  const [seen, setSeen] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const start = () => (ric ? ric(() => setIdle(true), { timeout: 3000 }) : window.setTimeout(() => setIdle(true), 1500));
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    const onVis = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("load", start);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, idle && seen && visible];
}
