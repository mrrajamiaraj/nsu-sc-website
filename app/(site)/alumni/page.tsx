import type { Metadata } from "next";
import { RelayFromUrl } from "@/components/alumni/relay/FromUrl";
import { ContactStage } from "@/components/contact/interaction/ContactStage";
import { HomeMotionConfig } from "@/components/home/HomeMotion";
import { getAchievements } from "@/lib/data/achievements";
import { getAlumni, getAlumniClassYears } from "@/lib/data/alumni";
import { getCutoutFrames, getHeadFrames } from "@/lib/data/cutouts";
import { getActivePanel } from "@/lib/data/members";
import { getSiteContent } from "@/lib/data/site-content";
import { buildRelay } from "@/lib/alumni-relay";
import { DEFAULT_CONTACT_EMAIL } from "@/lib/constants";
import { FOUNDED } from "@/lib/gazette";

const TITLE = "Alumni: past panels";
const DESCRIPTION = "Every panel that has run NSU Games & Sports Club, one leg of the relay at a time: the people, their roles, and where they are now.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/alumni" },
  openGraph: { title: `${TITLE} | NSU Games & Sports Club`, description: DESCRIPTION, url: "/alumni" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

// Static; refreshed hourly and whenever alumni are saved in the admin.
export const revalidate = 3600;

// "The relay": past panels as legs of a relay, newest first. The latest panel is in the HTML;
// a panel, view or profile asked for in the address bar is applied in the browser.
export default async function AlumniPage() {
  const [alumni, classYears, achievements, email, current] = await Promise.all([getAlumni(), getAlumniClassYears(), getAchievements(), getSiteContent("contact_email"), getActivePanel()]);
  const photos = alumni.map((a) => a.photo).filter(Boolean) as string[];
  const [frames, heads] = await Promise.all([getCutoutFrames(photos), getHeadFrames(photos)]);
  const panels = buildRelay(classYears, alumni, frames, achievements, heads);

  return (
    <HomeMotionConfig>
      <div className="-mt-28 overflow-x-clip bg-[#0b2524] pb-4 pt-28 [font-family:var(--font-home),system-ui,sans-serif]">
        <ContactStage>
          {panels.length > 0 ? (
            <RelayFromUrl
              panels={panels}
              current={current?.name.replace(/(\d{4})\s*-\s*(\d{2,4})/, "$1–$2") ?? null}
              founded={FOUNDED}
              email={email ?? DEFAULT_CONTACT_EMAIL}
            />
          ) : (
            <p className="mx-auto max-w-[1280px] px-6 py-24 text-[#f5f1e8]/60 lg:px-8">Past panels will appear here once they&rsquo;re added.</p>
          )}
        </ContactStage>
      </div>
    </HomeMotionConfig>
  );
}
