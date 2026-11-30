"use client";

import { useState } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { Cutout, Silhouette, initials } from "@/components/teams/announcement/Cutout";
import type { PanelPerson } from "@/lib/contact-panel";

function Portrait({ person, size }: { person: PanelPerson; size: number }) {
  return (
    <span className="relative block shrink-0 overflow-hidden rounded-full bg-surface-2" style={{ width: size, height: size }}>
      {person.photo ? (
        <Cutout person={person} boxRatio={1} fill={1.45} align="top" sizes={`${size * 2}px`} />
      ) : (
        <>
          <Silhouette />
          <span aria-hidden className="absolute inset-0 flex items-center justify-center font-display font-extrabold text-ink/60" style={{ fontSize: size * 0.28 }}>
            {initials(person.name)}
          </span>
        </>
      )}
    </span>
  );
}

// ---- Header: four small overlapping faces next to the reply-time line. Hover or focus shows
// the name and role; they don't link anywhere.

export function PanelFaces({ people }: { people: PanelPerson[] }) {
  const [active, setActive] = useState<string | null>(null);
  if (people.length === 0) return null;
  return (
    <div className="flex items-center gap-3">
      <ul className="flex pl-1.5" aria-label="The panel">
        {people.map((p, i) => (
          <li key={p.id} className="relative -ml-1.5" style={{ zIndex: active === p.id ? 20 : people.length - i }}>
            <span
              tabIndex={0}
              role="img"
              aria-label={`${p.name}, ${p.role}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(p.id)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(p.id)}
              onBlur={() => setActive(null)}
              className="block rounded-full ring-2 ring-page focus-visible:outline-none focus-visible:ring-accent"
            >
              <Portrait person={p} size={40} />
            </span>
            <AnimatePresence>
              {active === p.id && (
                <motion.span
                  aria-hidden
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.15 }}
                  className="pointer-events-none absolute left-1/2 top-full z-30 mt-2 w-max -translate-x-1/2 rounded-lg border border-hi/15 bg-shade px-3 py-1.5 text-left shadow-xl"
                >
                  <span className="block text-[13px] font-semibold text-ink">{p.name}</span>
                  <span className="block text-[12px] text-ink/60">{p.role}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </li>
        ))}
      </ul>
      <p className="text-[14px] text-ink/65">The panel reads every message.</p>
    </div>
  );
}
