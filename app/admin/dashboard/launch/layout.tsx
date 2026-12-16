import type { ReactNode } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { getAdminSession } from "@/lib/admin/session";

// Launch Control is the Super Admin's alone.
export default async function LaunchLayout({ children }: { children: ReactNode }) {
  const { access } = await getAdminSession();
  if (access?.superAdmin) return <>{children}</>;
  return (
    <div className="mx-auto max-w-md pt-16 text-center">
      <Lock aria-hidden className="mx-auto h-8 w-8 text-accent" />
      <h1 className="mt-4 font-display text-2xl font-semibold uppercase tracking-wide text-hi">Super Admin only</h1>
      <p className="mt-2 text-sm text-ink/65">Your access doesn&apos;t include this. Ask the Super Admin.</p>
      <Link href="/admin/dashboard" className="mt-6 inline-flex min-h-[44px] items-center rounded-xl border border-hi/15 px-5 text-sm font-semibold text-hi hover:bg-hi/5">
        Back to the Control Room
      </Link>
    </div>
  );
}
