"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Textarea } from "@/components/admin/Textarea";
import { Select } from "@/components/admin/Select";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Card } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import type { Achievement, Team } from "@/lib/types";

type FormAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

// The live card: the achievement as a row of the public trophy room (photo, year, team, title,
// the start of the story).
function LedgerPreview({ title, team, date, story, photo }: { title: string; team: string; date: string; story: string; photo: string | null }) {
  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] bg-surface-2">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- blob preview or stored photo
          <img src={photo} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink/45">No photo yet</span>
        )}
      </div>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
        {date ? date.slice(0, 4) : "Undated"} · {team || "NSU SC"}
      </p>
      <p className="mt-1 text-[17px] font-semibold leading-snug text-hi">{title || "Achievement title"}</p>
      <p className="mt-1 line-clamp-3 text-[13px] leading-snug text-ink/65">{story || "The story appears here."}</p>
    </div>
  );
}

export function AchievementForm({ achievement, teams, action }: { achievement?: Achievement; teams: Team[]; action: FormAction }) {
  const [state, formAction] = useFormState(action, {});
  const [title, setTitle] = useState(achievement?.title ?? "");
  const [teamId, setTeamId] = useState(achievement?.teamId ?? "");
  const [date, setDate] = useState(achievement?.date ?? "");
  const [story, setStory] = useState(achievement?.description ?? "");
  const [photo, setPhoto] = useState<string | null>(achievement?.photo ?? null);
  const team = teams.find((t) => t.id === teamId)?.name ?? "";

  return (
    <form action={formAction}>
      <EditorGrid live={<LedgerPreview title={title} team={team} date={date} story={story} photo={photo} />}>
        <Card number="01" label="Details" frame>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Team" htmlFor="teamId" hint="Club-wide entries show as NSU SC.">
              <Select id="teamId" name="teamId" defaultValue={achievement?.teamId ?? ""} onChange={(e) => setTeamId(e.target.value)}>
                <option value="">None — club-wide (shown as NSU SC)</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Date" htmlFor="date" hint="Optional. The site shows the year; undated entries go to the archive.">
              <Input id="date" name="date" type="date" defaultValue={achievement?.date ?? undefined} onChange={(e) => setDate(e.target.value)} />
            </FormField>
          </div>
          <div className="mt-5">
            <FormField label="Title" htmlFor="title" count={title.length} max={90}>
              <Input id="title" name="title" required defaultValue={achievement?.title} onChange={(e) => setTitle(e.target.value)} />
            </FormField>
          </div>
        </Card>
        <Card number="02" label="Story" frame>
          <FormField label="Description" htmlFor="description" hint="Facts first: who, what, when and where. This is the full story on the achievement page.">
            <Textarea id="description" name="description" rows={7} required defaultValue={achievement?.description} onChange={(e) => setStory(e.target.value)} />
          </FormField>
        </Card>
        <Card number="03" label="Photo" frame>
          <ImageUploader name="photo" label="Main photo" existingUrl={achievement?.photo} aspectRatio={16 / 10} onPreview={setPhoto} />
        </Card>
      </EditorGrid>
      <SaveBar
        status={achievement ? "live" : "draft"}
        statusLabel={achievement ? "On the site" : "New"}
        cancelHref="/admin/dashboard/achievements"
        submitLabel={achievement ? "Save changes" : "Create achievement"}
        error={state?.error}
      />
    </form>
  );
}
