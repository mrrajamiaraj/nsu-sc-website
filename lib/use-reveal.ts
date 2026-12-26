"use client";

import { useEffect, useRef } from "react";

/**
 * Scroll entrance without hiding the server HTML: on mount, an element that is still below the
 * fold gets `waitClass` (hidden), then `inClass` when it scrolls into view; CSS does the
 * transition (see "Reveal on scroll" in app/globals.css). Anything already on screen paints at
 * once. Nothing happens with reduced motion.
 *
 * It shows at `threshold` of its own height, or once it fills a quarter of the screen: a section
 * many screens tall (any long section, on a phone held sideways) never has a fifth of itself in
 * view, and used to stay hidden.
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
        if (entry.intersectionRatio < threshold && entry.intersectionRect.height < window.innerHeight * 0.25) return;
        el.classList.add(inClass);
        io.disconnect();
      },
      // Reports at every fiftieth of its height on the way up to `threshold`.
      { threshold: [0, ...Array.from({ length: Math.ceil(threshold * 50) }, (_, i) => Math.min(threshold, (i + 1) / 50))] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [waitClass, inClass, threshold]);
  return ref;
}
