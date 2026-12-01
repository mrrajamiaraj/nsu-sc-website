"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { AlertTriangle } from "lucide-react";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Textarea } from "@/components/admin/Textarea";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Card } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import { teamSlug, teamSport } from "@/lib/squads";
import type { Team } from "@/lib/types";

type FormAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

const SIDE = { men: "Men", women: "Women" } as const;

// What the public site reads from a team: the name, split into sport and side, its address,
// and the banner. Nothing else on this form is shown publicly.
export function SquadPlate({ name, banner, players }: { name: string; banner: string | null; players?: number }) {
  const { sport, gender } = teamSport({ name: name || "Sport" });
  const slug = teamSlug({ name: name || "sport" });
  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] bg-surface-2">
        {banner ? (
          // eslint-disable-next-line @next/next/no-img-element -- blob preview or stored banner
          <img src={banner} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink/40">No team photo</span>
        )}
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 to-transparent" />
        <p className="absolute bottom-3 left-4 right-4 font-display text-[28px] font-extrabold uppercase leading-[0.9] text-white">
          {sport}
          {gender && <span className="block text-[#3fcfca]">{SIDE[gender]}</span>}
        </p>
      </div>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink/55">
        /teams/{slug}
        {players !== undefined && ` · ${players} player${players === 1 ? "" : "s"}`}
      </p>
      {!gender && name.trim() && (
        <p className="mt-3 flex gap-2 text-[12.5px] leading-snug text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]">
          <AlertTriangle aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          No side in the name, so this squad has no Men or Women tab. End the name with Male or Female if it has one.
        </p>
      )}
    </div>
  );
}

export function TeamForm({ team, players, action }: { team?: Team; players?: number; action: FormAction }) {
  const [state, formAction] = useFormState(action, {});
  const [name, setName] = useState(team?.name ?? "");
  const [banner, setBanner] = useState<string | null>(team?.bannerImage ?? null);

  return (
    <form action={formAction}>
      <EditorGrid live={<SquadPlate name={name} banner={banner} players={players} />}>
        <Card number="01" label="The squad" frame>
          <div className="space-y-5">
            <FormField label="Name" htmlFor="name" hint="Sport, then the side: Football Male, Volleyball Female. The site builds the team's address and tabs from it.">
              <Input id="name" name="name" required defaultValue={team?.name} onChange={(e) => setName(e.target.value)} />
            </FormField>
            <FormField label="Description" htmlFor="description" hint="For the panel only. Not shown on the public site.">
              <Textarea id="description" name="description" rows={3} required defaultValue={team?.description} />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Nickname" htmlFor="nickname" hint="For the panel only.">
                <Input id="nickname" name="nickname" defaultValue={team?.nickname ?? ""} />
              </FormField>
              <FormField label="Achievement note" htmlFor="achievement" hint="For the panel only. Titles shown on the site come from Achievements.">
                <Input id="achievement" name="achievement" defaultValue={team?.achievement ?? ""} />
              </FormField>
            </div>
          </div>
        </Card>
        <Card number="02" label="Team photo" frame>
          <ImageUploader name="bannerImage" label="Team photo" existingUrl={team?.bannerImage} aspectRatio={16 / 10} onPreview={setBanner} />
        </Card>
      </EditorGrid>
      <SaveBar
        status={team ? "live" : "draft"}
        statusLabel={team ? "On the site" : "New"}
        cancelHref="/admin/dashboard/teams"
        submitLabel={team ? "Save changes" : "Add squad"}
        error={state?.error}
      />
    </form>
  );
}
