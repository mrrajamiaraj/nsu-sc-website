import type { Metadata } from "next";
import Link from "@/components/ui/WarmLink";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getSiteContent } from "@/lib/data/site-content";
import { getRegistrationSettings } from "@/lib/data/registration";
import { clubRegistration } from "@/lib/registration";
import { DEFAULT_CONTACT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const LINKS = [
  { href: "/events", label: "Fixtures and results" },
  { href: "/teams", label: "The squads" },
  { href: "/", label: "Home" },
];

// Any address the site doesn't know: the normal header and footer, one line, three ways back.
export default async function NotFound() {
  const [logoUrl, contactEmail, registration] = await Promise.all([getSiteContent("site_logo"), getSiteContent("contact_email"), getRegistrationSettings()]);

  return (
    <div className="site-type min-h-screen bg-page [font-family:var(--font-home),system-ui,sans-serif]">
      <Navbar logoUrl={logoUrl} joinUrl={clubRegistration(registration).formUrl} />
      <main className="mx-auto max-w-[1280px] px-6 pb-24 pt-40 lg:px-8 lg:pt-48">
        <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.18em] text-accent/80">404</p>
        <h1 className="mt-3 text-[clamp(3rem,1.8rem+6vw,7rem)] !font-extrabold uppercase leading-[0.9] text-ink">
          Offside.
          <span className="block text-transparent [-webkit-text-stroke:2px_rgb(var(--c-accent))]">No page here.</span>
        </h1>
        <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-ink/70">This page doesn&rsquo;t exist, or it moved when the site was rebuilt. Try one of these instead.</p>
        <ul className="mt-8 flex flex-col gap-3 sm:flex-row">
          {LINKS.map((link, i) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={
                  i === 0
                    ? "group inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#3fcfca] px-7 text-[16px] font-semibold text-[#002e2c] transition hover:bg-[#6fe0dc]"
                    : "inline-flex min-h-[52px] items-center gap-2 rounded-full border-2 border-ink/80 px-7 text-[16px] font-semibold text-ink transition hover:-translate-y-0.5 hover:border-ink hover:bg-hi/10"
                }
              >
                {link.label}
                {i === 0 && <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-1" />}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <Footer logoUrl={logoUrl} email={contactEmail ?? DEFAULT_CONTACT_EMAIL} />
    </div>
  );
}
