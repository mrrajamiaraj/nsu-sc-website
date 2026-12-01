/**
 * "Match commentary": audit-log rows written as short lines for the Control Room feed
 * ("21:04 · Eraj updated Md Rahim (Members)"). Pure, so it can be unit-tested.
 */

export interface AuditRow {
  id: string;
  action: string;
  target_table: string | null;
  target_id: string | null;
  actor_label: string | null;
  created_at: string;
}

export interface CommentaryLine {
  id: string;
  time: string; // "21:04", Dhaka time
  day: string; // "1 Dec"
  text: string;
  tone: "create" | "update" | "delete" | "login" | "other";
  href: string | null;
}

const SECTION: Record<string, { label: string; href: (id: string) => string | null }> = {
  members: { label: "Members", href: (id) => `/admin/dashboard/members/${id}/edit` },
  players: { label: "Players", href: () => "/admin/dashboard/teams" },
  teams: { label: "Teams", href: (id) => `/admin/dashboard/teams/${id}/edit` },
  events: { label: "Events", href: (id) => `/admin/dashboard/events/${id}/edit` },
  event_series: { label: "Event series", href: (id) => `/admin/dashboard/events/series/${id}/edit` },
  achievements: { label: "Achievements", href: (id) => `/admin/dashboard/achievements/${id}/edit` },
  blog_posts: { label: "Gazette", href: (id) => `/admin/dashboard/blog/${id}/edit` },
  alumni: { label: "Alumni", href: (id) => `/admin/dashboard/alumni/${id}/edit` },
  alumni_class_years: { label: "Alumni years", href: () => "/admin/dashboard/alumni/class-years" },
  sponsors: { label: "Partners", href: (id) => `/admin/dashboard/sponsors/${id}/edit` },
  panels: { label: "Panels", href: () => "/admin/dashboard/members/panels" },
  site_content: { label: "Site", href: () => "/admin/dashboard/home" },
  registration_settings: { label: "Registration", href: () => "/admin/dashboard/registration" },
};

const VERB: Array<[RegExp, string, CommentaryLine["tone"]]> = [
  [/^LOGIN_FAILED$/, "missed a sign-in", "login"],
  [/^LOGIN$/, "signed in", "login"],
  [/^MFA_ENROLLED$/, "set up two-step sign-in", "login"],
  [/^MFA_VERIFIED$/, "passed two-step sign-in", "login"],
  [/^PASSWORD_RESET$/, "reset their password", "login"],
  [/^BACKUP_DOWNLOADED$/, "downloaded a database backup", "other"],
  [/^BACKUP_STARTED$/, "started a database backup", "other"],
  [/^(CREATE|ADD)/, "added", "create"],
  [/^(DELETE|REMOVE)/, "removed", "delete"],
  [/^REORDER/, "reordered", "update"],
  [/^ACTIVATE/, "activated", "update"],
  [/^UPDATE/, "updated", "update"],
];

/** "md.rahim@x.com" -> "md.rahim"; a member's first name when known. */
export function actorName(label: string | null, names: Record<string, string> = {}): string {
  if (!label) return "Someone";
  const known = names[label.toLowerCase()];
  if (known) return known;
  return label.includes("@") ? label.split("@")[0] : label;
}

const dhaka = (iso: string, opts: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", ...opts });

/**
 * One line per audit row. `titles` maps target ids to the record's name, so the line can say
 * what changed ("updated NCC'26") rather than an id.
 */
export function commentary(row: AuditRow, titles: Record<string, string> = {}, names: Record<string, string> = {}): CommentaryLine {
  const [, verb, tone] = VERB.find(([re]) => re.test(row.action)) ?? [null, row.action.toLowerCase().replace(/_/g, " "), "other" as const];
  const section = row.target_table ? SECTION[row.target_table] : undefined;
  const title = row.target_id ? titles[row.target_id] : undefined;
  const what = tone === "login" ? "" : title ? ` ${title}` : section ? ` a record` : "";
  const where = tone !== "login" && section ? ` (${section.label})` : "";
  const deleted = tone === "delete";
  return {
    id: row.id,
    time: dhaka(row.created_at, { hour: "2-digit", minute: "2-digit", hour12: false }),
    day: dhaka(row.created_at, { day: "numeric", month: "short" }),
    text: `${actorName(row.actor_label, names)} ${verb}${what}${where}`,
    tone,
    href: !deleted && section && row.target_id ? section.href(row.target_id) : null,
  };
}
