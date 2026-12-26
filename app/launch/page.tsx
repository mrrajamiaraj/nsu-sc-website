import type { Metadata, Viewport } from "next";
import { anton } from "@/components/achievements/report/fonts";
import { LaunchNight } from "@/components/launch/LaunchNight";
import { LAUNCH_DEFAULTS } from "@/lib/launch/state";
import { gateDisabled, launchNow } from "@/lib/launch/server";
import { getSiteContent } from "@/lib/data/site-content";

// The countdown that stood in for every public page until the launch (docs/LAUNCH-NIGHT.md).
// Rendered per visit, so the clock arrives with the right numbers on it.
export const dynamic = "force-dynamic";

const TITLE = "The new nsusc.org goes live at the AGM";
const DESCRIPTION = "NSU Games & Sports Club launches its new website at the Annual General Meeting on Saturday 19 December 2026, 8:00 PM.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: { title: `${TITLE} · Sat 19 Dec, 8:00 PM`, description: DESCRIPTION, images: [{ url: "/launch/og", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", images: ["/launch/og"] },
};
export const viewport: Viewport = { themeColor: "#071715" };

export default async function LaunchPage(
  props: { searchParams: Promise<Record<string, string | string[] | undefined>> }
) {
  const searchParams = await props.searchParams;
  const [now, logoUrl] = await Promise.all([launchNow(), getSiteContent("site_logo").catch(() => null)]);
  const state = now?.state ?? LAUNCH_DEFAULTS;
  const on = (name: string) => searchParams[name] === "1";
  return (
    <div className={anton.variable}>
      <LaunchNight
        initial={gateDisabled() ? { ...state, mode: "live" } : state}
        serverNow={now?.serverNow ?? Date.now()}
        logoUrl={logoUrl}
        stage={on("stage")}
        rehearsal={on("stage") && on("rehearsal")}
        monitor={on("monitor")}
      />
    </div>
  );
}
