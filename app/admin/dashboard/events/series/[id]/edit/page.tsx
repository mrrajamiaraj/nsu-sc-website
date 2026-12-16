import { notFound } from "next/navigation";
import { MetaLine, PageHeader, shortId } from "@/components/admin/ui/Backstage";
import { SeriesForm } from "@/components/admin/events/SeriesForm";
import { getAllEvents, getSeriesById } from "@/lib/data/events";
import { updateSeries } from "../../actions";
import { RevisionHistory } from "@/components/admin/control/RevisionHistory";

export default async function EditSeriesPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const [series, events] = await Promise.all([getSeriesById(params.id), getAllEvents()]);
  if (!series) notFound();
  const seasons = events.filter((e) => e.seriesId === series.id).length;

  return (
    <div className="space-y-6">
      <div>
        <PageHeader eyebrow={`Backstage / Matchday / Series / ${series.abbreviation}`} title="Edit" outline={series.name} />
        <MetaLine className="mt-3" items={[`ID ${shortId(series.id)}`, `${seasons} season${seasons === 1 ? "" : "s"}`]} />
      </div>
      <SeriesForm series={series} seasons={seasons} action={updateSeries.bind(null, series.id)} />
      <RevisionHistory table="event_series" id={series.id} />
    </div>
  );
}
