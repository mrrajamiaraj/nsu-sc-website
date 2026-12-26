import { unstable_cache } from "next/cache";

// Every public read is cached under a tag. Admin saves call revalidateTag(<tag>) so changes
// show within seconds; otherwise everything is kept until midnight in Dhaka, because what the
// pages work out from the date (an event being on, the next intake, the year) changes then.
// Next gives a page the shortest time of anything it reads, so every page that uses a cached
// read is rebuilt after midnight without asking for it. A shorter time here would do the same
// to every page that uses it, so a page that must refresh sooner says so itself.
// Cached values go through JSON, so cache plain rows and arrays (never Maps or class
// instances) and build those afterwards.
export const TAGS = {
  events: "events",
  teams: "teams",
  members: "members",
  alumni: "alumni",
  achievements: "achievements",
  blog: "blog",
  blogClaps: "blog-claps",
  congrats: "achievement-congrats",
  partners: "partners",
  site: "site",
  registration: "registration",
  photos: "photos",
} as const;

export type Tag = (typeof TAGS)[keyof typeof TAGS];

const DAY = 86400;
const DHAKA = 6 * 3600; // UTC+6, no summer time

/** Today's number in Dhaka, and the seconds left until just after its midnight. */
export function dhakaDay(now = Date.now()): { day: number; left: number } {
  const seconds = Math.floor(now / 1000) + DHAKA;
  return { day: Math.floor(seconds / DAY), left: DAY - (seconds % DAY) + 5 };
}

/** A cached read: `key` must be unique per function (and per argument, passed via args). */
export function cached<A extends unknown[], R>(fn: (...args: A) => Promise<R>, key: string, tags: Tag[]) {
  return (...args: A): Promise<R> => {
    const { day, left } = dhakaDay();
    // The day is part of the key, so rows changed outside the admin show the next day at the latest.
    return unstable_cache(fn, [key, String(day)], { tags, revalidate: left })(...args);
  };
}
