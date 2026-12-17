import { launchNow } from "@/lib/launch/server";
import { LAUNCH_DEFAULTS } from "@/lib/launch/state";

export const dynamic = "force-dynamic";

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");

/** "Add to calendar": the launch, with the AGM in the notes and a reminder 15 minutes before. */
export async function GET() {
  const target = Date.parse(((await launchNow())?.state ?? LAUNCH_DEFAULTS).target_at);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NSU Games and Sports Club//nsusc.org//EN",
    "BEGIN:VEVENT",
    "UID:launch-2026@nsusc.org",
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(target)}`,
    `DTEND:${stamp(target + 30 * 60_000)}`,
    "SUMMARY:nsusc.org goes live at the AGM",
    "LOCATION:North South University",
    "DESCRIPTION:The NSU Games & Sports Club launches its new website at the Annual General Meeting 2026. The meeting starts at 6:00 PM.",
    "URL:https://nsusc.org",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:nsusc.org goes live in 15 minutes",
    "TRIGGER:-PT15M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new Response(lines.join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="nsusc-goes-live.ics"', "Cache-Control": "no-store" },
  });
}
