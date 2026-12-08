"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { can, type Access, type Action, type Section } from "@/lib/admin/permissions";
import { sectionOf } from "@/lib/admin/nav";

/**
 * The signed-in admin's access, for hiding what they can't use (rail items, Delete buttons,
 * Publish toggles, contact fields). Only a convenience: the server actions and the database
 * check every change themselves.
 */
const AccessContext = createContext<Access | null>(null);

export function AccessProvider({ access, children }: { access: Access | null; children: ReactNode }) {
  return <AccessContext.Provider value={access}>{children}</AccessContext.Provider>;
}

export const useAccess = () => useContext(AccessContext);

/**
 * Whether the admin may do `action` in `section`. Without a section, the one the current page
 * belongs to; pages outside any section (Bench, the Control Room) allow it. Outside the admin
 * shell (previews) everything is allowed.
 */
export function useCan(action: Action, section?: Section): boolean {
  const access = useContext(AccessContext);
  const pathname = usePathname() ?? "";
  const s = section ?? sectionOf(pathname);
  if (!access) return true;
  return !s || can(access, s, action);
}
