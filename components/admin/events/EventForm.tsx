"use client";

import { useMemo, useRef, useState } from "react";
import { useFormState } from "react-dom";
import { AlertTriangle, Trophy } from "lucide-react";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Textarea } from "@/components/admin/Textarea";
import { Select } from "@/components/admin/Select";
import { Toggle } from "@/components/admin/Toggle";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Card, type Status } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import { SportIcon } from "@/components/home/SportIcon";
import { StatusMark } from "@/components/events/hub/shared";
import { dateRange, hubEvents, sportIcon, sportLabel, type HubEvent, type HubStatus } from "@/lib/events-hub";
import type { Event, EventSeries, EventStatus } from "@/lib/types";

type FormAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

// The fields the live card reads, as typed so far.
type Draft = Pick<
  Event,
  "name" | "date" | "endDate" | "yearOnly" | "venue" | "status" | "registrationUrl" | "registrationOpens" | "registrationDeadline" | "winners" | "seriesId" | "seasonNumber"
>;

const text = (fd: FormData, key: string) => {
  const v = String(fd.get(key) ?? "").trim();
  return v === "" ? null : v;
};

function readDraft(form: HTMLFormElement): Draft {
  const fd = new FormData(form);
  const season = Number(fd.get("seasonNumber"));
  return {
    name: text(fd, "name") ?? "",
    date: text(fd, "date"),
    endDate: text(fd, "endDate"),
    yearOnly: fd.get("yearOnly") === "on",
    venue: text(fd, "venue"),
    status: (text(fd, "status") ?? "Upcoming") as EventStatus,
    registrationUrl: text(fd, "registrationUrl"),
    registrationOpens: text(fd, "registrationOpens"),
    registrationDeadline: text(fd, "registrationDeadline"),
    winners: text(fd, "winners"),
    seriesId: text(fd, "seriesId"),
    seasonNumber: Number.isFinite(season) && season > 0 ? season : null,
  };
}

// The event worked out exactly as the public hub does it: code, sport, status from the dates,
// champions, and the data notes the hub keeps for the admin.
function preview(base: Event | undefined, draft: Draft, banner: string | null): HubEvent | null {
  const id = base?.id ?? "draft";
  const event: Event = {
    id,
    description: "",
    gallery: base?.gallery ?? [],
    galleryCaptions: base?.galleryCaptions ?? {},
    bannerImage: banner,
    matchCount: null,
    teamCount: null,
    participantCount: null,
    prizeFirst: null,
    prizeSecond: null,
    prizeThird: null,
    prizePool: null,
    runnersUp: null,
    secondRunnerUp: null,
    manOfTournament: null,
    ...draft,
  };
  return hubEvents([event]).find((e) => e.id === id) ?? null;
}

