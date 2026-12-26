"use client";

// A client component on purpose: as a server component its links and logo image made Next load
// the homepage's code on every page (chunk lists are merged across the (site) route group).

import { banglaFont } from "@/lib/fonts";
import Link from "@/components/ui/WarmLink";
import { ClubMark } from "@/components/layout/ClubMark";
import { BackToTop } from "@/components/layout/BackToTop";
import { AdminFooterLink } from "@/components/layout/AdminLinks";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { FacebookIcon, InstagramIcon, LinkedinIcon, YoutubeIcon } from "@/components/ui/SocialIcons";
import { CONTACT_EXTRAS } from "@/lib/contact-extras";

// Only the club's own accounts, once their URLs are set in lib/contact-extras.ts;
// no links to platform homepages.
const ICONS = { Facebook: FacebookIcon, Instagram: InstagramIcon, YouTube: YoutubeIcon, LinkedIn: LinkedinIcon } as const;
const SOCIAL_LINKS = CONTACT_EXTRAS.socials.flatMap((account) =>
  account.url && account.label in ICONS
    ? [{ href: account.url, label: account.label, icon: ICONS[account.label as keyof typeof ICONS] }]
    : [],
);

const LINKS = [
  { href: "/events", label: "Events" },
  { href: "/teams", label: "Teams" },
  { href: "/achievements", label: "Achievements" },
  { href: "/members", label: "Members" },
  { href: "/alumni", label: "Alumni" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Footer({ logoUrl, email }: { logoUrl?: string | null; email: string }) {
  return (
    // Room at the end for the floating sound button (bottom right), so it never covers the theme
    // switch or the last links. From 1264px it sits beside them.
    <footer className="mt-24 border-t border-hi/10 px-4 pb-[calc(5rem+var(--safe-b))] pt-8 [@media(min-width:1264px)]:pb-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <Link href="/" prefetch={false} className="flex min-h-[44px] items-center gap-2 text-sm font-semibold text-hi">
          <ClubMark logoUrl={logoUrl} />
          NSU Games &amp; Sports Club
        </Link>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/60">
            {LINKS.map((link) => (
              <li key={link.href}>
                {/* The underline draws in from the left on hover. */}
                <Link
                  href={link.href}
                  className="tap-target bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[color,background-size] duration-200 hover:bg-[length:100%_1px] hover:text-hi focus-visible:bg-[length:100%_1px]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {SOCIAL_LINKS.length > 0 && (
          <div className="flex gap-2">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="flex h-9 w-9 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-hi/5 hover:text-hi"
              >
                <social.icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        )}
      </div>

      <BackToTop />

      <div className="mx-auto mt-6 flex max-w-6xl flex-col gap-1 text-xs text-ink/50 sm:flex-row sm:justify-between">
        <div>
          <p suppressHydrationWarning>© {new Date().getFullYear()} NSU Games &amp; Sports Club, North South University</p>
          <p className="mt-0.5">
            Built and maintained by the NSU SC panel ·{" "}
            <span lang="bn" className={`${banglaFont.variable} [font-family:var(--font-bangla),sans-serif]`}>
              খেলা হবে, NSU তে
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a href={`mailto:${email}`} className="tap-target self-start transition-colors hover:text-hi">
            {email}
          </a>
          <AdminFooterLink />
          {/* Phones and tablets: the theme switch here too (it's in the header bar from 1024px). */}
          <ThemeToggle size="sm" atEdge className="lg:hidden" />
        </div>
      </div>
    </footer>
  );
}
