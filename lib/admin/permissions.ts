/**
 * Admin permissions (supabase/migrations/0038). An admin is either a Super Admin (everything,
 * including the admin team) or an admin with a list of actions per section, optionally narrowed
 * to some squads or event series. The database enforces the same rules (private.has_permission,
 * private.can_manage_team); this file is what the server actions, the rail and the access
 * matrix read. Pure: no imports, so the node tests can load it.
 */

export const SECTIONS = [
  "events",
  "registration",
  "teams",
  "members",
  "alumni",
  "achievements",
  "gazette",
  "partners",
  "site",
  "media",
  "contacts",
  "inbox",
  "backups",
  "audit_log",
] as const;
export type Section = (typeof SECTIONS)[number];

export const ACTIONS = ["view", "edit", "publish", "delete"] as const;
export type Action = (typeof ACTIONS)[number];

export type Permissions = Partial<Record<Section, Action[]>>;

export interface Access {
  superAdmin: boolean;
  permissions: Permissions;
  /** Squads this admin may manage; empty = every squad. */
  squadIds: string[];
  /** Event series this admin may manage; empty = every series. */
  seriesIds: string[];
}

export const SECTION_LABEL: Record<Section, string> = {
  events: "Events",
  registration: "Registration",
  teams: "Teams",
  members: "Members",
  alumni: "Alumni",
  achievements: "Achievements",
  gazette: "Gazette",
  partners: "Partners",
  site: "Site pages",
  media: "Photos",
  contacts: "Contact details",
  inbox: "Inbox",
  backups: "Backups",
  audit_log: "Audit log",
};

export const SECTION_HELP: Record<Section, string> = {
  events: "Seasons, series, fixtures, results and galleries",
  registration: "The join form and intake settings",
  teams: "Squads, players and officials",
  members: "The panel, members and panel terms",
  alumni: "Alumni and class years",
  achievements: "Trophies and titles",
  gazette: "Stories on the blog",
  partners: "Sponsors and partners",
  site: "Home, About and Contact texts, logo, navigation",
  media: "Photo uploads",
  contacts: "Private phone numbers and emails",
  inbox: "Messages sent through the site",
  backups: "Database backups",
  audit_log: "Who changed what",
};

/**
 * Which actions mean something in each section. Publish exists only where something can be held
 * back: Gazette drafts, and making a panel the live one. Elsewhere saving is publishing.
 */
export const APPLIES: Record<Section, readonly Action[]> = {
  events: ["view", "edit", "delete"],
  registration: ["view", "edit"],
  teams: ["view", "edit", "delete"],
  members: ["view", "edit", "publish", "delete"],
  alumni: ["view", "edit", "delete"],
  achievements: ["view", "edit", "delete"],
  gazette: ["view", "edit", "publish", "delete"],
  partners: ["view", "edit", "delete"],
  site: ["view", "edit"],
  media: ["view", "edit", "delete"],
  contacts: ["view", "edit"],
  inbox: ["view", "edit", "delete"],
  backups: ["view", "edit"],
  audit_log: ["view"],
};

export const ACTION_LABEL: Record<Action, string> = { view: "View", edit: "Edit", publish: "Publish", delete: "Delete" };

/** What each action means in a section, for the matrix's tooltips. */
export function actionHelp(section: Section, action: Action): string {
  if (action === "view") return `See ${SECTION_LABEL[section]} in the admin`;
  if (action === "delete") return `Delete ${SECTION_LABEL[section].toLowerCase()} records`;
  if (action === "publish") return section === "gazette" ? "Put stories live (without it, stories stay drafts)" : "Make a panel the live one on the site";
  if (section === "media") return "Upload photos";
  if (section === "backups") return "Start a backup now";
  if (section === "contacts") return "Change or clear phone numbers and emails";
  return `Add and change ${SECTION_LABEL[section].toLowerCase()}`;
}

export const isSection = (v: unknown): v is Section => typeof v === "string" && (SECTIONS as readonly string[]).includes(v);
export const isAction = (v: unknown): v is Action => typeof v === "string" && (ACTIONS as readonly string[]).includes(v);

