import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapEventRow } from "@/lib/mappers";
import { AdminButton, Card, MetaLine, PageHeader, shortId } from "@/components/admin/ui/Backstage";
import { EventForm } from "@/components/admin/events/EventForm";
import { EventGalleryManager } from "@/components/admin/events/EventGalleryManager";
import { getAllEvents, getAllSeries } from "@/lib/data/events";
import { hubEvents } from "@/lib/events-hub";
import { addEventPhotos, removeEventPhoto, saveEventCaptions, updateEvent } from "../../actions";
import { RevisionHistory } from "@/components/admin/control/RevisionHistory";

export default async function EditEventPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { id } = params;
  const supabase = await createClient();
  const [{ data: row }, series, all] = await Promise.all([
    supabase.from("events").select("*").eq("id", id).maybeSingle(),
    getAllSeries(),
    getAllEvents(),
  ]);

  if (!row) notFound();
  const event = mapEventRow(row);
  // The public address, worked out with every event (slugs and series depend on the others).
  const hub = hubEvents(all).find((e) => e.id === id);
  const seriesName = series.find((s) => s.id === event.seriesId)?.abbreviation;

  return (
    <div className="space-y-6">
      <div>
        <PageHeader
          eyebrow={`Backstage / Matchday / Events / ${hub?.code ?? event.name}`}
          title="Edit"
          outline={event.name}
          actions={
            hub?.href ? (
              <AdminButton href={hub.href} variant="secondary" size="sm" icon={ExternalLink}>
                View on site
              </AdminButton>
            ) : undefined
          }
        />
        <MetaLine
          className="mt-3"
          items={[
            `ID ${shortId(event.id)}`,
            seriesName && `${seriesName}${event.seasonNumber ? ` season ${event.seasonNumber}` : ""}`,
            `${event.gallery.length} photo${event.gallery.length === 1 ? "" : "s"}`,
          ]}
        />
      </div>

      <EventForm event={event} series={series} action={updateEvent.bind(null, id)} />

      <Card number="08" label={`Photo gallery · ${event.gallery.length}`}>
        <EventGalleryManager
          photos={event.gallery}
          captions={event.galleryCaptions}
          bannerImage={event.bannerImage}
          onAdd={addEventPhotos.bind(null, id)}
          onRemove={removeEventPhoto.bind(null, id)}
          onSaveCaptions={saveEventCaptions.bind(null, id)}
        />
      </Card>
      <RevisionHistory table="events" id={id} />
    </div>
  );
}
