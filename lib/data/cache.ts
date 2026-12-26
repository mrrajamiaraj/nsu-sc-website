import { unstable_cache } from "next/cache";

// Every public read is cached under a tag. Admin saves call revalidateTag(<tag>) so changes
// show within seconds; otherwise entries refresh hourly. Cached values go through JSON, so
// cache plain rows and arrays (never Maps or class instances) and build those afterwards.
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

export const HOUR = 3600;

/** A cached read: `key` must be unique per function (and per argument, passed via args). */
export function cached<A extends unknown[], R>(fn: (...args: A) => Promise<R>, key: string, tags: Tag[], revalidate = HOUR) {
  return unstable_cache(fn, [key], { tags, revalidate });
}
