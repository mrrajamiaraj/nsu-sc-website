import { ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapEventRow } from "@/lib/mappers";
import { heroPhoto } from "@/lib/home";
import { AdminButton, Card, PageHeader } from "@/components/admin/ui/Backstage";
import { HomeContentForm } from "@/components/admin/HomeContentForm";
import { HeroPhotoManager } from "@/components/admin/HeroPhotoManager";
import { SiteLogoManager } from "@/components/admin/SiteLogoManager";
import { updateHomeContent, updateHeroPhoto, removeHeroPhoto, updateSiteLogo, removeSiteLogo } from "../actions";

// "The front door": the crest, the homepage hero's photo and words and the event pinned under it.
export default async function HomeContentPage() {
  const supabase = await createClient();
  const [{ data: rows }, { data: eventRows }] = await Promise.all([
    supabase.from("site_content").select("page_key, content, images, featured_event_id").in("page_key", ["site_logo", "home_tagline", "home_badge", "home_video_url", "home_featured_event", "home_hero_image"]),
    // Only what the "Pinned event" menu shows.
    supabase.from("events").select("id, name, date").order("date", { ascending: false }),
  ]);
  const row = (key: string) => (rows ?? []).find((r) => r.page_key === key);
  const events = (eventRows ?? []).map(mapEventRow);
  const hero = heroPhoto(row("home_hero_image")?.images as string[] | null, row("home_hero_image")?.content as string | null);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Backstage / Site / Home"
        title="The"
        outline="Front door"
        subline="The crest on every page, and the first thing a visitor reads on the homepage."
        actions={
          <AdminButton href="/" variant="secondary" icon={ExternalLink}>
            View homepage
          </AdminButton>
        }
      />

      <Card number="00" label="Club crest" className="max-w-3xl" frame>
        <SiteLogoManager logoUrl={(row("site_logo")?.content as string | null) ?? ""} onUpload={updateSiteLogo} onRemove={removeSiteLogo} />
      </Card>

      <Card number="00" label="Hero photo" className="max-w-3xl" frame>
        {/* Keyed by the saved photo, so the picker starts clean after each save. */}
        <HeroPhotoManager key={`${hero.src} ${hero.focus}`} photo={hero} onSave={updateHeroPhoto} onRemove={removeHeroPhoto} />
      </Card>

      <HomeContentForm
        tagline={(row("home_tagline")?.content as string | null) ?? ""}
        orgName={(row("home_badge")?.content as string | null) ?? ""}
        videoUrl={(row("home_video_url")?.content as string | null) ?? ""}
        featuredEventId={(row("home_featured_event")?.featured_event_id as string | null) ?? null}
        events={events}
        heroPhoto={hero}
        action={updateHomeContent}
      />
    </div>
  );
}
