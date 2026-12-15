"use client";

import Image from "next/image";
import { useState } from "react";
import { useFormState } from "react-dom";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Select } from "@/components/admin/Select";
import { Card } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import { heroFraming, type HeroPhoto } from "@/lib/home";
import type { Event } from "@/lib/types";

type FormAction = (prevState: { error?: string; success?: boolean } | undefined, formData: FormData) => Promise<{ error?: string; success?: boolean }>;

// The homepage hero's words, the event pinned to the live strip, and the (currently unused)
// showcase video. The live card is the hero as the homepage draws it, in miniature.
export function HomeContentForm({
  tagline,
  orgName,
  videoUrl,
  featuredEventId,
  events,
  heroPhoto,
  action,
}: {
  tagline: string;
  orgName: string;
  videoUrl: string;
  featuredEventId: string | null;
  events: Event[];
  /** The hero photo the homepage uses. */
  heroPhoto: HeroPhoto;
  action: FormAction;
}) {
  const [state, formAction] = useFormState(action, {});
  const [eyebrow, setEyebrow] = useState(orgName);
  const [line, setLine] = useState(tagline);
  const [featured, setFeatured] = useState(featuredEventId ?? "");
  const pinned = events.find((e) => e.id === featured);

  return (
    <form action={formAction}>
      <EditorGrid
        live={
          <div className="space-y-3">
            <div data-theme="dark" className="relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[14px] bg-page [clip-path:polygon(0_0,100%_0,100%_calc(100%-14px),0_100%)]">
              <Image src={heroPhoto.src} alt="" fill sizes="360px" {...heroFraming(heroPhoto)} />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-page via-page/55 to-page/20" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-page/85 via-page/30 to-transparent" />
              <div className="relative px-4 pb-7 [font-family:var(--font-home),system-ui,sans-serif]">
                <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-accent">{eyebrow || "North South University"}</p>
                <p className="mt-1.5 font-display text-[34px] font-extrabold uppercase leading-[0.88] text-hi [text-wrap:balance]">NSU Games&nbsp;&amp; Sports Club</p>
                <p className="mt-2.5 text-[12.5px] leading-snug text-ink/85 [text-wrap:pretty]">{line || "One club. Every sport. Play for NSU."}</p>
              </div>
            </div>
            <p className="text-[12px] leading-snug text-ink/55">
              Live strip: {pinned ? <span className="text-hi">{pinned.name}</span> : "the site picks the next event, or the latest result"}.
            </p>
          </div>
        }
      >
        <Card number="01" label="Hero words" frame>
          <div className="space-y-5">
            <FormField label="Line above the name" htmlFor="orgName" hint="The small teal line over “NSU Games & Sports Club”.">
              <Input id="orgName" name="orgName" required defaultValue={orgName} onChange={(e) => setEyebrow(e.target.value)} />
            </FormField>
            <FormField label="Tagline" htmlFor="tagline" hint="One short line under the name. Plain words, no exclamation marks.">
              <Input id="tagline" name="tagline" required defaultValue={tagline} onChange={(e) => setLine(e.target.value)} />
            </FormField>
          </div>
        </Card>

        <Card number="02" label="Live strip" frame>
          <FormField
            label="Pinned event"
            htmlFor="featuredEventId"
            hint="Shown under the hero: as next up if it hasn't finished, as the latest result if it has. None lets the site choose."
          >
            <Select id="featuredEventId" name="featuredEventId" value={featured} onChange={(e) => setFeatured(e.target.value)}>
              <option value="">None (the site chooses)</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name}
                </option>
              ))}
            </Select>
          </FormField>
        </Card>

        <Card number="03" label="Showcase video" frame>
          <p className="-mt-2 mb-5 text-[13px] text-ink/60">The homepage doesn&rsquo;t play a video at the moment. Anything saved here is kept for later.</p>
          <div className="space-y-5">
            <FormField label="Video link" htmlFor="videoUrl" hint="A YouTube link or a direct .mp4 / .webm link.">
              <Input id="videoUrl" name="videoUrl" type="url" placeholder="https://www.youtube.com/watch?v=..." defaultValue={videoUrl} />
            </FormField>
            <FormField label="Or upload a file" htmlFor="videoFile" hint="MP4 or WebM, up to 50 MB. Replaces the link above.">
              <input
                id="videoFile"
                name="videoFile"
                type="file"
                accept="video/mp4,video/webm"
                className="w-full text-[13px] text-ink/60 file:mr-4 file:min-h-[40px] file:rounded-[10px] file:border file:border-hi/20 file:bg-transparent file:px-4 file:text-[13px] file:font-semibold file:text-hi hover:file:border-hi/40"
              />
            </FormField>
          </div>
        </Card>
      </EditorGrid>
      <SaveBar
        status={state?.success ? "published" : "live"}
        statusLabel={state?.success ? "Saved" : "On the homepage"}
        cancelHref="/admin/dashboard"
        submitLabel="Save changes"
        error={state?.error}
      />
    </form>
  );
}
