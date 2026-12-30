// Maps snake_case Supabase rows to the camelCase types in lib/types.ts.
import { httpsUrl } from "@/lib/safe-url";
import type {
  Achievement,
  EventDetails,
  EventFaq,
  AlumniClassYear,
  AlumniProfile,
  BlogPost,
  Event,
  EventSeries,
  Member,
  Panel,
  Player,
  RegistrationSettings,
  Sponsor,
  Team,
} from "./types";

export function mapEventSeriesRow(row: Record<string, unknown>): EventSeries {
  return {
    id: row.id as string,
    name: row.name as string,
    abbreviation: row.abbreviation as string,
    sport: (row.sport as string | null) ?? null,
    description: (row.description as string | null) ?? null,
  };
}

export function mapEventRow(row: Record<string, unknown>): Event {
  return {
    id: row.id as string,
    name: row.name as string,
    seriesId: (row.series_id as string | null) ?? null,
    seasonNumber: (row.season_number as number | null) ?? null,
    registrationOpens: (row.registration_opens as string | null) ?? null,
    registrationDeadline: (row.registration_deadline as string | null) ?? null,
    registrationUrl: httpsUrl(row.registration_url), // web links only (S-08)
    matchCount: (row.match_count as number | null) ?? null,
    prizeFirst: (row.prize_first as string | null) ?? null,
    prizeSecond: (row.prize_second as string | null) ?? null,
    prizeThird: (row.prize_third as string | null) ?? null,
    galleryCaptions: (row.gallery_captions as Record<string, string> | null) ?? {},
    date: (row.date as string | null) ?? null,
    yearOnly: Boolean(row.year_only),
    venue: (row.venue as string | null) ?? null,
    description: row.description as string,
    bannerImage: (row.banner_image as string | null) ?? null,
    status: row.status as Event["status"],
    gallery: (row.gallery as string[] | null) ?? [],
    endDate: (row.end_date as string | null) ?? null,
    teamCount: (row.team_count as number | null) ?? null,
    participantCount: (row.participant_count as number | null) ?? null,
    winners: (row.winners as string | null) ?? null,
    runnersUp: (row.runners_up as string | null) ?? null,
    secondRunnerUp: (row.second_runner_up as string | null) ?? null,
    manOfTournament: (row.man_of_tournament as string | null) ?? null,
    prizePool: (row.prize_pool as string | null) ?? null,
    details: mapEventDetails(row),
  };
}

const text = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const count = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);

function mapEventDetails(row: Record<string, unknown>): EventDetails {
  const photos: Record<string, string> = {};
  if (row.champion_photos && typeof row.champion_photos === "object" && !Array.isArray(row.champion_photos)) {
    for (const [key, value] of Object.entries(row.champion_photos as Record<string, unknown>)) {
      const url = httpsUrl(value);
      if (url) photos[key] = url;
    }
  }
  const faqs: EventFaq[] = [];
  if (Array.isArray(row.faqs)) {
    for (const item of row.faqs as unknown[]) {
      if (!item || typeof item !== "object") continue;
      const f = item as Record<string, unknown>;
      const q = text(f.q ?? f.question);
      const a = text(f.a ?? f.answer);
      if (q && a) faqs.push({ q, a });
    }
  }
  return {
    teamSize: text(row.team_size),
    registrationFee: text(row.registration_fee),
    slots: count(row.slots),
    slotsTaken: count(row.slots_taken),
    rulesUrl: httpsUrl(row.rules_url),
    highlightsUrl: httpsUrl(row.highlights_url),
    spectators: count(row.spectators),
    finalScore: text(row.final_score),
    championPhotos: photos,
    faqs,
  };
}

export function mapTeamRow(row: Record<string, unknown>): Team {
  return {
    id: row.id as string,
    name: row.name as string,
    description: row.description as string,
    bannerImage: (row.banner_image as string | null) ?? null,
    nickname: (row.nickname as string | null) ?? null,
    achievement: (row.achievement as string | null) ?? null,
  };
}

export function mapPlayerRow(row: Record<string, unknown>): Player {
  return {
    id: row.id as string,
    teamId: row.team_id as string,
    name: row.name as string,
    photo: (row.photo as string | null) ?? null,
    // Contact fields are only present on admin pages (lib/contacts.ts withContacts).
    email: (row.email as string | null) ?? "",
    phone: (row.phone as string | null) ?? null,
    showContactPublicly: row.show_contact_publicly === true,
    facebook: httpsUrl(row.facebook), // web links only (S-08)
    position: row.position as string,
    bio: row.bio as string,
    sortOrder: row.sort_order as number,
    gender: (row.gender as Player["gender"]) ?? null,
  };
}

export function mapPanelRow(row: Record<string, unknown>): Panel {
  return {
    id: row.id as string,
    name: row.name as string,
    isActive: row.is_active as boolean,
  };
}

