"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Textarea } from "@/components/admin/Textarea";
import { Card } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import type { EventSeries } from "@/lib/types";

type FormAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

// The series as its page opens: the abbreviation in stencil, the full name in teal under it.
export function SeriesMasthead({ name, abbreviation, sport, seasons }: { name: string; abbreviation: string; sport: string; seasons?: number }) {
  return (
    <div className="rounded-[10px] bg-deep px-5 py-6">
      <p aria-hidden className="events-stencil font-display text-[64px] font-extrabold uppercase leading-[0.86] text-ink/90">
        {abbreviation || "ABC"}
      </p>
      <p className="mt-3 font-display text-[22px] font-extrabold uppercase leading-none text-accent">{name || "Series name"}</p>
      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55">
        {[sport || null, seasons !== undefined && `${seasons} season${seasons === 1 ? "" : "s"}`].filter(Boolean).join(" · ") || "Sport not set"}
      </p>
    </div>
  );
}

export function SeriesForm({ series, seasons, action }: { series?: EventSeries; seasons?: number; action: FormAction }) {
  const [state, formAction] = useFormState(action, {});
  const [name, setName] = useState(series?.name ?? "");
  const [abbreviation, setAbbreviation] = useState(series?.abbreviation ?? "");
  const [sport, setSport] = useState(series?.sport ?? "");

  return (
    <form action={formAction}>
      <EditorGrid live={<SeriesMasthead name={name} abbreviation={abbreviation.toUpperCase()} sport={sport} seasons={seasons} />}>
        <Card number="01" label="The series" frame>
          <div className="space-y-5">
            <FormField label="Name" htmlFor="name" hint="Without the season or year, e.g. NSU Basketball League.">
              <Input id="name" name="name" required defaultValue={series?.name} onChange={(e) => setName(e.target.value)} />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Abbreviation" htmlFor="abbreviation" hint="Shown large on event cards, e.g. NBL. Up to 8 letters.">
                <Input id="abbreviation" name="abbreviation" required maxLength={8} defaultValue={series?.abbreviation} className="uppercase" onChange={(e) => setAbbreviation(e.target.value)} />
              </FormField>
              <FormField label="Sport" htmlFor="sport" hint="Used by the sport filter, e.g. Basketball.">
                <Input id="sport" name="sport" defaultValue={series?.sport ?? ""} onChange={(e) => setSport(e.target.value)} />
              </FormField>
            </div>
            <FormField label="Description" htmlFor="description" hint="Used when a season has no description of its own.">
              <Textarea id="description" name="description" rows={4} defaultValue={series?.description ?? ""} />
            </FormField>
          </div>
        </Card>
      </EditorGrid>
      <SaveBar
        status={series ? "live" : "draft"}
        statusLabel={series ? "On the site" : "New"}
        cancelHref="/admin/dashboard/events/series"
        submitLabel={series ? "Save changes" : "Add series"}
        error={state?.error}
      />
    </form>
  );
}