/**
 * Cleans a permissions object: known sections only, actions that apply there, in a fixed order,
 * and any action implies "view". Sections left empty are dropped.
 */
export function normalise(raw: unknown): Permissions {
  const out: Permissions = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const section of SECTIONS) {
    const list = (raw as Record<string, unknown>)[section];
    if (!Array.isArray(list)) continue;
    const picked = new Set(list.filter(isAction).filter((a) => APPLIES[section].includes(a)));
    if (picked.size) picked.add("view");
    const ordered = ACTIONS.filter((a) => picked.has(a));
    if (ordered.length) out[section] = ordered;
  }
  return out;
}

/** The access rule itself (same as private.has_permission): any action on a section implies view. */
export function can(access: Access | null | undefined, section: Section, action: Action = "view"): boolean {
  if (!access) return false;
  if (access.superAdmin) return true;
  const list = access.permissions[section] ?? [];
  return list.includes(action) || (action === "view" && list.length > 0);
}

/** Squad scope (private.team_in_scope): a null team means "creating a squad", unscoped only. */
export function teamInScope(access: Access | null | undefined, teamId: string | null): boolean {
  if (!access) return false;
  return access.superAdmin || access.squadIds.length === 0 || (teamId !== null && access.squadIds.includes(teamId));
}

/** Series scope (private.series_in_scope), the same way. */
export function seriesInScope(access: Access | null | undefined, seriesId: string | null): boolean {
  if (!access) return false;
  return access.superAdmin || access.seriesIds.length === 0 || (seriesId !== null && access.seriesIds.includes(seriesId));
}

// ---------------------------------------------------------------------------------------------
// Presets
// ---------------------------------------------------------------------------------------------

export type PresetKey = "super_admin" | "editor" | "events_manager" | "squad_manager" | "gazette_writer" | "viewer";

const CONTENT: Section[] = ["events", "registration", "teams", "members", "alumni", "achievements", "gazette", "partners", "site", "media"];
const all = (s: Section): Action[] => [...APPLIES[s]];

export const PRESETS: Record<PresetKey, { label: string; help: string; superAdmin: boolean; permissions: Permissions }> = {
  super_admin: { label: "Super Admin", help: "Everything, including the admin team.", superAdmin: true, permissions: {} },
  editor: {
    label: "Editor",
    help: "All content: view, edit and publish. No deleting, no contact details, no backups.",
    superAdmin: false,
    permissions: normalise(Object.fromEntries(CONTENT.map((s) => [s, ["view", "edit", "publish"]]))),
  },
  events_manager: {
    label: "Events Manager",
    help: "Events, registration and photos in full; can edit achievements.",
    superAdmin: false,
    permissions: normalise({ events: all("events"), registration: all("registration"), media: all("media"), achievements: ["view", "edit"] }),
  },
  squad_manager: {
    label: "Squad Manager",
    help: "Players and officials of the chosen squads; can upload photos.",
    superAdmin: false,
    permissions: normalise({ teams: ["view", "edit"], media: ["view", "edit"] }),
  },
  gazette_writer: {
    label: "Gazette Writer",
    help: "Writes Gazette stories as drafts; can upload photos.",
    superAdmin: false,
    permissions: normalise({ gazette: ["view", "edit"], media: ["view", "edit"] }),
  },
  viewer: {
    label: "Viewer",
    help: "Sees everything except contact details and backups. Changes nothing.",
    superAdmin: false,
    permissions: normalise(Object.fromEntries(SECTIONS.filter((s) => s !== "contacts" && s !== "backups").map((s) => [s, ["view"]]))),
  },
};

export const PRESET_KEYS = Object.keys(PRESETS) as PresetKey[];

const same = (a: Permissions, b: Permissions) => JSON.stringify(normalise(a)) === JSON.stringify(normalise(b));

/** The preset these permissions match exactly, if any. */
export function presetOf(access: Pick<Access, "superAdmin" | "permissions">): PresetKey | null {
  if (access.superAdmin) return "super_admin";
  return PRESET_KEYS.find((k) => !PRESETS[k].superAdmin && same(PRESETS[k].permissions, access.permissions)) ?? null;
}

