"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { ChevronDown } from "lucide-react";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Textarea } from "@/components/admin/Textarea";
import { Card } from "@/components/admin/ui/Backstage";
import { SaveBar } from "@/components/admin/ui/Editor";
import type { CoreValueContent } from "@/components/about/CoreValues";

type FormAction = (prevState: { error?: string; success?: boolean } | undefined, formData: FormData) => Promise<{ error?: string; success?: boolean }>;

interface AboutContentFormValues {
  heroSubtitle: string;
  storyHeading: string;
  storyHighlights: string[];
  statEstablished: string;
  statMembers: string;
  statChampionships: string;
  missionText: string;
  missionPoints: string[];
  visionText: string;
  visionPoints: string[];
  coreValues: CoreValueContent[];
}

const sub = "font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55";

// The founding year is the one field here the site reads (the homepage's "Years as a club").
// The rest were the old About page's; the rebuilt page tells the club's story from its records
// instead. They're kept (the save still asks for them) under "Not on the site". No `required`
// on those inputs: a blank one inside the closed section would block the save silently; the
// server names any missing field.
export function AboutContentForm({ values, action }: { values: AboutContentFormValues; action: FormAction }) {
  const [state, formAction] = useFormState(action, {});
  const [established, setEstablished] = useState(values.statEstablished);
  const founded = Number(established.match(/\b(1[89]|20)\d{2}\b/)?.[0]) || null;
  const thisYear = new Date().getFullYear();
  const years = founded && founded <= thisYear ? thisYear - founded : null;

  return (
    <form action={formAction} className="space-y-6">
      <Card number="02" label="Founding year" frame className="max-w-3xl">
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <FormField label="Established" htmlFor="statEstablished" hint="The year the club was founded. The homepage counts “Years as a club” from it.">
            <Input id="statEstablished" name="statEstablished" required defaultValue={values.statEstablished} placeholder="1995" onChange={(e) => setEstablished(e.target.value)} />
          </FormField>
          <div className="rounded-[10px] border border-hi/10 px-4 py-2.5 sm:mb-6">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink/55">Homepage shows</p>
            <p className="mt-0.5 font-display text-[22px] font-extrabold uppercase leading-none text-hi">{years != null ? `${years} years` : "No count"}</p>
          </div>
        </div>
      </Card>

      <details className="group max-w-3xl rounded-[14px] border border-hi/[0.08] bg-surface">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:p-6 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">Not on the site</span>
            <span className="mt-1 block text-[14px] text-ink/70">Mission, vision, values, highlights and the other stats from the old About page.</span>
          </span>
          <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-ink/55 transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-8 border-t border-hi/[0.08] p-5 sm:p-6">
          <p className="text-[13px] text-ink/60">
            The About page is built from the club&rsquo;s records and doesn&rsquo;t read these. They&rsquo;re kept in case a section comes back, and the save still needs each one filled in. Only
            write what the club can back up.
          </p>
          <div className="space-y-5">
            <p className={sub}>Hero and story</p>
            <FormField label="Subtitle" htmlFor="heroSubtitle">
              <Textarea id="heroSubtitle" name="heroSubtitle" defaultValue={values.heroSubtitle} rows={2} />
            </FormField>
            <FormField label="Story heading" htmlFor="storyHeading">
              <Input id="storyHeading" name="storyHeading" defaultValue={values.storyHeading} />
            </FormField>
            <FormField label="Highlights" htmlFor="storyHighlights" hint="One per line.">
              <Textarea id="storyHighlights" name="storyHighlights" defaultValue={values.storyHighlights.join("\n")} rows={4} />
            </FormField>
          </div>
          <div className="space-y-5">
            <p className={sub}>Stats</p>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Active members" htmlFor="statMembers">
                <Input id="statMembers" name="statMembers" defaultValue={values.statMembers} />
              </FormField>
              <FormField label="Championships" htmlFor="statChampionships">
                <Input id="statChampionships" name="statChampionships" defaultValue={values.statChampionships} />
              </FormField>
            </div>
          </div>
          <div className="space-y-5">
            <p className={sub}>Mission and vision</p>
            <FormField label="Mission" htmlFor="missionText">
              <Textarea id="missionText" name="missionText" defaultValue={values.missionText} rows={3} />
            </FormField>
            <FormField label="Mission points" htmlFor="missionPoints" hint="One per line.">
              <Textarea id="missionPoints" name="missionPoints" defaultValue={values.missionPoints.join("\n")} rows={3} />
            </FormField>
            <FormField label="Vision" htmlFor="visionText">
              <Textarea id="visionText" name="visionText" defaultValue={values.visionText} rows={3} />
            </FormField>
            <FormField label="Vision points" htmlFor="visionPoints" hint="One per line.">
              <Textarea id="visionPoints" name="visionPoints" defaultValue={values.visionPoints.join("\n")} rows={3} />
            </FormField>
          </div>
          <div className="space-y-5">
            <p className={sub}>Core values</p>
            {values.coreValues.map((value, index) => (
              <div key={index} className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <FormField label={`Value ${index + 1}`} htmlFor={`coreValueTitle${index}`}>
                  <Input id={`coreValueTitle${index}`} name={`coreValueTitle${index}`} defaultValue={value.title} />
                </FormField>
                <FormField label="Description" htmlFor={`coreValueDescription${index}`}>
                  <Input id={`coreValueDescription${index}`} name={`coreValueDescription${index}`} defaultValue={value.description} />
                </FormField>
              </div>
            ))}
          </div>
        </div>
      </details>

      <SaveBar
        status={state?.success ? "published" : "live"}
        statusLabel={state?.success ? "Saved" : "On the site"}
        cancelHref="/admin/dashboard"
        submitLabel="Save changes"
        error={state?.error}
      />
    </form>
  );
}
