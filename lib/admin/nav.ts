// The Control Room's sections, grouped as on the Dugout rail. Also feeds the ⌘K palette.
export type NavIcon =
  | "control"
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
  | "logs";

export interface NavItem {
  href: string;
  label: string;
  icon: NavIcon;
  exact?: boolean;
  /** Extra words the palette matches on. */
  keywords?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  { label: "Control room", items: [{ href: "/admin/dashboard", label: "Control Room", icon: "control", exact: true, keywords: "dashboard home overview" }] },
  {
    label: "Matchday",
    items: [
      { href: "/admin/dashboard/events", label: "Events", icon: "events", keywords: "seasons fixtures results tournaments" },
      { href: "/admin/dashboard/events/series", label: "Event series", icon: "series", keywords: "ncc nbl series" },
    ],
  },
  { label: "Squads", items: [{ href: "/admin/dashboard/teams", label: "Teams & players", icon: "teams", keywords: "squads players officials roster" }] },
  {
    label: "People",
    items: [
      { href: "/admin/dashboard/members", label: "Panel & members", icon: "members", keywords: "executive committee" },
      { href: "/admin/dashboard/members/panels", label: "Panels", icon: "panels", keywords: "term activate rollover" },
      { href: "/admin/dashboard/alumni", label: "Alumni", icon: "alumni", keywords: "past panels class years" },
    ],
  },
  { label: "Glory", items: [{ href: "/admin/dashboard/achievements", label: "Achievements", icon: "achievements", keywords: "trophies titles honours" }] },
  { label: "Newsroom", items: [{ href: "/admin/dashboard/blog", label: "Gazette", icon: "blog", keywords: "blog posts stories news" }] },
  { label: "Partners", items: [{ href: "/admin/dashboard/sponsors", label: "Partners", icon: "partners", keywords: "sponsors logos" }] },
  {
    label: "Site",
    items: [
      { href: "/admin/dashboard/home", label: "Home page", icon: "home", keywords: "logo tagline video featured" },
      { href: "/admin/dashboard/about", label: "About page", icon: "about", keywords: "history mission vision values" },
      { href: "/admin/dashboard/contact", label: "Contact details", icon: "contact", keywords: "email phone address hours" },
      { href: "/admin/dashboard/registration", label: "Registration", icon: "registration", keywords: "join sign up google form intake" },
    ],
  },
  { label: "Logs", items: [{ href: "/admin/dashboard/audit-log", label: "Audit log", icon: "logs", keywords: "history commentary activity" }] },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

/** The nav item a path belongs to: the longest matching href wins ("/events/series" over "/events"). */
export function activeItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.filter((i) => (i.exact ? pathname === i.href : pathname === i.href || pathname.startsWith(`${i.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0];
}

/** Quick actions for the palette. */
export const QUICK_ACTIONS: NavItem[] = [
  { href: "/admin/dashboard/events/new", label: "New event season", icon: "events", keywords: "create add tournament" },
  { href: "/admin/dashboard/members/new", label: "New member", icon: "members", keywords: "create add person panel" },
  { href: "/admin/dashboard/teams/new", label: "New squad", icon: "teams", keywords: "create add team" },
  { href: "/admin/dashboard/achievements/new", label: "New achievement", icon: "achievements", keywords: "create add trophy title" },
  { href: "/admin/dashboard/blog/new", label: "New Gazette story", icon: "blog", keywords: "create add post write" },
  { href: "/admin/dashboard/alumni/new", label: "New alumnus", icon: "alumni", keywords: "create add" },
  { href: "/admin/dashboard/sponsors/new", label: "New partner", icon: "partners", keywords: "create add sponsor" },
  { href: "/admin/dashboard/members/panels/new", label: "Start a new panel", icon: "panels", keywords: "rollover term" },
];
