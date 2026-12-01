import { PageHeader } from "@/components/admin/ui/Backstage";
import { SeriesForm } from "@/components/admin/events/SeriesForm";
import { createSeries } from "../actions";

export default function NewSeriesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Backstage / Matchday / Series / New"
        title="New"
        outline="Series"
        subline="A series groups the seasons of an event that comes back every year. Assign seasons to it from each event's edit page."
      />
      <SeriesForm action={createSeries} />
    </div>
  );
}
