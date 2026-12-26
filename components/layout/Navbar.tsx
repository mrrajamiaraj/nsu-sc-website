"use client";

import Link from "@/components/ui/WarmLink";
import { useSitePath } from "@/lib/use-site-path";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  GraduationCap,
  House,
  Info,
  Mail,
  Menu,
  Newspaper,
  Shield,
  Trophy,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { ClubMark } from "@/components/layout/ClubMark";
import { NavIconLink } from "@/components/layout/NavIconLink";
import { AdminMenuItem, AdminNavIcon } from "@/components/layout/AdminLinks";
import { ThemeNavIcon, ThemeToggle } from "@/components/layout/ThemeToggle";
import { giveFocusBack, useBackCloses } from "@/lib/popup";
import { cn } from "@/lib/utils";

// Every page, shown as an animated icon in the desktop bar and as a labelled row in the mobile menu.
const PRIMARY = [
  { href: "/events", label: "Events", icon: CalendarDays },
  { href: "/teams", label: "Teams", icon: Shield },
  { href: "/achievements", label: "Achievements", icon: Trophy },
  { href: "/about", label: "About", icon: Info },
];
const MORE = [
  { href: "/alumni", label: "Alumni", icon: GraduationCap },
  { href: "/members", label: "Members", icon: Users },
  { href: "/blog", label: "Blog", icon: Newspaper },
  { href: "/contact", label: "Contact", icon: Mail },
];
const HOME = { href: "/", label: "Home", icon: House };

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Closes the phone menu on Escape, Android's Back or a click outside it, and gives focus back to its button.
function useDismiss(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  // While the phone menu is open the page behind doesn't scroll (iOS included: the menu
  // scrolls inside itself), and focus moves to its first link.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    const header = ref.current;
    requestAnimationFrame(() => header?.querySelector<HTMLElement>("#mobile-menu a, #mobile-menu button")?.focus({ preventScroll: true }));
    return () => {
      html.style.overflow = previous;
      giveFocusBack(header?.querySelector<HTMLElement>("[aria-controls=mobile-menu]") ?? null, header);
    };
  }, [open, ref]);
  useBackCloses(open, close);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    const onClick = (event: MouseEvent) => ref.current && !ref.current.contains(event.target as Node) && close();
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open, close, ref]);
}

const joinButton =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-brand-gradient px-4 py-2 text-sm font-semibold text-night-950 shadow-glow transition hover:brightness-110 active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-page";

// How far the homepage scrolls (px) before the header's glass pill fades in.
const SCROLL_THRESHOLD = 48;

// Frosted glass, like the header bar itself.
const glassPanel = "rounded-2xl border border-hi/15 bg-surface/60 shadow-panel backdrop-blur-xl";

