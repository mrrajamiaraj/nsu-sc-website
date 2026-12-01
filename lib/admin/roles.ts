/**
 * Admin roles (supabase/migrations/0036). The database enforces them in its write rules; the
 * same lists guard each Server Action (requireAdmin) and decide which sections the Dugout rail
 * shows.
 */
export type AdminRole = "super_admin" | "editor" | "squad_manager" | "media";

export const ROLES: AdminRole[] = ["super_admin", "editor", "squad_manager", "media"];

export const ROLE_LABEL: Record<AdminRole, string> = {
  super_admin: "Super admin",
  editor: "Editor",
  squad_manager: "Squad manager",
  media: "Media",
};

export const ROLE_HELP: Record<AdminRole, string> = {
  super_admin: "Everything, including the admin list and settings.",
  editor: "All content: events, squads, people, achievements, Gazette, partners and site pages.",
  squad_manager: "Players and officials of the squads assigned to them.",
  media: "The Gazette (blog).",
};

export const EDITORS: AdminRole[] = ["super_admin", "editor"];
export const SQUADS: AdminRole[] = ["super_admin", "editor", "squad_manager"];
export const NEWSROOM: AdminRole[] = ["super_admin", "editor", "media"];
export const SUPER: AdminRole[] = ["super_admin"];

export const isRole = (v: unknown): v is AdminRole => typeof v === "string" && (ROLES as string[]).includes(v);

/** Whether `role` is one of `allowed` (no list = any admin). */
export const allows = (role: AdminRole | null, allowed?: readonly AdminRole[]) => Boolean(role) && (!allowed || allowed.includes(role as AdminRole));