// Same layout as the card on the public events pitch, without the links.
function LiveEvent({ e }: { e: HubEvent | null }) {
  if (!e) return null;
  const range = dateRange(e);
  return (
    <div>
      <div className="flex items-start gap-4">
        <span className="relative block h-[120px] w-[96px] shrink-0 overflow-hidden rounded-md bg-surface-2">
          {e.poster ? (
            // eslint-disable-next-line @next/next/no-img-element -- blob preview or stored banner
            <img src={e.poster} alt="" className="h-full w-full object-cover" />
          ) : (
            <SportIcon aria-hidden sport={sportIcon(e.sport)} strokeWidth={1.2} className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-ink/25" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display text-[14px] font-extrabold uppercase tracking-[0.04em] text-accent">{e.code}</span>
            <StatusMark status={e.status} className="text-[11px]" />
          </div>
          <p className="mt-1 line-clamp-2 font-display text-[24px] font-extrabold uppercase leading-[0.95] text-ink">{e.name || "Event name"}</p>
          <p className="mt-1.5 text-[13px] text-ink/70">{[range ?? "Date not on record", e.venue, sportLabel(e.sport)].filter(Boolean).join(" · ")}</p>
          {e.champions[0] && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-ink">
              <Trophy aria-hidden className="h-3.5 w-3.5 shrink-0 text-accent" />
              <span className="truncate">{e.champions[0].names}</span>
            </p>
          )}
        </div>
      </div>
      {e.dataNotes.length > 0 && (
        <ul className="mt-4 space-y-1.5 rounded-[10px] border border-[#FBBF24]/40 px-3 py-2.5 [[data-theme=light]_&]:border-[#B45309]/40">
          {e.dataNotes.map((note) => (
            <li key={note} className="flex gap-2 text-[12.5px] leading-snug text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]">
              <AlertTriangle aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {note}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const SAVE_STATUS: Record<HubStatus, { status: Status; label: string }> = {
  live: { status: "live", label: "Live now" },
  "registration-open": { status: "scheduled", label: "Registration open" },
  upcoming: { status: "scheduled", label: "Upcoming" },
  finished: { status: "archived", label: "Finished" },
};

export function EventForm({ event, series, action }: { event?: Event; series: EventSeries[]; action: FormAction }) {
  const [state, formAction] = useFormState(action, {});
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState<Draft>(() => ({
    name: event?.name ?? "",
    date: event?.date ?? null,
    endDate: event?.endDate ?? null,
    yearOnly: event?.yearOnly ?? false,
    venue: event?.venue ?? null,
    status: event?.status ?? "Upcoming",
    registrationUrl: event?.registrationUrl ?? null,
    registrationOpens: event?.registrationOpens ?? null,
    registrationDeadline: event?.registrationDeadline ?? null,
    winners: event?.winners ?? null,
    seriesId: event?.seriesId ?? null,
    seasonNumber: event?.seasonNumber ?? null,
  }));
  const [yearOnly, setYearOnly] = useState(event?.yearOnly ?? false);
  const [banner, setBanner] = useState<string | null>(event?.bannerImage ?? null);
  const live = useMemo(() => preview(event, { ...draft, yearOnly }, banner), [event, draft, yearOnly, banner]);
  const saveState = event && live ? SAVE_STATUS[live.status] : { status: "draft" as Status, label: "New" };
  const sync = () => form.current && setDraft(readDraft(form.current));

  return (
    <form ref={form} action={formAction} onChange={sync}>
      <EditorGrid live={<LiveEvent e={live} />}>
        <Card number="01" label="The event" frame>
          <div className="space-y-5">
            <FormField label="Name" htmlFor="name" hint="Include the year, e.g. NSU Basketball League 2026.">
              <Input id="name" name="name" required defaultValue={event?.name} />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Series" htmlFor="seriesId" hint="Groups this season with the others, e.g. NBL.">
                <Select id="seriesId" name="seriesId" defaultValue={event?.seriesId ?? ""}>
                  <option value="">Not part of a series</option>
                  {series.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.abbreviation} · {s.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Season number" htmlFor="seasonNumber" hint="Leave empty if you don't know it.">
                <Input id="seasonNumber" name="seasonNumber" type="number" min={1} defaultValue={event?.seasonNumber ?? ""} />
              </FormField>
            </div>
            <FormField label="Description" htmlFor="description" hint="What happened, in plain words: who played, where, how it ended.">
              <Textarea id="description" name="description" rows={5} required defaultValue={event?.description} />
            </FormField>
            <FormField label="Status" htmlFor="status" hint="Only used when there's no full date. With dates, the site works the status out itself.">
              <Select id="status" name="status" defaultValue={event?.status ?? "Upcoming"}>
                <option value="Upcoming">Upcoming</option>
                <option value="Running">Running</option>
                <option value="Finished">Finished</option>
              </Select>
            </FormField>
          </div>
        </Card>

        <Card number="02" label="Banner" frame>
          <ImageUploader name="bannerImage" label="Banner image" existingUrl={event?.bannerImage} aspectRatio={16 / 10} onPreview={setBanner} />
        </Card>

        <Card number="03" label="When and where" frame>
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Start date" htmlFor="date" hint="Leave empty if even the year is unknown.">
                <Input id="date" name="date" type="date" defaultValue={event?.date ?? ""} />
              </FormField>
              <FormField label="End date" htmlFor="endDate" hint="Only for events over more than one day.">
                <Input id="endDate" name="endDate" type="date" defaultValue={event?.endDate ?? ""} />
              </FormField>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-[10px] border border-hi/10 px-4 py-3">
              <div>
                <p className="text-[13px] font-semibold text-ink/85">Only the year is known</p>
                <p className="mt-0.5 text-[12px] text-ink/55">Shows just the year. Set the start date to 1 January of that year.</p>
              </div>
              <Toggle checked={yearOnly} onChange={setYearOnly} label="Only the year is known" />
              {yearOnly && <input type="hidden" name="yearOnly" value="on" />}
            </div>
            <FormField label="Venue" htmlFor="venue">
              <Input id="venue" name="venue" placeholder="e.g. NSU Indoor Court" defaultValue={event?.venue ?? ""} />
            </FormField>
          </div>
        </Card>

        <Card number="04" label="Registration" frame>
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Opens" htmlFor="registrationOpens">
                <Input id="registrationOpens" name="registrationOpens" type="date" defaultValue={event?.registrationOpens ?? ""} />
              </FormField>
              <FormField label="Deadline" htmlFor="registrationDeadline">
                <Input id="registrationDeadline" name="registrationDeadline" type="date" defaultValue={event?.registrationDeadline ?? ""} />
              </FormField>
            </div>
            <FormField label="Registration link" htmlFor="registrationUrl" hint="A Google Form or similar. The Register button shows between the opening date and the deadline.">
              <Input id="registrationUrl" name="registrationUrl" type="url" placeholder="https://forms.gle/..." defaultValue={event?.registrationUrl ?? ""} />
            </FormField>
          </div>
        </Card>

        <Card number="05" label="Numbers" frame>
          <div className="grid gap-5 sm:grid-cols-3">
            <FormField label="Teams" htmlFor="teamCount">
              <Input id="teamCount" name="teamCount" type="number" min={0} defaultValue={event?.teamCount ?? ""} />
            </FormField>
            <FormField label="Athletes" htmlFor="participantCount">
              <Input id="participantCount" name="participantCount" type="number" min={0} defaultValue={event?.participantCount ?? ""} />
            </FormField>
            <FormField label="Matches" htmlFor="matchCount">
              <Input id="matchCount" name="matchCount" type="number" min={0} defaultValue={event?.matchCount ?? ""} />
            </FormField>
          </div>
        </Card>

        <Card number="06" label="Prizes (BDT)" frame>
          <div className="space-y-5">
            <FormField label="Total prize pool" htmlFor="prizePool">
              <Input id="prizePool" name="prizePool" placeholder="e.g. ৳50,000" defaultValue={event?.prizePool ?? ""} />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-3">
              <FormField label="1st place" htmlFor="prizeFirst">
                <Input id="prizeFirst" name="prizeFirst" defaultValue={event?.prizeFirst ?? ""} />
              </FormField>
              <FormField label="2nd place" htmlFor="prizeSecond">
                <Input id="prizeSecond" name="prizeSecond" defaultValue={event?.prizeSecond ?? ""} />
              </FormField>
              <FormField label="3rd place" htmlFor="prizeThird">
                <Input id="prizeThird" name="prizeThird" defaultValue={event?.prizeThird ?? ""} />
              </FormField>
            </div>
          </div>
        </Card>

        <div id="results" className="scroll-mt-20">
          <Card number="07" label="Results" frame>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Champion" htmlFor="winners" hint="One line each. With categories, add them in brackets: NSU Falcons (Male).">
                <Textarea id="winners" name="winners" rows={2} defaultValue={event?.winners ?? ""} />
              </FormField>
              <FormField label="Runner-up" htmlFor="runnersUp">
                <Textarea id="runnersUp" name="runnersUp" rows={2} defaultValue={event?.runnersUp ?? ""} />
              </FormField>
              <FormField label="Second runner-up" htmlFor="secondRunnerUp">
                <Textarea id="secondRunnerUp" name="secondRunnerUp" rows={2} defaultValue={event?.secondRunnerUp ?? ""} />
              </FormField>
              <FormField label="Player of the tournament" htmlFor="manOfTournament">
                <Textarea id="manOfTournament" name="manOfTournament" rows={2} defaultValue={event?.manOfTournament ?? ""} />
              </FormField>
            </div>
          </Card>
        </div>
      </EditorGrid>
      <SaveBar
        status={saveState.status}
        statusLabel={saveState.label}
        cancelHref="/admin/dashboard/events"
        submitLabel={event ? "Save changes" : "Add event"}
        error={state?.error}
      />
    </form>
  );
}
