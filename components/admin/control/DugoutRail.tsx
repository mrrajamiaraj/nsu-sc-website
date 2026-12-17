"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { activeItem, navFor } from "@/lib/admin/nav";
import type { Access } from "@/lib/admin/permissions";
import { NAV_ICONS } from "@/components/admin/control/icons";
import { LaunchLight } from "@/components/admin/launch/LaunchLight";
import type { LaunchState } from "@/lib/launch/state";
import { cn } from "@/lib/utils";

/**
 * The Dugout rail: the Control Room's grouped navigation. The active section has a teal
 * "on air" light. From md up it can shrink to icons (remembered per browser); on phones it
 * slides in over the page from the Broadcast bar's menu button.
 */
export function DugoutRail({
  open,
  collapsed,
  onToggleCollapsed,
  access,
  pendingRequests = 0,
  launch = null,
}: {
  open: boolean;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  access: Access | null;
  /** Access requests waiting for the Super Admin: a badge on "Admin team". */
  pendingRequests?: number;
  /** The launch, for the light on "Launch Control" (Super Admin only). */
  launch?: { state: LaunchState; serverNow: number } | null;
}) {
  const pathname = usePathname();
  const active = activeItem(pathname);

  return (
    <nav
      id="admin-menu"
      aria-label="Control Room"
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-hi/10 bg-surface/70 transition-[width] duration-200",
        collapsed ? "md:w-[68px]" : "md:w-60",
        "max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-50 max-md:w-64 max-md:bg-surface max-md:transition-transform max-md:duration-200",
        open ? "max-md:translate-x-0" : "max-md:invisible max-md:-translate-x-full",
      )}
    >
      <div className={cn("flex items-center gap-2 border-b border-hi/10 px-4 py-4", collapsed && "md:justify-center md:px-2")}>
        <span aria-hidden className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="absolute inset-0 animate-ping rounded-full bg-accent/60 motion-reduce:animate-none" />
          <span className="relative h-2.5 w-2.5 rounded-full bg-accent" />
        </span>
        <div className={cn("min-w-0", collapsed && "md:hidden")}>
          <p className="font-display text-lg font-semibold uppercase leading-none tracking-wide text-hi">Control Room</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/50">NSU SC · Admin</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-3">
        {navFor(access).map((group) => (
          <div key={group.label} className="mb-3">
            <p className={cn("px-3 pb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/45", collapsed && "md:sr-only")}>{group.label}</p>
            <ul>
              {group.items.map((item) => {
                const on = active?.href === item.href;
                const Icon = NAV_ICONS[item.icon];
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={on ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "group relative flex min-h-[40px] items-center gap-3 rounded-lg px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        collapsed && "md:justify-center md:px-0",
                        on ? "bg-accent/10 font-semibold text-hi" : "text-ink/70 hover:bg-hi/5 hover:text-hi",
                      )}
                    >
                      {on && <span aria-hidden className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r bg-accent shadow-[0_0_10px_2px_rgba(63,207,202,0.55)]" />}
                      <Icon aria-hidden className={cn("h-4 w-4 shrink-0", on && "text-accent")} />
                      <span className={cn("truncate", collapsed && "md:sr-only")}>{item.label}</span>
                      {item.icon === "launch" && launch && <LaunchLight initial={launch.state} serverNow={launch.serverNow} collapsed={collapsed} />}
                      {item.href === "/admin/dashboard/team" && pendingRequests > 0 && (
                        <span
                          className={cn(
                            "ml-auto inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#3fcfca] px-1.5 font-mono text-[11px] font-semibold leading-5 text-[#002e2c]",
                            collapsed && "md:absolute md:right-1 md:top-1 md:ml-0 md:min-w-[16px] md:px-1 md:text-[9px] md:leading-4",
                          )}
                        >
                          <span className="sr-only">, </span>
                          {pendingRequests}
                          <span className="sr-only"> waiting</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-label={collapsed ? "Expand the menu" : "Collapse the menu to icons"}
        className="hidden min-h-[44px] items-center justify-center gap-2 border-t border-hi/10 text-xs text-ink/55 hover:text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent md:flex"
      >
        {collapsed ? <PanelLeftOpen aria-hidden className="h-4 w-4" /> : <PanelLeftClose aria-hidden className="h-4 w-4" />}
        <span className={cn(collapsed && "sr-only")}>Collapse</span>
      </button>
    </nav>
  );
}
