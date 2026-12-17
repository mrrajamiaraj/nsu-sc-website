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
  /** Admin-team rows carry the person's name here (the audit triggers in 0038). */
  metadata?: { name?: unknown } | null;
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
  site_launch: { label: "Launch", href: () => "/admin/dashboard/launch" },
  admins: { label: "Admin team", href: () => "/admin/dashboard/team?tab=admins" },
  admin_requests: { label: "Admin team", href: () => "/admin/dashboard/team?tab=requests" },
  admin_invites: { label: "Admin team", href: () => "/admin/dashboard/team?tab=invites" },
};

const VERB: Array<[RegExp, string, CommentaryLine["tone"]]> = [
  [/^LOGIN_FAILED$/, "missed a sign-in", "login"],
  [/^LOGIN$/, "signed in", "login"],
  [/^MFA_ENROLLED$/, "set up two-step sign-in", "login"],
  [/^MFA_VERIFIED$/, "passed two-step sign-in", "login"],
  [/^PASSWORD_RESET$/, "reset their password", "login"],
  [/^BACKUP_DOWNLOADED$/, "downloaded a database backup", "other"],
  [/^BACKUP_STARTED$/, "started a database backup", "other"],
  // The admin team (written by database triggers, supabase/migrations/0038).
  [/^ADMIN_ADDED$/, "gave admin access to", "create"],
  [/^ADMIN_REMOVED$/, "removed admin access for", "delete"],
  [/^ADMIN_DEACTIVATED$/, "deactivated", "update"],
  [/^ADMIN_REACTIVATED$/, "reactivated", "update"],
  [/^ADMIN_MADE_SUPER$/, "made a Super Admin:", "update"],
  [/^ADMIN_ACCESS_CHANGED$/, "changed the access of", "update"],
  [/^ADMIN_REQUEST_RECEIVED$/, "asked for admin access", "other"],
  [/^ADMIN_REQUEST_APPROVED$/, "approved an admin request", "create"],
  [/^ADMIN_REQUEST_REJECTED$/, "turned down an admin request", "update"],
  [/^ADMIN_REQUEST_WITHDRAWN$/, "withdrew their admin request", "other"],
  [/^ADMIN_REQUEST_INFO_ASKED$/, "asked an applicant for more information", "other"],
  [/^ADMIN_INVITED$/, "invited an admin", "create"],
  [/^ADMIN_INVITE_REVOKED$/, "revoked an admin invitation", "delete"],
  [/^ADMIN_INVITE_ACCEPTED$/, "accepted an admin invitation", "create"],
  [/^ADMIN_INVITE_RESENT$/, "resent an admin invitation", "other"],
  // Launch Control (supabase/migrations/0041).
  [/^LAUNCH_GO$/, "pressed GO LIVE", "create"],
  [/^LAUNCH_ABORT$/, "stopped the launch", "delete"],
  [/^LAUNCH_RESET$/, "put the launch countdown up", "update"],
  [/^LAUNCH_SETTINGS$/, "changed the launch settings", "update"],
  [/^LAUNCH_REHEARSE$/, "ran a launch rehearsal", "other"],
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
  const named = typeof row.metadata?.name === "string" && row.metadata.name ? row.metadata.name : undefined;
  const title = (row.target_id ? titles[row.target_id] : undefined) ?? named;
  // Admin-team lines name the person (or are whole sentences already) and need no "(section)".
  const team = row.target_table?.startsWith("admin") || row.target_table === "site_launch";
  const what = tone === "login" ? "" : row.target_table === "admins" ? ` ${title ?? "someone"}` : team ? "" : title ? ` ${title}` : section ? ` a record` : "";
  const where = tone !== "login" && section && !team ? ` (${section.label})` : "";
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
