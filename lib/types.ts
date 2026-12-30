// Domain types. Field names follow the database columns (camelCased by lib/mappers.ts).

export type EventStatus = "Upcoming" | "Running" | "Finished";

// A recurring event (e.g. "NSU Basketball League", NBL); each `Event` is one of its seasons.
export interface EventSeries {
  id: string;
  name: string;
  abbreviation: string;
  sport: string | null;
  description: string | null;
}

export interface Event {
  id: string;
  name: string;
  seriesId: string | null;
  seasonNumber: number | null;
  registrationOpens: string | null; // ISO date
  registrationDeadline: string | null; // ISO date
  registrationUrl: string | null;
  matchCount: number | null;
  prizeFirst: string | null;
  prizeSecond: string | null;
  prizeThird: string | null;
  galleryCaptions: Record<string, string>; // photo URL -> caption
  date: string | null; // ISO date; null when unknown (older imported events)
  yearOnly: boolean; // only the year of `date` is known
  endDate: string | null; // last day of a multi-day event; null for single-day events
  venue: string | null;
  description: string;
  bannerImage: string | null;
  gallery: string[];
  status: EventStatus;
  teamCount: number | null;
  participantCount: number | null;
  winners: string | null;
  runnersUp: string | null;
  secondRunnerUp: string | null;
  manOfTournament: string | null;
  prizePool: string | null;
  /** Programme details (columns from docs/proposals/events-schema.sql). */
  details?: EventDetails;
}

export interface EventFaq {
  q: string;
  a: string;
}

export interface EventDetails {
  teamSize: string | null;
  registrationFee: string | null;
  slots: number | null;
  slotsTaken: number | null;
  rulesUrl: string | null;
  highlightsUrl: string | null;
  spectators: number | null;
  finalScore: string | null;
  /** Result category -> photo URL of the champions. */
  championPhotos: Record<string, string>;
  faqs: EventFaq[];
}

export interface Team {
  id: string;
  name: string;
  description: string;
  bannerImage: string | null;
  nickname: string | null;
  achievement: string | null;
}

export type PlayerGender = "Male" | "Female";

export interface Player {
  id: string;
  teamId: string;
  name: string;
  photo: string | null;
  email: string;
  phone: string | null;
  /** Email and phone are visible to visitors only when this is on (contact_details.show_publicly). */
  showContactPublicly: boolean;
  facebook: string | null;
  position: string; // free text; may carry a jersey number ("Libero (L) · #19") or a staff role
  bio: string;
  sortOrder: number;
  gender: PlayerGender | null; // set on mixed teams to split the roster; null otherwise
}

export type MemberTier = "Executive" | "Sub-Executive" | "General" | "Faculty Advisor";

export interface Panel {
  id: string;
  name: string;
  isActive: boolean;
}

export interface Member {
  id: string;
  panelId: string;
  name: string;
  photo: string | null;
  designation: string | null;
  tier: MemberTier;
  email: string | null;
  phone: string | null;
  facebook: string | null;
  linkedin: string | null;
  additionalInfo: string | null; // shown as the bio
  // Album fields (docs/proposals/members-album.sql); null until that runs or until filled in.
  department: string | null;
  batch: string | null;
  sport: string | null;
  instagram: string | null;
  whatsapp: string | null;
  /** Email, phone and WhatsApp are visible to visitors only when this is on (contact_details.show_publicly). */
  showContactPublicly: boolean;
  /** Portrait crop, set by hand for a photo the automatic framing gets wrong. null = automatic. */
  photoFocusX: number | null; // 0–100, % across
  photoFocusY: number | null; // 0–100, % down
  photoZoom: number | null; // 1 = fit the card's height
  sortOrder: number;
  /** Off the public site for now (migration 0045). Only admin pages ever get a hidden member. */
  isHidden: boolean;
}

export type OfficialRole = "Team Manager" | "Coach" | "Team In-Charge";
export const OFFICIAL_ROLES: OfficialRole[] = ["Team Manager", "Coach", "Team In-Charge"];

/**
 * One of a squad's officials. A club member is linked (memberId): name and photo come from the
 * member record. Someone outside the club has a name and photo of their own.
 */
export interface TeamOfficial {
  id: string;
  teamId: string;
  memberId: string | null;
  member: Member | null;
  name: string;
  photo: string | null;
  role: OfficialRole;
  sortOrder: number;
}

export interface RegistrationSettings {
  isOpen: boolean;
  googleFormUrl: string | null;
  nextIntakeDate: string | null; // ISO date
}

export interface QuickStats {
  memberCount: number;
  teamCount: number;
  eventCount: number;
  yearsAsClub: number | null; // derived from the About page's "Established" year; null when unset
}

// Admin-managed year labels (e.g. "2022-2025"); sortOrder sets tab and section order.
export interface AlumniClassYear {
  id: string;
  label: string;
  sortOrder: number;
}

export interface AlumniProfile {
  id: string;
  name: string;
  photo: string | null;
  classYearId: string;
  classYear: string; // the class year's label, joined for display
  tier: "Executive" | "Sub-Executive"; // the panel tier they served on
  team: string | null;
  currentRole: string | null;
  quote: string | null;
  facebook: string | null;
  phone: string | null;
  /** Kept from before alumni phones became public (supabase/migrations/0040); the phone shows either way. */
  showContactPublicly: boolean;
  sortOrder: number; // order within its (class year, tier) group
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage: string | null;
  author: string;
  date: string; // ISO date
  readTimeMinutes: number;
  /** "draft" stories aren't on the site (supabase/migrations/0038). */
  status: "draft" | "published";
  // Gazette fields (docs/proposals/blog-gazette.sql); null until that SQL has been run.
  slug: string | null;
  sport: string | null;
  authorRole: string | null;
  authorPhoto: string | null;
  coverCredit: string | null;
  coverCaption: string | null;
  tags: string[];
  relatedEventId: string | null;
  relatedAchievementId: string | null;
  relatedTeamId: string | null;
  // Site pages shown with the story ("Futsal events", "Join the club").
  relatedLinks: { label: string; href: string; kind: "page" | "join" }[];
  updatedAt: string | null; // ISO timestamp
}

export type SponsorCategory = "Corporate" | "Media";

export interface Sponsor {
  id: string;
  name: string;
  logo: string | null;
  category: SponsorCategory;
  sortOrder: number;
}

export interface Achievement {
  id: string;
  teamId: string | null; // null for a club-wide achievement
  teamName: string;
  title: string;
  description: string;
  photo: string | null;
  gallery: string[]; // extra photos for the detail page slider
  date: string | null; // ISO date; null when unknown
}
