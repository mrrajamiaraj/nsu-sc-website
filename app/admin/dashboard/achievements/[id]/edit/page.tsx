import { notFound } from "next/navigation";
import { getAchievementById } from "@/lib/data/achievements";
import { getTeams } from "@/lib/data/teams";
import { Card, MetaLine, PageHeader, shortId } from "@/components/admin/ui/Backstage";
import { AchievementForm } from "@/components/admin/achievements/AchievementForm";
import { AboutGalleryManager } from "@/components/admin/about/AboutGalleryManager";
import { addAchievementGalleryImage, removeAchievementGalleryImage, updateAchievement } from "../../actions";
import { RevisionHistory } from "@/components/admin/control/RevisionHistory";

export default async function EditAchievementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [achievement, teams] = await Promise.all([getAchievementById(id), getTeams()]);
  if (!achievement) notFound();

  return (
    <div className="space-y-6">
      <div>
        <PageHeader eyebrow="Backstage / Glory / Achievements / Edit" title="Edit" outline={achievement.title.length > 34 ? `${achievement.title.slice(0, 32).trimEnd()}…` : achievement.title} />
        <MetaLine className="mt-3" items={[`ID ${shortId(achievement.id)}`, achievement.teamName || "Club-wide", achievement.date ? achievement.date.slice(0, 4) : "Undated"]} />
      </div>
      <AchievementForm achievement={achievement} teams={teams} action={updateAchievement.bind(null, id)} />

      <Card number="04" label="Slider photos" frame>
        <p className="-mt-2 mb-4 text-[13px] text-ink/60">Shown in the slider on the achievement page, after the main photo.</p>
        <AboutGalleryManager
          images={achievement.gallery}
          onAdd={addAchievementGalleryImage.bind(null, id)}
          onRemove={removeAchievementGalleryImage.bind(null, id)}
        />
      </Card>
      <RevisionHistory table="achievements" id={id} />
    </div>
  );
}
