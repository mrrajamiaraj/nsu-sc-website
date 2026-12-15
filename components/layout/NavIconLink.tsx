"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { m as motion, type HTMLMotionProps, type TargetAndTransition } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const MotionLink = motion.create(Link);

// Each icon gets its own little hover gesture, on top of a shared lift.
const GESTURES: Record<string, TargetAndTransition> = {
  "/": { y: [0, -5, -2], transition: { duration: 0.4 } },
  "/events": { rotate: [0, -14, 10, 0], transition: { duration: 0.5 } },
  "/about": { scale: [1, 1.3, 1.15], transition: { duration: 0.35 } },
  "/teams": { rotate: [0, -10, 10, -4, 0], transition: { duration: 0.5 } },
  "/achievements": { rotate: [0, -16, 14, -8, 0], y: -2, transition: { duration: 0.55 } },
  "/alumni": { y: [0, -6, -3], rotate: [0, -14, -8], transition: { duration: 0.45 } },
  "/members": { scale: [1, 1.25, 1.15], transition: { duration: 0.35 } },
  "/blog": { rotate: [0, 8, -4, 0], x: [0, 2, 0], transition: { duration: 0.45 } },
  "/contact": { x: [0, -2, 2, -2, 0], y: -2, transition: { duration: 0.4 } },
  "/admin/login": { y: [0, -3, 0], rotate: [0, -8, 6, 0], transition: { duration: 0.4 } },
  "/admin": { scale: [1, 1.2, 1.1], transition: { duration: 0.35 } },
  // Join the club (an external sign-up form): a little welcoming pop.
  join: { scale: [1, 1.3, 1.15], y: -2, transition: { duration: 0.35 } },
};

const spring = { type: "spring" as const, stiffness: 400, damping: 22 };

/** The round 40px hit area every icon in the bar shares, link or button. */
const iconShell = (active: boolean) =>
  cn(
    "group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
    active ? "text-accent" : "text-ink/75 hover:text-hi",
  );

// What's inside it: the glow, the icon with its gesture, and the name in a tooltip.
function IconFace({ icon: Icon, label, active = false, gesture, tipAlign = "center" }: { icon: LucideIcon; label: string; active?: boolean; gesture: TargetAndTransition; tipAlign?: "center" | "end" }) {
  const reduceMotion = useReducedMotion();
  return (
    <>
      {/* Soft glow behind the icon: always on for the current page, fades in on hover. */}
      <motion.span
        aria-hidden
        className="absolute inset-0 rounded-full bg-accent/15"
        variants={{
          rest: { opacity: active ? 0.7 : 0, scale: active ? 1 : 0.6 },
          hover: { opacity: 1, scale: 1 },
          tap: { opacity: 1, scale: 0.92 },
        }}
        transition={spring}
      />

      <motion.span
        className="relative flex"
        variants={
          reduceMotion
            ? undefined
            : {
                rest: { scale: 1, y: 0, x: 0, rotate: 0, transition: spring },
                hover: { scale: 1.12, y: -1, ...gesture },
                tap: { scale: 0.85, transition: { duration: 0.1 } },
              }
        }
      >
        <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={active ? 2.25 : 1.75} />
      </motion.span>

      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-full mt-2 -translate-y-1 whitespace-nowrap rounded-lg border border-hi/10 bg-surface/95 px-2.5 py-1 text-xs font-medium text-hi opacity-0 shadow-panel transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100",
          tipAlign === "end" ? "right-0" : "left-1/2 -translate-x-1/2",
        )}
      >
        {label}
      </span>
    </>
  );
}

/** An icon in the bar that does something instead of leading somewhere (the theme switch). */
export function NavIconButton({ label, icon, gesture = {}, ...button }: { label: string; icon: LucideIcon; gesture?: TargetAndTransition } & Omit<HTMLMotionProps<"button">, "children" | "className">) {
  return (
    <motion.button type="button" initial="rest" animate="rest" whileHover="hover" whileFocus="hover" whileTap="tap" className={iconShell(false)} {...button}>
      <IconFace icon={icon} label={label} gesture={gesture} />
    </motion.button>
  );
}

export function NavIconLink({
  href,
  label,
  icon: Icon,
  active = false,
  external = false,
  underline,
  onHover,
  tipAlign = "center",
  className,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active?: boolean;
  /** Opens in a new tab (e.g. the club sign-up form). */
  external?: boolean;
  /** Show the sliding underline here (defaults to the current page). */
  underline?: boolean;
  onHover?: () => void;
  /** "end" right-aligns the tooltip, for the last icon in the bar (keeps it inside the window). */
  tipAlign?: "center" | "end";
  className?: string;
}) {
  const router = useRouter();
  const gesture = GESTURES[external ? "join" : href] ?? {};
  // Nine links in view on every page: prefetching them all on load is nine page payloads at
  // once on a phone. Each page is fetched when the visitor points at or touches its link.
  const warm = () => {
    if (!external) router.prefetch(href);
  };

  return (
    <MotionLink
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      prefetch={false}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      whileTap="tap"
      onPointerEnter={() => {
        warm();
        onHover?.();
      }}
      onTouchStart={warm}
      onFocus={() => {
        warm();
        onHover?.();
      }}
      className={cn(iconShell(active), className)}
    >
      <IconFace icon={Icon} label={label} active={active} gesture={gesture} tipAlign={tipAlign} />

      {(underline ?? active) && (
        <motion.span
          layoutId="nav-active-underline"
          className="absolute inset-x-2.5 -bottom-0.5 h-0.5 rounded-full bg-brand-gradient"
          transition={{ type: "spring", stiffness: 500, damping: 35 }}
        />
      )}
    </MotionLink>
  );
}
