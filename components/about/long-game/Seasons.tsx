import { ClubReel } from "@/components/about/reel/ClubReel";
import { getSiteContent } from "@/lib/data/site-content";
import type { Milestone } from "@/lib/about";
import { REEL_KEY, framesFromMilestones, framesFromStore, parseStoredFrames } from "@/lib/reel";

// The club's history as "The club reel" (components/about/reel). Frames come from the CMS
// (Admin > About > The club reel) once an admin has saved some; until then, from the club's
// own records (`stops`, lib/about.ts milestones()). The heading keeps id="seasons-heading".
export async function Seasons({ stops }: { stops: Milestone[]; founded: number; year: number }) {
  const stored = parseStoredFrames(await getSiteContent(REEL_KEY));
  const frames = stored.length ? framesFromStore(stored) : framesFromMilestones(stops);
  return <ClubReel frames={frames} />;
}
