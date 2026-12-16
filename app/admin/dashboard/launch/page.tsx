import { DatabaseZap } from "lucide-react";
import sitemap from "@/app/sitemap";
import { anton } from "@/components/achievements/report/fonts";
import { LaunchControl } from "@/components/admin/launch/LaunchControl";
import { EmptyState, PageHeader } from "@/components/admin/ui/Backstage";
import { SITE_URL } from "@/lib/constants";
import { launchNow } from "@/lib/launch/server";
import { abortLaunch, armLaunch, goLive, rehearseLaunch, resetLaunch, saveLaunchSettings, startPreview } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Launch Control" };

// The countdown in front of the public site, and the button that takes it away (Super Admin only,
// see the layout). docs/LAUNCH-NIGHT.md is the running order for the AGM.
export default async function LaunchControlPage() {
  const [now, pages] = await Promise.all([launchNow(), sitemap().catch(() => [])]);
  if (!now) {
    return (
      <>
        <PageHeader eyebrow="Super Admin" title="Launch" outline="Control" className="mb-8" />
        <EmptyState icon={DatabaseZap} sentence="The launch isn't in the database yet, or it can't be reached. Run supabase/migrations/0041_site_launch.sql, then reload." />
      </>
    );
  }
  return (
    <div className={anton.variable}>
      <LaunchControl
        initial={now.state}
        serverNow={now.serverNow}
        routes={pages.map((p) => p.url.slice(SITE_URL.length) || "/")}
        origin={SITE_URL}
        actions={{ arm: armLaunch, go: goLive, abort: abortLaunch, reset: resetLaunch, rehearse: rehearseLaunch, save: saveLaunchSettings, preview: startPreview }}
      />
    </div>
  );
}