export function presetLabel(access: Pick<Access, "superAdmin" | "permissions">): string {
  const key = presetOf(access);
  return key ? PRESETS[key].label : "Custom access";
}

// ---------------------------------------------------------------------------------------------
// Plain-language summary
// ---------------------------------------------------------------------------------------------

const list = (items: string[]) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

/**
 * "Can edit and publish Events and Registration for all series. Can upload photos. Cannot delete
 * or see contact details." `names` turns squad and series ids into names.
 */
export function summarise(access: Access, names: Record<string, string> = {}): string {
  if (access.superAdmin) return "Can do everything, including approving requests and changing other admins' access.";
  const p = normalise(access.permissions);
  const sections = SECTIONS.filter((s) => p[s]?.length);
  if (!sections.length) return "No access to any section yet.";

  const sentences: string[] = [];
  // Group the sections by what can be done there (photos and the audit log read better alone).
  const special = new Set<Section>(["media", "backups", "audit_log", "contacts"]);
  const groups = new Map<string, Section[]>();
  for (const s of sections.filter((x) => !special.has(x))) {
    const acts = (p[s] ?? []).filter((a) => a !== "view");
    const key = acts.length ? acts.join(",") : "view";
    groups.set(key, [...(groups.get(key) ?? []), s]);
  }
  const verbs: Record<string, string> = { edit: "edit", publish: "publish", delete: "delete" };
  for (const [key, secs] of Array.from(groups.entries())) {
    const what = list(secs.map((s) => SECTION_LABEL[s]));
    let scope = "";
    if (secs.includes("teams")) scope += access.squadIds.length ? ` for ${list(access.squadIds.map((id) => names[id] ?? "a chosen squad"))}` : secs.length === 1 ? " for every squad" : "";
    if (secs.includes("events")) scope += access.seriesIds.length ? ` for ${list(access.seriesIds.map((id) => names[id] ?? "a chosen series"))}` : " for all series";
    if (key === "view") sentences.push(`Can see ${what}${scope}.`);
    else sentences.push(`Can ${list(key.split(",").map((a) => verbs[a]))} ${what}${scope}.`);
  }
  if (p.media) sentences.push(p.media.includes("edit") ? `Can upload photos${p.media.includes("delete") ? " and delete them" : ""}.` : "Can see the photo library.");
  if (p.contacts) sentences.push(p.contacts.includes("edit") ? "Can see and change private contact details." : "Can see private contact details.");
  if (p.audit_log) sentences.push("Can read the audit log.");
  if (p.backups) sentences.push(p.backups.includes("edit") ? "Can download and start backups." : "Can download backups.");

  const cannot: string[] = [];
  if (!sections.some((s) => p[s]?.includes("delete"))) cannot.push("delete");
  if (!p.contacts) cannot.push("see contact details");
  if (cannot.length) sentences.push(`Cannot ${list(cannot)}.`);
  return sentences.join(" ");
}

/** The sections an admin can see, for chips on the staff pass. */
export const visibleSections = (access: Access): Section[] => (access.superAdmin ? [...SECTIONS] : SECTIONS.filter((s) => (access.permissions[s] ?? []).length > 0));

/**
 * The default access expiry: the end of the live panel's term. Uses panels.term_ends_on, else a
 * "2025-26" style year range in the panel's name (term taken to end on 31 December of the
 * second year). Null when neither is there. Returns YYYY-MM-DD.
 */
export function termEnd(panel: { name?: string | null; term_ends_on?: string | null } | null | undefined): string | null {
  if (!panel) return null;
  if (panel.term_ends_on) return panel.term_ends_on;
  const m = /(\d{4})\s*[-/–]\s*(\d{2,4})/.exec(panel.name ?? "");
  if (!m) return null;
  const end = m[2].length === 2 ? Number(m[1].slice(0, 2) + m[2]) : Number(m[2]);
  return Number.isFinite(end) && end >= Number(m[1]) ? `${end}-12-31` : null;
}
