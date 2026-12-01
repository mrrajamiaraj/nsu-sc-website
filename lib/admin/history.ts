/**
 * Change history helpers (public.revisions, supabase/migrations/0036). Pure, for unit tests.
 */

export interface Revision {
  id: number;
  table_name: string;
  row_key: string;
  action: "INSERT" | "UPDATE" | "DELETE";
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  admin_id: string | null;
  txid: number;
  created_at: string;
}

/** Tables the admin may restore into, with their primary-key columns. */
export const RESTORABLE: Record<string, string[]> = {
  achievements: ["id"],
  alumni: ["id"],
  alumni_class_years: ["id"],
  blog_posts: ["id"],
  event_series: ["id"],
  events: ["id"],
  members: ["id"],
  panels: ["id"],
  players: ["id"],
  registration_settings: ["id"],
  site_content: ["page_key"],
  sponsors: ["id"],
  team_staff: ["team_id", "member_id"],
  teams: ["id"],
  contact_details: ["person_type", "person_id"],
  team_officials: ["id"],
  event_matches: ["id"],
  event_awards: ["id"],
  event_partners: ["event_id", "sponsor_id"],
  event_organisers: ["event_id", "member_id"],
};

/** Parents before children, so a restored row's foreign keys exist. */
export const RESTORE_ORDER = [
  "panels",
  "alumni_class_years",
  "event_series",
  "teams",
  "sponsors",
  "events",
  "members",
  "players",
  "achievements",
  "alumni",
  "blog_posts",
  "team_staff",
  "team_officials",
  "event_matches",
  "event_awards",
  "event_partners",
  "event_organisers",
  "contact_details",
  "site_content",
  "registration_settings",
];

const IGNORED = new Set(["updated_at", "created_at"]);

export interface FieldChange {
  field: string;
  from: unknown;
  to: unknown;
}

/** Field-by-field differences between two versions of a row (timestamps ignored). */
export function diffRows(before: Record<string, unknown> | null, after: Record<string, unknown> | null): FieldChange[] {
  const keys = new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})]);
  const out: FieldChange[] = [];
  for (const field of Array.from(keys).sort()) {
    if (IGNORED.has(field)) continue;
    const from = before?.[field] ?? null;
    const to = after?.[field] ?? null;
    if (JSON.stringify(from) !== JSON.stringify(to)) out.push({ field, from, to });
  }
  return out;
}

/** A readable name for a row: its name or title, else its key. */
export function rowLabel(row: Record<string, unknown> | null, fallback: string): string {
  const v = row?.name ?? row?.title ?? row?.label ?? row?.page_key ?? row?.email;
  return typeof v === "string" && v.trim() ? v : fallback;
}

/** "photo_focus_x" -> "Photo focus x" */
export const fieldLabel = (field: string) => (field.charAt(0).toUpperCase() + field.slice(1)).replace(/_/g, " ");

/** A short display value: long text cut, arrays and objects summarised. */
export function shortValue(v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  if (Array.isArray(v)) return `${v.length} item${v.length === 1 ? "" : "s"}`;
  if (typeof v === "object") return "{…}";
  const s = String(v).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return s.length > 80 ? `${s.slice(0, 77)}…` : s;
}

/** The DELETE rows of one transaction in restore order. */
export function restorePlan(revisions: Revision[]): Revision[] {
  const rank = (t: string) => {
    const i = RESTORE_ORDER.indexOf(t);
    return i === -1 ? RESTORE_ORDER.length : i;
  };
  return revisions.filter((r) => r.action === "DELETE" && r.before && RESTORABLE[r.table_name]).sort((a, b) => rank(a.table_name) - rank(b.table_name) || a.id - b.id);
}
