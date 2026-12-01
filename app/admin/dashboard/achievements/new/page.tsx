import { getTeams } from "@/lib/data/teams";
import { PageHeader } from "@/components/admin/ui/Backstage";
import { AchievementForm } from "@/components/admin/achievements/AchievementForm";
import { createAchievement } from "../actions";

export default async function NewAchievementPage() {
  const teams = await getTeams();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Backstage / Glory / Achievements / New" title="New" outline="Achievement" />
      <AchievementForm teams={teams} action={createAchievement} />
    </div>
  );
}