// `joinUrl` is the club sign-up form, set only while sign-ups are open; then
// "Join the club" is the strongest thing in the header.
export function Navbar({ logoUrl, joinUrl }: { logoUrl?: string | null; joinUrl: string | null }) {
  const pathname = useSitePath();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const topRef = useRef<HTMLSpanElement>(null);
  const isHome = pathname === "/";
  // Pages in the homepage's deep-teal style start with a clear bar that turns to glass on scroll.
  const isContact = pathname === "/contact";
  const clearAtTop = isHome || isContact || pathname === "/about" || pathname.startsWith("/achievements");
  // Contact page: the bar hides while scrolling down, returns on scroll up, turns solid after
  // the hero, and its teal underline follows the hovered icon.
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hoverHref, setHoverHref] = useState<string | null>(null);

  useDismiss(menuOpen, () => setMenuOpen(false), headerRef);

  // Navigating closes whatever was open.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // On the homepage (and Contact) the bar starts clear and its glass fades in once the
  // visitor has scrolled a little. Other pages always show the glass.
  useEffect(() => {
    if (!clearAtTop) {
      setScrolled(false);
      return;
    }
    // The browser reports when the strip at the very top leaves or returns, so nothing runs on
    // each scroll step (reading scrollY there made it redo the page's layout every time).
    const top = topRef.current;
    if (!top) return;
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    io.observe(top);
    return () => io.disconnect();
  }, [clearAtTop]);

  useEffect(() => {
    if (!isContact) {
      setHidden(false);
      setSolid(false);
      return;
    }
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 320);
      if (y < 120 || y < last - 6) setHidden(false);
      else if (y > last + 6) setHidden(true);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isContact]);

  const showGlass = !clearAtTop || scrolled || menuOpen;
  const activeHref = [HOME, ...PRIMARY, ...MORE].find((link) => isActive(pathname, link.href))?.href ?? null;

  return (
    <>
      {/* Marks the first stretch of the page, for the glass above. */}
      <span ref={topRef} aria-hidden className="pointer-events-none absolute left-0 top-0 w-px" style={{ height: SCROLL_THRESHOLD }} />
      <header
        ref={headerRef}
        // The clear bar at the top of Home sits on the dark photos, so it keeps the dark colours on both themes.
        data-theme={isHome && !showGlass ? "dark" : undefined}
        onFocusCapture={() => setHidden(false)}
        className={cn(
          // The min() sizes stop growing with the text, so the crest and Menu both fit at 200%.
          "fixed inset-x-0 top-[calc(1rem+var(--safe-t))] z-50 px-[min(1rem,5vw)] transition-transform duration-300 ease-out motion-reduce:transition-none",
          hidden && !menuOpen && "-translate-y-[140%]",
        )}
      >
        <div className="relative isolate mx-auto flex max-w-6xl items-center justify-between gap-[min(0.75rem,3.75vw)] px-[min(0.75rem,3.75vw)] py-2 sm:px-5">
          {/* The frosted-glass pill sits on its own layer, so fading it never moves the links. */}
          <span
            aria-hidden
            className={cn(
              // Homepage: the dark-teal glass, fading over 220ms. Other pages keep the standard bar glass.
              clearAtTop ? "nav-glass-teal" : "nav-shell",
              solid && "nav-solid",
              "pointer-events-none absolute inset-0 -z-10 transition-opacity duration-[220ms] ease-out motion-reduce:transition-none",
              showGlass ? "opacity-100" : "opacity-0",
            )}
          />
          <Link href="/" className="flex h-11 min-w-9 flex-wrap items-center gap-x-2.5 overflow-hidden text-sm font-bold text-hi lg:h-auto lg:min-h-[44px] lg:shrink-0 lg:flex-nowrap">
            <span className="flex h-11 shrink-0 items-center">
              <ClubMark logoUrl={logoUrl} />
            </span>
            {/* Two lines on the narrowest phones rather than cut off. With text enlarged so far that the
                name has no room beside Menu, it wraps out of sight and the crest stays. */}
            <span className="min-w-0 max-lg:min-w-[84px] max-lg:flex-1 text-[13px] leading-tight sm:text-sm lg:whitespace-nowrap">NSU Games &amp; Sports Club</span>
          </Link>

          {/* Desktop: every page as an animated icon (its name in a tooltip), then Join, then the small admin lock. */}
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex xl:gap-1.5" onPointerLeave={() => setHoverHref(null)}>
            {[HOME, ...PRIMARY, ...MORE].map((link) => (
              <NavIconLink
                key={link.href}
                href={link.href}
                label={link.label}
                icon={link.icon}
                active={isActive(pathname, link.href)}
                underline={isContact ? (hoverHref ?? activeHref) === link.href : undefined}
                onHover={isContact ? () => setHoverHref(link.href) : undefined}
              />
            ))}
            <span aria-hidden className="mx-1 h-6 w-px bg-hi/15" />
            <ThemeNavIcon />

            {/* Join the club: the same icon design as the others. While sign-ups are closed it leads to how to join instead. */}
            {joinUrl ? (
              <NavIconLink href={joinUrl} label="Join the club" icon={UserPlus} external />
            ) : (
              <NavIconLink href="/#register" label="How to join" icon={UserPlus} />
            )}
            <AdminNavIcon />
          </nav>

          {/* Phones and tablets: one clearly labelled Menu button. */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-hi/15 bg-hi/5 px-[min(0.875rem,4.4vw)] min-h-[44px] py-2 text-sm font-semibold text-hi backdrop-blur-md transition-colors hover:bg-hi/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden"
          >
            {menuOpen ? <X aria-hidden className="h-4 w-4" /> : <Menu aria-hidden className="h-4 w-4" />}
            Menu
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              // Scrolls inside itself, so every link stays reachable on short (landscape) screens.
              className={cn(glassPanel, "mx-auto mt-2 max-h-[calc(var(--dvh)*100-6rem)] max-w-6xl overflow-y-auto overscroll-contain p-3 lg:hidden")}
            >
              {joinUrl && (
                <a href={joinUrl} target="_blank" rel="noopener noreferrer" className={cn(joinButton, "mb-2 flex w-full py-3")}>
                  Join the club
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </a>
              )}
              <div className="mb-2 flex items-center justify-between gap-3 rounded-xl px-4 py-2">
                <span className="text-sm font-medium text-ink/70">Theme</span>
                <ThemeToggle size="sm" />
              </div>
              <nav aria-label="Mobile" className="grid gap-0.5">
                {[HOME, ...PRIMARY, ...MORE].map((link) => {
                  const active = isActive(pathname, link.href);
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors hover:bg-hi/10",
                        active ? "bg-hi/10 text-hi" : "text-ink/85",
                      )}
                    >
                      <Icon aria-hidden className={cn("h-4 w-4", active ? "text-accent" : "text-ink/60 group-hover:text-accent")} />
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
              {!joinUrl && (
                <Link href="/#register" className="mt-2 block rounded-xl border border-hi/10 px-4 py-3 text-base font-medium text-hi">
                  How to join
                </Link>
              )}
              <AdminMenuItem />
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
