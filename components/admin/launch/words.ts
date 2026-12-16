import { DHAKA, inWords } from "@/lib/launch/state";

const part = (iso: string | number, opts: Intl.DateTimeFormatOptions, locale = "en-GB") => new Date(iso).toLocaleString(locale, { timeZone: DHAKA, ...opts });

/** "8:00 PM", or "8:00:10 PM" with seconds. */
export const dhakaTime = (iso: string | number, seconds = false) => part(iso, { hour: "numeric", minute: "2-digit", ...(seconds ? { second: "2-digit" } : {}) }, "en-US").replace(/\u202f/g, " ");
/** "Saturday 19 December · 8:00 PM" */
export const dhakaLong = (iso: string) => `${part(iso, { weekday: "long" })} ${part(iso, { day: "numeric", month: "long" })} · ${dhakaTime(iso)}`;
/** "19 Dec, 8:00 PM" */
export const dhakaShort = (iso: string) => `${part(iso, { day: "numeric", month: "short" })}, ${dhakaTime(iso)}`;
/** "Saturday 19 Dec 2026, 8:00 PM, in 3 days 4 hours" */
export const inPlainWords = (iso: string, now: number) =>
  `${part(iso, { weekday: "long" })} ${part(iso, { day: "numeric", month: "short", year: "numeric" })}, ${dhakaTime(iso)}, ${inWords(Date.parse(iso), now)}`;