export function mapMemberRow(row: Record<string, unknown>): Member {
  return {
    id: row.id as string,
    panelId: row.panel_id as string,
    name: row.name as string,
    photo: (row.photo as string | null) ?? null,
    designation: row.designation as string | null,
    tier: row.tier as Member["tier"],
    email: (row.email as string | null) ?? null,
    phone: (row.phone as string | null) ?? null,
    facebook: httpsUrl(row.facebook), // web links only (S-08)
    linkedin: httpsUrl(row.linkedin), // web links only (S-08)
    additionalInfo: (row.additional_info as string | null) ?? null,
    department: (row.department as string | null) ?? null,
    batch: (row.batch as string | null) ?? null,
    sport: (row.sport as string | null) ?? null,
    instagram: httpsUrl(row.instagram), // web links only (S-08)
    whatsapp: (row.whatsapp as string | null) ?? null,
    showContactPublicly: row.show_contact_publicly === true,
    photoFocusX: row.photo_focus_x == null ? null : Number(row.photo_focus_x),
    photoFocusY: row.photo_focus_y == null ? null : Number(row.photo_focus_y),
    photoZoom: row.photo_zoom == null ? null : Number(row.photo_zoom),
    sortOrder: row.sort_order as number,
    isHidden: row.is_hidden === true,
  };
}

export function mapRegistrationRow(row: Record<string, unknown>): RegistrationSettings {
  return {
    isOpen: row.is_open as boolean,
    googleFormUrl: httpsUrl(row.google_form_url), // web links only (S-08)
    nextIntakeDate: (row.next_intake_date as string | null) ?? null,
  };
}

// Expects the row's `alumni_class_years` field to be a joined { label } object
// (see lib/data/alumni.ts's `select("*, alumni_class_years(label)")`).
export function mapAlumniRow(row: Record<string, unknown>): AlumniProfile {
  const classYear = row.alumni_class_years as { label?: string } | null;
  return {
    id: row.id as string,
    name: row.name as string,
    photo: (row.photo as string | null) ?? null,
    classYearId: row.class_year_id as string,
    classYear: classYear?.label ?? "",
    tier: row.tier as AlumniProfile["tier"],
    team: (row.team as string | null) ?? null,
    currentRole: (row.current_role_title as string | null) ?? null,
    quote: (row.quote as string | null) ?? null,
    facebook: httpsUrl(row.facebook), // web links only (S-08)
    phone: (row.phone as string | null) ?? null,
    showContactPublicly: row.show_contact_publicly === true,
    sortOrder: row.sort_order as number,
  };
}

export function mapAlumniClassYearRow(row: Record<string, unknown>): AlumniClassYear {
  return {
    id: row.id as string,
    label: row.label as string,
    sortOrder: row.sort_order as number,
  };
}

export function mapBlogPostRow(row: Record<string, unknown>): BlogPost {
  return {
    id: row.id as string,
    title: row.title as string,
    excerpt: row.excerpt as string,
    content: (row.content as string | null) ?? "",
    category: row.category as string,
    coverImage: (row.cover_image as string | null) ?? null,
    author: row.author as string,
    date: row.date as string,
    readTimeMinutes: row.read_time_minutes as number,
    status: row.status === "draft" ? "draft" : "published",
    slug: (row.slug as string | null | undefined) ?? null,
    sport: (row.sport as string | null | undefined) ?? null,
    authorRole: (row.author_role as string | null | undefined) ?? null,
    authorPhoto: (row.author_photo as string | null | undefined) ?? null,
    coverCredit: (row.cover_credit as string | null | undefined) ?? null,
    coverCaption: (row.cover_caption as string | null | undefined) ?? null,
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    relatedEventId: (row.related_event_id as string | null | undefined) ?? null,
    relatedAchievementId: (row.related_achievement_id as string | null | undefined) ?? null,
    relatedTeamId: (row.related_team_id as string | null | undefined) ?? null,
    relatedLinks: Array.isArray(row.related_links)
      ? (row.related_links as { label?: unknown; href?: unknown; kind?: unknown }[])
          // Only links within the site.
          .filter((l) => typeof l?.label === "string" && typeof l?.href === "string" && /^\/(?!\/)/.test(l.href))
          .map((l) => ({ label: l.label as string, href: l.href as string, kind: l.kind === "join" ? ("join" as const) : ("page" as const) }))
      : [],
    updatedAt: (row.updated_at as string | null | undefined) ?? null,
  };
}

export function mapSponsorRow(row: Record<string, unknown>): Sponsor {
  return {
    id: row.id as string,
    name: row.name as string,
    logo: (row.logo as string | null) ?? null,
    category: row.category as Sponsor["category"],
    sortOrder: row.sort_order as number,
  };
}

// Expects the row's `teams` field to be a joined { name } object (see
// lib/data/achievements.ts's `select("*, teams(name)")`).
export function mapAchievementRow(row: Record<string, unknown>): Achievement {
  const team = row.teams as { name?: string } | null;
  return {
    id: row.id as string,
    teamId: (row.team_id as string | null) ?? null,
    teamName: team?.name ?? "",
    title: row.title as string,
    description: row.description as string,
    photo: (row.photo as string | null) ?? null,
    gallery: (row.gallery as string[] | null) ?? [],
    date: (row.date as string | null) ?? null,
  };
}
