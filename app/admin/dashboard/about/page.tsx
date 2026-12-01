import { ChevronDown, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AdminButton, Card, PageHeader } from "@/components/admin/ui/Backstage";
import { AboutContentForm } from "@/components/admin/about/AboutContentForm";
import { AboutHistoryForm } from "@/components/admin/about/AboutHistoryForm";
import { AboutGalleryManager } from "@/components/admin/about/AboutGalleryManager";
import type { CoreValueContent } from "@/components/about/CoreValues";
import { updateAboutPageContent, updateAboutContent, addAboutImage, removeAboutImage } from "./actions";
import { ReelEditor } from "@/components/admin/about/ReelEditor";
import { importBuiltInFrames, removeReelFrame, saveReelFrame } from "./reel-actions";
import { REEL_KEY, parseStoredFrames } from "@/lib/reel";

const CONTENT_KEYS = [
  "about_hero_subtitle",
  "about_story_heading",
  "about_story_highlights",
  "about_stat_established",
  "about_stat_members",
  "about_stat_championships",
  "about_mission_text",
  "about_mission_points",
  "about_vision_text",
  "about_vision_points",
  "about_core_values",
] as const;

const DEFAULT_CORE_VALUES: CoreValueContent[] = [
  { title: "Passion", description: "We fuel athletic excellence through dedication and love for sports." },
  { title: "Teamwork", description: "Together we achieve more, building bonds that last a lifetime." },
  { title: "Excellence", description: "We strive for the highest standards in every game we play." },
  { title: "Innovation", description: "Embracing new training methods and sports technologies." },
];

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// "The long game": the About page tells the club's story from its records. What's editable and
// shown: the club reel and the founding year. The old page's text, history and gallery are
// kept below, marked as not on the site.
export default async function AdminAboutPage() {
  const supabase = await createClient();
  const [{ data: rows }, { data: contentRows }] = await Promise.all([
    supabase.from("site_content").select("page_key, content, images").in("page_key", ["about_history", "about_gallery", REEL_KEY]),
    supabase.from("site_content").select("page_key, content").in("page_key", CONTENT_KEYS),
  ]);
  const row = (key: string) => (rows ?? []).find((r) => r.page_key === key);
  const get = (key: string) => contentRows?.find((r) => r.page_key === key)?.content ?? "";
  const reelFrames = parseStoredFrames((row(REEL_KEY)?.content as string | null) ?? null).sort((a, b) => a.year.localeCompare(b.year));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Backstage / Site / About"
        title="The long"
        outline="Game"
        subline="The About page tells the club's story from its own records: squads, panels, events and honours. The reel and the founding year are what you set here."
        actions={
          <AdminButton href="/about" variant="secondary" icon={ExternalLink}>
            View About
          </AdminButton>
        }
      />

      <Card number="01" label="The club reel" className="max-w-3xl" frame>
        <p className="-mt-2 mb-5 text-[13px] text-ink/60">One film frame per milestone, in year order, on the About page.</p>
        <ReelEditor frames={reelFrames} onSave={saveReelFrame} onRemove={removeReelFrame} onImport={importBuiltInFrames} />
      </Card>

      <AboutContentForm
        values={{
          heroSubtitle: get("about_hero_subtitle"),
          storyHeading: get("about_story_heading"),
          storyHighlights: parseJson(get("about_story_highlights"), []),
          statEstablished: get("about_stat_established"),
          statMembers: get("about_stat_members"),
          statChampionships: get("about_stat_championships"),
          missionText: get("about_mission_text"),
          missionPoints: parseJson(get("about_mission_points"), []),
          visionText: get("about_vision_text"),
          visionPoints: parseJson(get("about_vision_points"), []),
          coreValues: parseJson(get("about_core_values"), DEFAULT_CORE_VALUES),
        }}
        action={updateAboutPageContent}
      />

      <details className="group max-w-3xl rounded-[14px] border border-hi/[0.08] bg-surface">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:p-6 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">Not on the site</span>
            <span className="mt-1 block text-[14px] text-ink/70">The old page&rsquo;s full history text and photo gallery.</span>
          </span>
          <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-ink/55 transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-8 border-t border-hi/[0.08] p-5 sm:p-6">
          <div>
            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">History</p>
            <AboutHistoryForm defaultValue={(row("about_history")?.content as string | null) ?? ""} action={updateAboutContent} />
          </div>
          <div>
            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">Gallery</p>
            <AboutGalleryManager images={(row("about_gallery")?.images as string[] | null) ?? []} onAdd={addAboutImage} onRemove={removeAboutImage} />
          </div>
        </div>
      </details>
    </div>
  );
}
