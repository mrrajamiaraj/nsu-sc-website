"use client";

import { m as motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

// Enter-only fade/rise on route change. The first page a visitor loads paints straight from
// the server HTML (no opacity 0 waiting for scripts); only later in-app navigations fade in.
// Deliberately no exit animation via AnimatePresence: Next.js's App Router already swaps
// `children` to the new route's resolved server content by the time this re-renders, so there
// is no stable "old" subtree left to animate out.
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // The Trophy Room opens each story at /achievements/<slug> over the same page (History API), so those
  // paths count as one page here (no remount, no re-fade).
  const page = pathname.startsWith("/achievements") ? "/achievements" : pathname;
  const first = useRef(true);
  useEffect(() => {
    first.current = false;
  }, []);

  return (
    <motion.div key={page} initial={first.current ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
