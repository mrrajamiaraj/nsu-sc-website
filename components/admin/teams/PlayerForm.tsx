"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { AlertTriangle, UserRound } from "lucide-react";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Select } from "@/components/admin/Select";
import { Textarea } from "@/components/admin/Textarea";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ShowContactToggle } from "@/components/admin/ShowContactToggle";
import { ContactsGate } from "@/components/admin/access/ContactsGate";
import { Card } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import { normaliseName, parsePosition, usefulBio } from "@/lib/team-sheet";
import type { Player } from "@/lib/types";

type FormAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

const WARN = "flex gap-2 text-[12.5px] leading-snug text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]";

// The player as the team sheet reads them: the name tidied, the free-text position split into
// role, captaincy and shirt number, and the bio only when it says something.
function SheetRow({ name, position, bio, photo }: { name: string; position: string; bio: string; photo: string | null }) {
  const parsed = parsePosition(position);
  const shownBio = usefulBio(bio);
  const notes: string[] = [];
  if (parsed.staff) notes.push("This position reads as staff, so the site lists this person with the officials, not the squad. Add coaches and managers under Officials on the team page instead.");
  if (bio.trim() && !shownBio) notes.push("The bio is too short or too generic to show, so the site leaves it out. Write at least 30 characters about the player.");
  if (!photo) notes.push("No photo yet. The site shows an empty silhouette.");
  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-2">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- blob preview or stored photo
            <img src={photo} alt="" className="h-full w-full object-cover object-top" />
          ) : (
            <UserRound aria-hidden className="h-7 w-7 text-ink/30" />
          )}
        </span>
        <div className="min-w-0">
          <p className="text-[16px] font-semibold text-ink">
            {normaliseName(name) || "Player name"}
            {parsed.captain && <span className="ml-2 rounded-full bg-[#3fcfca] px-1.5 py-0.5 font-display text-[12px] font-extrabold text-[#002e2c]">{parsed.captain}</span>}
          </p>
          <p className="mt-0.5 text-[14px] text-ink/70">{[parsed.role ?? "No position", parsed.number && `#${parsed.number}`].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      {shownBio && <p className="mt-4 line-clamp-4 text-[14px] leading-relaxed text-ink/75">{shownBio}</p>}
      {notes.length > 0 && (
        <ul className="mt-4 space-y-1.5 rounded-[10px] border border-[#FBBF24]/40 px-3 py-2.5 [[data-theme=light]_&]:border-[#B45309]/40">
          {notes.map((note) => (
            <li key={note} className={WARN}>
              <AlertTriangle aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {note}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function PlayerForm({ player, teamId, action }: { player?: Player; teamId: string; action: FormAction }) {
  const [state, formAction] = useFormState(action, {});
  const [name, setName] = useState(player?.name ?? "");
  const [position, setPosition] = useState(player?.position ?? "");
  const [bio, setBio] = useState(player?.bio ?? "");
  const [photo, setPhoto] = useState<string | null>(player?.photo ?? null);

  return (
    <form action={formAction}>
      <EditorGrid live={<SheetRow name={name} position={position} bio={bio} photo={photo} />}>
        <Card number="01" label="The player" frame>
          <div className="space-y-5">
            <FormField label="Name" htmlFor="name">
              <Input id="name" name="name" required defaultValue={player?.name} onChange={(e) => setName(e.target.value)} />
            </FormField>
            <FormField label="Position" htmlFor="position" hint='Role first, then the captaincy and number if any: "Captain, Libero (L) · #19". Coaches and managers go under Officials.'>
              <Input id="position" name="position" required defaultValue={player?.position} placeholder="e.g. Forward · #9" onChange={(e) => setPosition(e.target.value)} />
            </FormField>
            <FormField label="Gender" htmlFor="gender" hint="Set this on mixed teams (e.g. Volleyball) to split the roster into Male and Female.">
              <Select id="gender" name="gender" defaultValue={player?.gender ?? ""}>
                <option value="">Not specified</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </Select>
            </FormField>
            <FormField label="Bio" htmlFor="bio" hint="A line or two in plain words: years in the squad, best result.">
              <Textarea id="bio" name="bio" rows={3} required defaultValue={player?.bio} onChange={(e) => setBio(e.target.value)} />
            </FormField>
          </div>
        </Card>

        <Card number="02" label="Photo" frame>
          <ImageUploader name="photo" label="Photo" existingUrl={player?.photo} aspectRatio={16 / 10} onPreview={setPhoto} />
        </Card>

        <Card number="03" label="Contact" frame>
          <div className="space-y-5">
            <ContactsGate>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Email" htmlFor="email">
                <Input id="email" name="email" type="email" required defaultValue={player?.email} />
              </FormField>
              <FormField label="Phone" htmlFor="phone">
                <Input id="phone" name="phone" type="tel" defaultValue={player?.phone ?? ""} />
              </FormField>
            </div>
            <ShowContactToggle defaultChecked={player?.showContactPublicly ?? false} what="the email and phone" />
            </ContactsGate>
            <FormField label="Facebook" htmlFor="facebook" hint="The only link shown on the player's public card.">
              <Input id="facebook" name="facebook" type="url" defaultValue={player?.facebook ?? ""} placeholder="https://www.facebook.com/..." />
            </FormField>
          </div>
        </Card>
      </EditorGrid>
      <SaveBar
        status={player ? "live" : "draft"}
        statusLabel={player ? "On the site" : "New"}
        cancelHref={`/admin/dashboard/teams/${teamId}/edit`}
        submitLabel={player ? "Save changes" : "Add player"}
        error={state?.error}
      />
    </form>
  );
}
