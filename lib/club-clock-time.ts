// Dhaka wall-clock time for the homepage club clock, the same for every visitor wherever
// they are. Pure functions: the server renders with them at request time and the client
// takes over with the same maths, so the first client render matches the HTML exactly.

export const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
export const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
export const WEEKDAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export interface DhakaParts {
  year: number;
  month: number; // 0–11
  day: number; // 1–31
  weekday: number; // 0 = Sunday
  hour: number; // 0–23
  minute: number;
  second: number;
}

let formatter: Intl.DateTimeFormat | null = null;
const SHORT_DAYS: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export function dhakaParts(ms: number): DhakaParts {
  formatter ??= new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  });
  const out: Record<string, string> = {};
  for (const part of formatter.formatToParts(ms)) out[part.type] = part.value;
  return {
    year: Number(out.year),
    month: Number(out.month) - 1,
    day: Number(out.day),
    weekday: SHORT_DAYS[out.weekday] ?? 0,
    hour: Number(out.hour) % 24,
    minute: Number(out.minute),
    second: Number(out.second),
  };
}

export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

const pad = (n: number) => String(n).padStart(2, "0");

/** "2026-11-30" */
export const isoDay = (p: Pick<DhakaParts, "year" | "month" | "day">) => `${p.year}-${pad(p.month + 1)}-${pad(p.day)}`;

/** Midnight at the start of an ISO day in Dhaka, as a timestamp. */
export const dhakaMidnight = (iso: string) => Date.parse(`${iso}T00:00:00+06:00`);

/** How far through the day, month, year and week (Sunday first) we are, 0–1. */
export function progress(p: DhakaParts) {
  const ofDay = (p.hour * 3600 + p.minute * 60 + p.second) / 86400;
  const yearDays = daysInMonth(p.year, 1) === 29 ? 366 : 365;
  const dayOfYear = Math.round((Date.UTC(p.year, p.month, p.day) - Date.UTC(p.year, 0, 1)) / 86400000);
  return {
    month: (p.day - 1 + ofDay) / daysInMonth(p.year, p.month),
    year: (dayOfYear + ofDay) / yearDays,
    week: (p.weekday + ofDay) / 7,
  };
}

/** Hand angles in degrees; `ms` is the part of the current second already gone. */
export function handAngles(p: DhakaParts, ms = 0) {
  const s = p.second + ms / 1000;
  return {
    hour: ((p.hour % 12) + p.minute / 60 + s / 3600) * 30,
    minute: (p.minute + s / 60) * 6,
    second: s * 6,
  };
}

export { pad };
