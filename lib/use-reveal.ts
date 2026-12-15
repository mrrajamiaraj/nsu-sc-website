"use client";

import { useEffect, useRef } from "react";

/**
 * Scroll entrance without hiding the server HTML: on mount, an element that is still below the
 * fold gets `waitClass` (hidden), then `inClass` when it scrolls into view; CSS does the
 * transition (see "Reveal on scroll" in app/globals.css). Anything already on screen paints at
 * once. Nothing happens with reduced motion.
 */
export function useReveal<T extends HTMLElement>(waitClass = "reveal-wait", inClass = "reveal-in", threshold = 0.2) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The observer's first report says where the element is, without forcing a layout for each one.
    let waiting = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!waiting) {
          if (entry.boundingClientRect.top < window.innerHeight * 0.9) return io.disconnect();
          waiting = true;
          el.classList.add(waitClass);
          return;
        }
        if (!entry.isIntersecting) return;
        el.classList.add(inClass);
        io.disconnect();
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [waitClass, inClass, threshold]);
  return ref;
}
