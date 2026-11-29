"use client";

import { LazyMotion } from "framer-motion";
import type { ReactNode } from "react";

const loadFeatures = () => import("@/lib/motion-features").then((mod) => mod.default);

/**
 * Every animated element on the site is Framer Motion's light `m` component (imported as
 * `motion`), so the animation features aren't part of each page's first JavaScript: they load in
 * one shared chunk after hydration. Until then elements simply show their initial state.
 */
export function LazyMotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={loadFeatures}>{children}</LazyMotion>;
}
