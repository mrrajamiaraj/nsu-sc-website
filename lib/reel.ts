import type { Milestone } from "@/lib/about";

// "The club reel" on the About page: the club's milestones as film frames. An admin can keep
// the frames in the CMS (site_content "about_reel", a JSON list edited in Admin > About);
// until then the reel shows the milestones built from the club's own records (lib/about.ts).

export const REEL_KEY = "about_reel";

export interface ReelFrame {
  id: string;
  year: string; // "1995"
  title: string;
  text: string; // two or three lines under the frame
  story: string[]; // the full write-up, shown in the projection
  photo: string | null;
  crest: boolean; // a crest or logo rather than a photo: shown whole, in the projector's glow
  href: string | null;
  linkLabel: string;
}

/** One frame as the admin saves it. */
export interface StoredFrame {
  id: string;
  year: string;
  title: string;
  text: string;
  photo: string | null;
  href: string | null;
}

const CREST_PATH = /\/images\/branding\//;

export function framesFromMilestones(stops: Milestone[]): ReelFrame[] {
  return stops.map((m) => ({
    id: m.key,
    year: m.year,
    title: m.title,
    text: m.story,
    story: m.full.length ? m.full : [m.story],
    photo: m.photo,
    crest: Boolean(m.photo && CREST_PATH.test(m.photo)),
    href: m.href,
    linkLabel: m.linkLabel || "Read more",
  }));
}

export function parseStoredFrames(json: string | null): StoredFrame[] {
  if (!json) return [];
  try {
    const list = JSON.parse(json) as unknown;
    if (!Array.isArray(list)) return [];
    return list.filter((f): f is StoredFrame => Boolean(f && typeof f === "object" && typeof f.year === "string" && typeof f.title === "string"));
  } catch {
    return [];
  }
}

export function framesFromStore(stored: StoredFrame[]): ReelFrame[] {
  return [...stored]
    .sort((a, b) => a.year.localeCompare(b.year))
    .map((f) => ({
      id: f.id,
      year: f.year,
      title: f.title,
      text: f.text,
      story: f.text
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean),
      photo: f.photo,
      crest: Boolean(f.photo && CREST_PATH.test(f.photo)),
      href: f.href,
      linkLabel: f.href?.startsWith("/achievements") ? "Read the full story" : "See the event",
    }));
}
