import { normalise, type Permissions } from "./permissions.ts";

/**
 * Reads the access matrix form (components/admin/team/AccessMatrix.tsx): `role`, a `perm`
 * checkbox per "section:action", `squadIds`, `seriesIds` and `expiresOn` (YYYY-MM-DD). Pure,
 * for the node tests.
 */
export interface AccessChoice {
  role: "super_admin" | "admin";
  permissions: Permissions;
  squadIds: string[];
  seriesIds: string[];
  /** ISO timestamp: the end of that day in Dhaka. Null = no expiry. */
  expiresAt: string | null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function readAccess(form: { getAll(name: string): unknown[]; get(name: string): unknown }): AccessChoice | { error: string } {
  const role = form.get("role") === "super_admin" ? "super_admin" : "admin";
  const raw: Record<string, string[]> = {};
  for (const v of form.getAll("perm")) {
    const [section, action] = String(v).split(":");
    if (section && action) (raw[section] ??= []).push(action);
  }
  const permissions = role === "super_admin" ? {} : normalise(raw);
  if (role === "admin" && Object.keys(permissions).length === 0) return { error: "Tick at least one section, or choose a preset." };

  const ids = (name: string) => Array.from(new Set(form.getAll(name).map(String).filter((v) => UUID.test(v))));
  // Scopes only mean something when the section is ticked.
  const squadIds = role === "admin" && permissions.teams ? ids("squadIds") : [];
  const seriesIds = role === "admin" && permissions.events ? ids("seriesIds") : [];

  let expiresAt: string | null = null;
  const on = String(form.get("expiresOn") ?? "").trim();
  if (on && role === "admin") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(on) || Number.isNaN(Date.parse(`${on}T00:00:00Z`))) return { error: "Enter the expiry as a date." };
    expiresAt = new Date(`${on}T23:59:59+06:00`).toISOString();
    if (Date.parse(expiresAt) <= Date.now()) return { error: "The expiry date has to be in the future." };
  }
  return { role, permissions, squadIds, seriesIds, expiresAt };
}
