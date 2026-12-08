import type { ReactNode } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { getAdminSession } from "@/lib/admin/session";
import { can, SECTION_LABEL, type Section } from "@/lib/admin/permissions";

/**
 * Wraps a module's pages (its layout.tsx): admins without View on the section get a short
 * explanation instead of the page. The rail already hides the section; this covers typed URLs.
 */
export async function SectionGate({ section, children }: { section: Section; children: ReactNode }) {
  const { access } = await getAdminSession();
  if (can(access, section, "view")) return <>{children}</>;
  return (
    <div className="mx-auto max-w-md pt-16 text-center">
      <Lock aria-hidden className="mx-auto h-8 w-8 text-accent" />
      <h1 className="mt-4 font-display text-2xl font-semibold uppercase tracking-wide text-hi">{SECTION_LABEL[section]} isn&apos;t in your access</h1>
      <p className="mt-2 text-sm text-ink/65">Your access doesn&apos;t include this. Ask the Super Admin.</p>
      <Link href="/admin/dashboard" className="mt-6 inline-flex min-h-[44px] items-center rounded-xl border border-hi/15 px-5 text-sm font-semibold text-hi hover:bg-hi/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
        Back to the Control Room
      </Link>
    </div>
  );
}
