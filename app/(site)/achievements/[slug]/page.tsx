import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { MatchReport } from "@/components/achievements/report/MatchReport";
import { ContactStage } from "@/components/contact/interaction/ContactStage";
import { HomeMotionConfig } from "@/components/home/HomeMotion";
import { findReport, getReports } from "@/lib/report";
import { detailPageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/constants";

// Static: every report is built ahead, refreshed daily and on admin saves (or a congrats).
// Old /achievements/<uuid> links render on demand and redirect.
export const revalidate = 86400;

export async function generateStaticParams() {
  return (await getReports()).entries.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const report = await findReport(params.slug);
  if (!report) return { title: "Achievement" };
  const { entry } = report;
  // The poster is the link preview, so shared links on Facebook and WhatsApp show it.
  return detailPageMetadata({ title: entry.title, description: entry.summary, path: report.href, image: entry.photos[0] });
}

// "Match report" for one achievement, at /achievements/<slug>. Old /achievements/<uuid>
// links redirect here. The trophy room opens the same report as an overlay.
export default async function AchievementPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const report = await findReport(params.slug);
  if (!report) notFound();
  if (params.slug !== report.entry.slug) permanentRedirect(report.href);

  const { entry } = report;
  // schema.org: the report as an article about the club's result.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: entry.title,
    description: entry.summary,
    url: `${SITE_URL}${report.href}`,
    ...(entry.photos[0] ? { image: [entry.photos[0]] } : {}),
    ...(entry.year ? { datePublished: `${entry.year}` } : {}),
    about: { "@type": "SportsOrganization", name: "NSU Games & Sports Club", url: `${SITE_URL}/` },
    publisher: { "@type": "SportsOrganization", name: "NSU Games & Sports Club", logo: { "@type": "ImageObject", url: `${SITE_URL}/images/branding/icon-512.png` } },
    ...(entry.people.length ? { mentions: entry.people.map((name) => ({ "@type": "Person", name })) } : {}),
  };

  return (
    <HomeMotionConfig>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="contact-page -mt-28 bg-page pt-28 text-ink [font-family:var(--font-home),system-ui,sans-serif]">
        <ContactStage progress={false}>
          <MatchReport data={report} mode="page" />
        </ContactStage>
      </div>
    </HomeMotionConfig>
  );
}
