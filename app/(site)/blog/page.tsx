import type { Metadata } from "next";
import { gazetteFonts } from "@/components/blog/paper/fonts";
import { ListingFromUrl } from "@/components/blog/paper/FromUrl";
import type { Fixture, ResultGroup } from "@/components/blog/paper/FrontPage";
import { ContactStage } from "@/components/contact/interaction/ContactStage";
import { HomeMotionConfig } from "@/components/home/HomeMotion";
import { gazettePosts } from "@/lib/blog";
import { getBlogPosts } from "@/lib/data/blog";
import { getAllEvents } from "@/lib/data/events";
import { getSiteContent } from "@/lib/data/site-content";
import { getCampusWeather } from "@/lib/data/weather";
import { hubEvents } from "@/lib/events-hub";
import { FOUNDED } from "@/lib/gazette";
import { cn } from "@/lib/utils";

const DESCRIPTION = "The NSU SC Gazette: match reports, results, profiles and club news from NSU Games & Sports Club, the student sports club of North South University.";

export const metadata: Metadata = {
  title: "The NSU SC Gazette",
  description: DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: { title: "The NSU SC Gazette | NSU Games & Sports Club", description: DESCRIPTION, url: "/blog", type: "website" },
  twitter: { card: "summary", title: "The NSU SC Gazette", description: DESCRIPTION },
};

// Static; refreshed hourly (the fixture, scoreboard and weather follow today's date) and
// whenever a story is saved in the admin.
export const revalidate = 3600;

// The Blog as the club's printed newspaper: the front page sheet, and the archive sheets under it.
// Only stories with a body are published.
export default async function BlogPage() {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  const [raw, events, logo, weather] = await Promise.all([getBlogPosts(), getAllEvents(), getSiteContent("site_logo"), getCampusWeather()]);
  const posts = gazettePosts(raw);
  const hub = hubEvents(events, today);

  // Scoreboard: every category of the latest results, up to six lines.
  const results: ResultGroup[] = [];
  let lines = 0;
  for (const e of hub.filter((x) => x.status === "finished" && x.champions.length > 0).sort((a, b) => (b.start ?? "").localeCompare(a.start ?? ""))) {
    if (lines >= 6) break;
    const take = e.champions.slice(0, 6 - lines);
    results.push({ id: e.id, event: e.name, href: `/events/${e.slug}`, lines: take.map((c) => ({ category: c.category, names: c.names })) });
    lines += take.length;
  }

  // Ear: the next fixture when there is one, otherwise the weather.
  const next = hub.filter((e) => e.status !== "finished" && e.start && e.start >= today).sort((a, b) => (a.start ?? "").localeCompare(b.start ?? ""))[0];
  const fixture: Fixture | null = next ? { name: next.name, href: `/events/${next.slug}`, date: next.start } : null;

  const year = Number(today.slice(0, 4));

  return (
    <HomeMotionConfig>
      <div className={cn("gazette -mt-28 overflow-x-clip bg-[#0b2524] pb-20 pt-32 md:pt-36", gazetteFonts)}>
        <ContactStage>
          <ListingFromUrl
            posts={posts}
            results={results}
            weather={weather}
            fixture={fixture}
            logo={logo}
            volume={year - FOUNDED}
          />
        </ContactStage>
      </div>
    </HomeMotionConfig>
  );
}
