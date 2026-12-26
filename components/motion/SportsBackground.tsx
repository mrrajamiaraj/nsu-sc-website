"use client";

import { useSitePath } from "@/lib/use-site-path";
import { CircleDot, Dumbbell, Flag, Medal, Target, Trophy } from "lucide-react";

const ICONS: { Icon: typeof Trophy; top: string; left: string; size: number; color: string }[] = [
  { Icon: Trophy, top: "10%", left: "5%", size: 64, color: "text-accent/10" },
  { Icon: Medal, top: "20%", left: "88%", size: 52, color: "text-teal-400/10" },
  { Icon: Dumbbell, top: "46%", left: "9%", size: 58, color: "text-purple-400/10" },
  { Icon: CircleDot, top: "58%", left: "84%", size: 70, color: "text-amber-400/10" },
  { Icon: Target, top: "76%", left: "6%", size: 50, color: "text-accent/10" },
  { Icon: Flag, top: "88%", left: "72%", size: 56, color: "text-teal-400/10" },
];

// Faint sport icons fixed behind the page. They never move (moving them kept the processor busy
// the whole time a page was open), and phones don't get them. No negative z-index: rendered
// first in the (site) layout, so real content stacks on top.
export function SportsBackground() {
  // The homepage is photo-led; Teams, Alumni and Events have their own stages.
  const pathname = useSitePath();
  if (pathname === "/" || /^\/(alumni|teams|events)(\/|$)/.test(pathname)) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 hidden overflow-hidden md:block">
      {ICONS.map(({ Icon, top, left, size, color }) => (
        <Icon key={top} size={size} strokeWidth={1} className={`absolute ${color}`} style={{ top, left }} />
      ))}
    </div>
  );
}
