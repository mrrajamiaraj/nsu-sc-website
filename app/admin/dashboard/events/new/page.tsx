import { PageHeader } from "@/components/admin/ui/Backstage";
import { EventForm } from "@/components/admin/events/EventForm";
import { getAllSeries } from "@/lib/data/events";
import { createEvent } from "../actions";

export default async function NewEventPage() {
  const series = await getAllSeries();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Backstage / Matchday / Events / New"
        title="New"
        outline="Event"
        subline="Add photos from the edit page once the event is saved."
      />
      <EventForm series={series} action={createEvent} />
    </div>
  );
}
