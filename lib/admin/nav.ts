// The Control Room's sections, grouped as on the Dugout rail. Also feeds the ⌘K palette.
// `section`: the item shows for admins who can view that section (none = every admin);
// `superOnly`: Super Admins only. The actions and the database enforce the same rules.
import { can, type Access, type Section } from "./permissions.ts";

export type NavIcon =
  | "control"
  | "launch"
  | "events"
  | "series"
  | "teams"
  | "members"
  | "panels"
  | "alumni"
  | "achievements"
  | "blog"
  | "partners"
  | "home"
  | "about"
  | "contact"
  | "registration"
  | "logs"
  | "admins"
  | "bench"
  | "backups";

export interface NavItem {
  href: string;
  label: string;
  icon: NavIcon;
  exact?: boolean;
  /** Extra words the palette matches on. */
  keywords?: string;
  section?: Section;
  superOnly?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Control room",
    items: [
      { href: "/admin/dashboard", label: "Control Room", icon: "control", exact: true, keywords: "dashboard home overview" },
      { href: "/admin/dashboard/launch", label: "Launch Control", icon: "launch", keywords: "go live countdown agm launch night reset rehearsal stage", superOnly: true },
    ],
  },
  {
    label: "Matchday",
    items: [
      { href: "/admin/dashboard/events", label: "Events", icon: "events", keywords: "seasons fixtures results tournaments", section: "events" },
      { href: "/admin/dashboard/events/series", label: "Event series", icon: "series", keywords: "ncc nbl series", section: "events" },
    ],
  },
  { label: "Squads", items: [{ href: "/admin/dashboard/teams", label: "Teams & players", icon: "teams", keywords: "squads players officials roster", section: "teams" }] },
  {
    label: "People",
    items: [
      { href: "/admin/dashboard/members", label: "Panel & members", icon: "members", keywords: "executive committee", section: "members" },
      { href: "/admin/dashboard/members/panels", label: "Panels", icon: "panels", keywords: "term activate rollover", section: "members" },
      { href: "/admin/dashboard/alumni", label: "Alumni", icon: "alumni", keywords: "past panels class years", section: "alumni" },
    ],
  },
  { label: "Glory", items: [{ href: "/admin/dashboard/achievements", label: "Achievements", icon: "achievements", keywords: "trophies titles honours", section: "achievements" }] },
  { label: "Newsroom", items: [{ href: "/admin/dashboard/blog", label: "Gazette", icon: "blog", keywords: "blog posts stories news", section: "gazette" }] },
  { label: "Partners", items: [{ href: "/admin/dashboard/sponsors", label: "Partners", icon: "partners", keywords: "sponsors logos", section: "partners" }] },
  {
    label: "Site",
    items: [
      { href: "/admin/dashboard/home", label: "Home page", icon: "home", keywords: "logo tagline video featured", section: "site" },
      { href: "/admin/dashboard/about", label: "About page", icon: "about", keywords: "history mission vision values", section: "site" },
      { href: "/admin/dashboard/contact", label: "Contact details", icon: "contact", keywords: "email phone address hours", section: "site" },
      { href: "/admin/dashboard/registration", label: "Registration", icon: "registration", keywords: "join sign up google form intake", section: "registration" },
    ],
  },
  {
    label: "Logs",
    items: [
      { href: "/admin/dashboard/audit-log", label: "Audit log", icon: "logs", keywords: "history commentary activity", section: "audit_log" },
      { href: "/admin/dashboard/bench", label: "Bench", icon: "bench", keywords: "deleted restore undo trash bin" },
      { href: "/admin/dashboard/team", label: "Admin team", icon: "admins", keywords: "admins roles invite users access requests permissions", superOnly: true },
      { href: "/admin/dashboard/backups", label: "Backups", icon: "backups", keywords: "database dump download restore vault", section: "backups" },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

/** The groups and items this admin may see. */
export function navFor(access: Access | null): NavGroup[] {
  return NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => visibleTo(i, access)) })).filter((g) => g.items.length > 0);
}
export function visibleTo(item: NavItem, access: Access | null, action: "view" | "edit" = "view"): boolean {
  if (!access) return false;
  if (item.superOnly) return access.superAdmin;
  return !item.section || can(access, item.section, action);
}

/** The section a path belongs to (for hiding Delete and Publish on that page). */
export function sectionOf(pathname: string): Section | undefined {
  return activeItem(pathname)?.section;
}

/** The nav item a path belongs to: the longest matching href wins ("/events/series" over "/events"). */
export function activeItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.filter((i) => (i.exact ? pathname === i.href : pathname === i.href || pathname.startsWith(`${i.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0];
}

/** Quick actions for the palette. */
export const QUICK_ACTIONS: NavItem[] = [
  { href: "/admin/dashboard/events/new", label: "New event season", icon: "events", keywords: "create add tournament", section: "events" },
  { href: "/admin/dashboard/members/new", label: "New member", icon: "members", keywords: "create add person panel", section: "members" },
  { href: "/admin/dashboard/teams/new", label: "New squad", icon: "teams", keywords: "create add team", section: "teams" },
  { href: "/admin/dashboard/achievements/new", label: "New achievement", icon: "achievements", keywords: "create add trophy title", section: "achievements" },
  { href: "/admin/dashboard/blog/new", label: "New Gazette story", icon: "blog", keywords: "create add post write", section: "gazette" },
  { href: "/admin/dashboard/alumni/new", label: "New alumnus", icon: "alumni", keywords: "create add", section: "alumni" },
  { href: "/admin/dashboard/sponsors/new", label: "New partner", icon: "partners", keywords: "create add sponsor", section: "partners" },
  { href: "/admin/dashboard/members/panels/new", label: "Start a new panel", icon: "panels", keywords: "rollover term", section: "members" },
];
