"use client";

import type { ReactNode } from "react";
import { useAccess, useCan } from "@/components/admin/AccessProvider";
import { seriesInScope, teamInScope, type Action, type Section } from "@/lib/admin/permissions";

/**
 * Shows its children only when the admin may do `action` in `section`. `creates` adds the scope
 * rule for new records: admins limited to some squads or series can't add new ones.
 */
export function IfCan({ action = "edit", section, creates, children }: { action?: Action; section?: Section; creates?: "team" | "series"; children: ReactNode }) {
  const access = useAccess();
  const allowed = useCan(action, section);
  if (!allowed) return null;
  if (access && creates === "team" && !teamInScope(access, null)) return null;
  if (access && creates === "series" && !seriesInScope(access, null)) return null;
  return <>{children}</>;
}
