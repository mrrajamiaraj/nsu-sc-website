"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DugoutRail } from "@/components/admin/control/DugoutRail";
import { BroadcastBar } from "@/components/admin/control/BroadcastBar";
import { CommandPalette } from "@/components/admin/control/CommandPalette";
import { UndoToast } from "@/components/admin/control/UndoToast";
import type { Access } from "@/lib/admin/permissions";
import type { LaunchState } from "@/lib/launch/state";
import { AccessProvider } from "@/components/admin/AccessProvider";
import { ActivityPing } from "@/components/admin/ActivityPing";

const COLLAPSED_KEY = "nsusc-admin-rail";

// The Control Room frame: the Dugout rail on the left (a drawer on phones), the Broadcast bar
// on top, and the ⌘K palette over everything.
export function AdminShell({ email, access, pendingRequests = 0, launch = null, children }: { email: string; access: Access | null; pendingRequests?: number; launch?: { state: LaunchState; serverNow: number } | null; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [palette, setPalette] = useState(false);
  const pathname = usePathname();

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSED_KEY) === "1");
    } catch {
      // Private mode: start expanded.
    }
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleCollapsed = () =>
    setCollapsed((v) => {
      try {
        localStorage.setItem(COLLAPSED_KEY, v ? "0" : "1");
      } catch {
        // Not remembered in private mode.
      }
      return !v;
    });

  return (
    <AccessProvider access={access}>
    <ActivityPing />
    <div className="flex h-screen h-dvh bg-page">
      <DugoutRail open={menuOpen} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} access={access} pendingRequests={pendingRequests} launch={launch} />
      {menuOpen && <button type="button" aria-label="Close the menu" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 bg-page/70 md:hidden" />}
      <div className="flex min-w-0 flex-1 flex-col">
        <BroadcastBar email={email} menuOpen={menuOpen} onMenuClick={() => setMenuOpen(true)} onSearch={() => setPalette(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
      <CommandPalette open={palette} onClose={() => setPalette(false)} access={access} />
      <UndoToast />
    </div>
    </AccessProvider>
  );
}
