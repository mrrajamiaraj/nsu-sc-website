"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { LayoutDashboard, Lock } from "lucide-react";
import { NavIconLink } from "@/components/layout/NavIconLink";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { cn } from "@/lib/utils";

// Loaded only once an admin session is confirmed, so visitors never download it.
const AdminToolbar = dynamic(() => import("@/components/layout/AdminToolbar").then((m) => m.AdminToolbar), { ssr: false });

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3fcfca] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b2524]";

const target = (admin: boolean) =>
  admin ? { href: "/admin", label: "Admin panel", icon: LayoutDashboard } : { href: "/admin/login", label: "Admin login", icon: Lock };

/** Desktop header: a small lock (or dashboard) icon at the far right of the nav pill. */
export function AdminNavIcon() {
  const { href, label, icon } = target(useAdminSession());
  return (
    <NavIconLink href={href} label={label} icon={icon} tipAlign="end" className="text-[#f5f1e8]/60 hover:text-[#f5f1e8]" />
  );
}

/** Phone menu: the last row, under a divider, smaller than the page links. */
export function AdminMenuItem() {
  const { href, label, icon: Icon } = target(useAdminSession());
  return (
    <div className="mt-2 border-t border-white/10 pt-2">
      <Link
        href={href}
        prefetch={false}
        aria-label={label}
        className={cn("flex min-h-[44px] items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-[#f5f1e8]/60 transition-colors hover:bg-white/10 hover:text-[#f5f1e8]", focusRing)}
      >
        <Icon aria-hidden className="h-3.5 w-3.5" />
        {label}
      </Link>
    </div>
  );
}

/** Footer bottom row, next to the email. Also mounts the admin toolbar for signed-in admins. */
export function AdminFooterLink() {
  const admin = useAdminSession();
  const { href, label, icon: Icon } = target(admin);
  return (
    <>
      <Link
        href={href}
        prefetch={false}
        aria-label={label}
        className={cn(
          "tap-target inline-flex items-center gap-1.5 rounded text-[13px] text-[#f5f1e8]/50 underline-offset-4 transition-colors [font-family:var(--font-home),system-ui,sans-serif] hover:text-[#f5f1e8] hover:underline",
          focusRing,
        )}
      >
        <Icon aria-hidden className="h-3.5 w-3.5" />
        {label}
      </Link>
      {admin && <AdminToolbar />}
    </>
  );
}
