import { Hero } from "@/components/home/Hero";
import { LiveStrip, type LiveStripData } from "@/components/home/LiveStrip";
import { QuickStats } from "@/components/home/QuickStats";
import { SquadsCarousel } from "@/components/home/SquadsCarousel";
import { MatchdayBoard } from "@/components/home/matchday/MatchdayBoard";
import { Gazette } from "@/components/home/Gazette";
import { ChampionshipBanners } from "@/components/home/ChampionshipBanners";
import { JoinBand } from "@/components/home/JoinBand";
import { HomeMotionConfig } from "@/components/home/HomeMotion";
import { ClubClock } from "@/components/home/clock/ClubClock";
import { getQuickStats } from "@/lib/data/stats";
import { getAllEvents, getEventsGroupedByStatus, getFeaturedEvent } from "@/lib/data/events";
import { getPlayersGroupedByTeam, getTeams } from "@/lib/data/teams";
import { getAchievements } from "@/lib/data/achievements";
import { getSiteContent, getSiteContentImages } from "@/lib/data/site-content";
import { getBlogPosts } from "@/lib/data/blog";
import { getRegistrationSettings } from "@/lib/data/registration";
import { clubRegistration } from "@/lib/registration";
import { eventResults, registrationState, todayInDhaka } from "@/lib/events";
import { formatEventDate } from "@/lib/format";
import { boardEvents } from "@/lib/matchday";
import { hubEvents } from "@/lib/events-hub";
import { clockData } from "@/lib/club-clock";
import { FOUNDED, scoreLines } from "@/lib/gazette";
import { gazettePosts } from "@/lib/blog";
import { honourBanners } from "@/lib/honours";
import { DEFAULT_JOIN_PHOTO, heroPhoto, sportCards, wallOfFame } from "@/lib/home";
import { SITE_URL } from "@/lib/constants";
import type { Event } from "@/lib/types";

// Static; refreshed every 5 minutes (the live strip and matchday board follow today's date)
// and on admin saves.
export const revalidate = 300;

// schema.org data so search engines can show the club's name and logo.
const SITE_NAME = "NSU Games & Sports Club";
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: SITE_NAME,
      alternateName: "NSU SC",
      url: `${SITE_URL}/`,
    },
    {
      "@type": "SportsOrganization",
      name: SITE_NAME,
      alternateName: "NSU SC",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/images/branding/icon-512.png`,
    },
  ],
};

// Hero text comes from the admin's Home settings; these are the club's own words if a field is empty.
const HERO_EYEBROW = "North South University";
const HERO_TAGLINE = "One club. Every sport. Play for NSU.";

// Live strip: the admin-featured or next live/upcoming event, otherwise the latest result.
function stripData(next: Event | null, latest: Event | null): LiveStripData | null {
  if (next) {
    const open = registrationState(next, todayInDhaka()) === "open";
    return {
      kind: "next",
      id: next.id,
      name: next.name,
      date: next.date && !next.yearOnly ? next.date : null,
      dateLabel: formatEventDate(next, { withRange: true }),
      venue: next.venue,
      live: next.status === "Running",
      registerUrl: open ? next.registrationUrl : null,
    };
  }
  if (!latest) return null;
  const winners = eventResults(latest)
    .map((row) => ({ category: row.category, names: row.places.winners.join(", ") }))
    .filter((row) => row.names);
  // A winners-with-the-trophy shot when a caption says so, else the first gallery photo, else the poster.
  const trophyShot = latest.gallery.find((url) => /trophy|champion|winner/i.test(latest.galleryCaptions[url] ?? ""));
  const photo = trophyShot ?? latest.gallery[0] ?? latest.bannerImage;
  return { kind: "result", id: latest.id, name: latest.name, dateLabel: formatEventDate(latest), venue: latest.venue, photo, winners };
}

export default async function Home() {
  const [eyebrow, tagline, heroImages, heroFocus, joinImages, stats, featured, grouped, recentPosts, registration, teams, playersByTeam, achievements, allEvents, logoUrl] =
    await Promise.all([
      getSiteContent("home_badge"),
      getSiteContent("home_tagline"),
      getSiteContentImages("home_hero_image"),
      getSiteContent("home_hero_image"),
      getSiteContentImages("home_join_image"),
      getQuickStats(),
      getFeaturedEvent(),
      getEventsGroupedByStatus(),
      getBlogPosts(),
      getRegistrationSettings(),
      getTeams(),
      getPlayersGroupedByTeam(),
      getAchievements(),
      getAllEvents(),
      getSiteContent("site_logo"),
    ]);

  const club = clubRegistration(registration);
  const next = featured && featured.status !== "Finished" ? featured : grouped.Running[0] ?? grouped.Upcoming[0] ?? null;
  const latest =
    (featured?.status === "Finished" ? featured : null) ??
    grouped.Finished.find((event) => eventResults(event).length > 0) ??
    grouped.Finished[0] ??
    null;
  const strip = stripData(next, latest);
  const board = boardEvents(grouped, featured);
  const now = new Date();
  const clock = clockData(hubEvents(allEvents, todayInDhaka()), achievements);
  // Published stories only (a post with no body never shows), linked by their readable slug.
  const stories = gazettePosts(recentPosts)
    .slice(0, 3)
    .map((p, index) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      excerpt: p.standfirst,
      category: p.category,
      author: p.author.name,
      date: p.date,
      readTimeMinutes: p.readTime,
      coverImage: p.cover,
      opening: index === 0 ? p.opening || null : null,
    }));

  return (
    <HomeMotionConfig>
      <div className="[font-family:var(--font-home),system-ui,sans-serif]">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          eyebrow={eyebrow?.trim() || HERO_EYEBROW}
          tagline={tagline?.trim() || HERO_TAGLINE}
          photo={heroPhoto(heroImages, heroFocus)}
          club={club}
        />
        <ClubClock data={clock} renderedAt={now.getTime()} logoUrl={logoUrl} />
        {strip && <LiveStrip data={strip} />}
        <QuickStats stats={stats} />
        <SquadsCarousel sports={sportCards(teams, playersByTeam)} squadCount={teams.length} />
        {board.events.length > 0 && <MatchdayBoard events={board.events} initial={board.initial} />}
        {stories.length > 0 && (
          <Gazette
            stories={stories}
            scores={scoreLines(grouped.Finished)}
            today={now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" })}
            volume={Number(now.toLocaleDateString("en-CA", { year: "numeric", timeZone: "Asia/Dhaka" })) - FOUNDED}
            blogHref="/blog"
            blogLabel={`${SITE_URL.replace(/^https?:\/\//, "")}/blog`}
          />
        )}
        {achievements.length > 0 && <ChampionshipBanners honours={honourBanners(wallOfFame(achievements))} />}
        <JoinBand club={club} photo={joinImages[0] ?? DEFAULT_JOIN_PHOTO} />
      </div>
    </HomeMotionConfig>
  );
}
