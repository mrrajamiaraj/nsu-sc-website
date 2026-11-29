"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, Pencil } from "lucide-react";
import { logoutAction } from "@/lib/auth-actions";
import { editHrefFor } from "@/lib/admin/use-admin-session";
import { cn } from "@/lib/utils";

const item =
  "flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3fcfca]";

// Floating pill for signed-in admins only (mounted by AdminFooterLink once the session is
// confirmed). On a season page it sits under that page's own "Edit season" bar.
export function AdminToolbar() {
  const pathname = usePathname();
  return (
    <div
      data-site-admin-toolbar
      role="region"
      aria-label="Admin tools"
      className="fixed bottom-[calc(1rem+var(--safe-b))] right-[calc(1rem+var(--safe-r))] z-[120] flex max-w-[calc(100vw-2rem)] items-center gap-0.5 rounded-full border border-white/15 bg-[#0b1a18]/95 p-1 pl-3 text-[#f5f1e8] shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur [font-family:var(--font-home),system-ui,sans-serif]"
    >
      <span className="mr-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#3fcfca]">Admin</span>
      <Link href={editHrefFor(pathname)} prefetch={false} className={cn(item, "bg-[#3fcfca] text-[#002e2c] hover:bg-[#6fe0dc]")}>
        <Pencil aria-hidden className="h-3.5 w-3.5" />
        <span>
          Edit<span className="hidden sm:inline"> this page</span>
        </span>
      </Link>
      <Link href="/admin" prefetch={false} className={cn(item, "hover:bg-white/10")} aria-label="Dashboard">
        <LayoutDashboard aria-hidden className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Dashboard</span>
      </Link>
      <form action={logoutAction}>
        <button type="submit" className={cn(item, "hover:bg-white/10")} aria-label="Log out">
          <LogOut aria-hidden className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </form>
    </div>
  );
}
