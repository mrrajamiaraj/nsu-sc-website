import { PageHeader } from "@/components/admin/ui/Backstage";
import { TeamForm } from "@/components/admin/teams/TeamForm";
import { createTeam } from "../actions";

export default function NewTeamPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Backstage / Squads / Teams / New"
        title="New"
        outline="Squad"
        subline="Add officials and players from the edit page once the squad is saved."
      />
      <TeamForm action={createTeam} />
    </div>
  );
}
