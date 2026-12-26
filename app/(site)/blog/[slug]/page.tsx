import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Article, type Fact, type ResultRow } from "@/components/blog/paper/Article";
import { gazetteFonts } from "@/components/blog/paper/fonts";
import { ContactStage } from "@/components/contact/interaction/ContactStage";
import { HomeMotionConfig } from "@/components/home/HomeMotion";
import { dateline, gazettePosts, newsDate, postHref } from "@/lib/blog";
import { enrichBody, printBody } from "@/lib/blog-blocks";
import { getAchievements } from "@/lib/data/achievements";
import { getBlogClaps, getBlogPosts } from "@/lib/data/blog";
import { getAllEvents } from "@/lib/data/events";
import { getActivePanel, getPanelMembers } from "@/lib/data/members";
import { getTeams } from "@/lib/data/teams";
import { hubEvents } from "@/lib/events-hub";
import { panelSheet, thumbUrl } from "@/lib/members-sheet";
import { absoluteUrl } from "@/lib/seo";
import { teamSlug } from "@/lib/squads";
import { entryPath, trophyEntries } from "@/lib/trophy";
import { cn } from "@/lib/utils";

// Static: every story is built ahead, refreshed daily and when a story is saved or someone
// sends congrats. dynamicParams stays on, so old /blog/<uuid> links still render and redirect.
export const revalidate = 86400;

export async function generateStaticParams() {
  return gazettePosts(await getBlogPosts()).map((p) => ({ slug: p.slug }));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function load(param: string) {
  const posts = gazettePosts(await getBlogPosts());
  const post = posts.find((p) => p.slug === param.toLowerCase() || (UUID.test(param) && p.id === param)) ?? null;
  return { posts, post };
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const { post } = await load(params.slug);
  if (!post) return { title: "Story", robots: { index: false } };
  const images = post.cover ? [{ url: post.cover, alt: post.coverCaption ?? post.title }] : undefined;
  return {
    title: post.title,
    description: post.standfirst,
    authors: [{ name: post.author.name }],
    alternates: { canonical: postHref(post) },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.standfirst,
      url: postHref(post),
      publishedTime: post.date,
      ...(post.updated ? { modifiedTime: post.updated } : {}),
      authors: [post.author.name],
      section: post.category,
      tags: post.tags,
      images,
    },
    twitter: { card: post.cover ? "summary_large_image" : "summary", title: post.title, description: post.standfirst, images: post.cover ? [post.cover] : undefined },
  };
}

// The current panel by profile slug, for portraits in a story's list of people.
async function panelPeople() {
  const panel = await getActivePanel();
  if (!panel) return new Map<string, { name: string; thumb: string | null }>();
  const people = panelSheet(await getPanelMembers(panel.id), {});
  return new Map(people.map((p) => [p.slug, { name: p.name, thumb: thumbUrl(p.photo) }]));
}

// One story of the Gazette, printed as an inside page. Old links by id go on to the readable
// address, or to the Gazette when that story is gone; a post with no body isn't published.
export default async function StoryPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const { posts, post } = await load(params.slug);
  if (!post) {
    if (UUID.test(params.slug)) permanentRedirect("/blog");
    notFound();
  }
  if (params.slug !== post.slug) permanentRedirect(postHref(post));

  const hasPeople = post.html.includes('<ul class="people">');
  const [events, achievements, teams, claps, people] = await Promise.all([
    getAllEvents(),
    getAchievements(),
    getTeams(),
    getBlogClaps(post.id),
    hasPeople ? panelPeople() : Promise.resolve(new Map()),
  ]);
  const hub = hubEvents(events);
  const html = printBody(enrichBody(post.html, { events: new Map(hub.map((e) => [e.slug, { code: e.code, image: e.poster }])), people }));

  // The fact file: what the story is about, with links.
  const facts: Fact[] = [{ label: "Section", value: post.category }];
  let results: ResultRow[] = [];
  let resultsCode: string | null = null;
  const event = post.related.eventId ? hub.find((e) => e.id === post.related.eventId) : undefined;
  if (event) {
    facts.push({ label: "Event", value: event.name, href: event.href });
    if (event.start) facts.push({ label: "Date", value: event.end && event.end !== event.start ? `${dateline(event.start)} – ${dateline(event.end)}` : dateline(event.start) });
    if (event.venue) facts.push({ label: "Venue", value: event.venue });
    // The results box, unless the story already prints its own table.
    if (!post.html.includes("<table>")) {
      resultsCode = event.code;
      results = event.champions.map((c) => ({ category: c.category, champion: c.names, runnerUp: event.runnersUp.find((r) => r.category === c.category)?.names ?? null }));
    }
  }
  const achievement = post.related.achievementId ? trophyEntries(achievements).find((a) => a.id === post.related.achievementId) : undefined;
  if (achievement) facts.push({ label: "Competition", value: achievement.competition ?? achievement.title, href: entryPath(achievement) });
  const team = post.related.teamId ? teams.find((t) => t.id === post.related.teamId) : undefined;
  if (team) facts.push({ label: "Team", value: team.name.replace(/ Male$/, " Men").replace(/ Female$/, " Women"), href: `/teams/${teamSlug(team)}` });
  for (const l of post.links) facts.push({ label: l.kind === "join" ? "Get involved" : "See also", value: l.label, href: l.href });
  facts.push({ label: "Published", value: newsDate(post.date) });

  const i = posts.findIndex((p) => p.id === post.id);
  const others = posts.filter((p) => p.id !== post.id);
  const more = [...others.filter((p) => post.sport && p.sport === post.sport), ...others.filter((p) => !post.sport || p.sport !== post.sport)].slice(0, 3);
  const allIndex = Object.fromEntries(posts.map((p, n) => [p.id, n]));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.standfirst,
    datePublished: post.date,
    ...(post.updated ? { dateModified: post.updated } : {}),
    author: { "@type": post.author.name.startsWith("NSU SC") ? "Organization" : "Person", name: post.author.name },
    articleSection: post.category,
    ...(post.tags.length ? { keywords: post.tags.join(", ") } : {}),
    ...(post.cover ? { image: [absoluteUrl(post.cover)] } : {}),
    publisher: { "@type": "Organization", name: "NSU Games & Sports Club" },
    mainEntityOfPage: absoluteUrl(postHref(post)),
  };

  return (
    <HomeMotionConfig>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className={cn("gazette -mt-28 overflow-x-clip bg-table pb-20 pt-28 md:pt-32", gazetteFonts)}>
        <ContactStage>
          <Article
            post={post}
            html={html}
            index={i}
            results={results}
            resultsCode={resultsCode}
            facts={facts}
            more={more}
            allIndex={allIndex}
            older={i < posts.length - 1 ? posts[i + 1] : null}
            newer={i > 0 ? posts[i - 1] : null}
            claps={claps}
          />
        </ContactStage>
      </div>
    </HomeMotionConfig>
  );
}
