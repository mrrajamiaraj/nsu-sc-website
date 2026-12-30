"use client";

import { useMemo, useState } from "react";
import { useFormState } from "react-dom";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Textarea } from "@/components/admin/Textarea";
import { Select } from "@/components/admin/Select";
import { Toggle } from "@/components/admin/Toggle";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ShowContactToggle } from "@/components/admin/ShowContactToggle";
import { ContactsGate } from "@/components/admin/access/ContactsGate";
import { Card, buttonClass } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import { CardFront } from "@/components/members/album/Card";
import { panelSheet } from "@/lib/members-sheet";
import { FOCUS_DEFAULT, type PortraitFocus } from "@/lib/portrait";
import type { HeadFrame } from "@/lib/data/cutouts";
import type { CutoutFrame } from "@/lib/team-sheet";
import type { Member, MemberTier, Team } from "@/lib/types";
import { cn } from "@/lib/utils";

type FormAction = (prevState: { error?: string; notice?: string } | undefined, formData: FormData) => Promise<{ error?: string; notice?: string }>;

const TIERS: MemberTier[] = ["Executive", "Sub-Executive", "General", "Faculty Advisor"];

function Slider({ label, name, value, min, max, step, onChange }: { label: string; name: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-[13px] font-semibold text-ink/85">
        {label}
        <span className="font-mono text-[11px] tabular-nums text-ink/50">{value}</span>
      </span>
      <input type="range" name={name} min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-[#3fcfca]" />
    </label>
  );
}

export function MemberForm({
  member,
  action,
  teams,
  staffTeamIds = [],
  frame = null,
  head = null,
}: {
  member?: Member;
  action: FormAction;
  teams: Pick<Team, "id" | "name">[];
  staffTeamIds?: string[];
  /** The photo's cut-out and head frames, as the Members page works them out. */
  frame?: CutoutFrame | null;
  head?: HeadFrame | null;
}) {
  const [state, formAction] = useFormState(action, {});
  const [tier, setTier] = useState<MemberTier>(member?.tier ?? "General");
  const [name, setName] = useState(member?.name ?? "");
  const [designation, setDesignation] = useState(member?.designation ?? "");
  const [sport, setSport] = useState(member?.sport ?? "");
  const [photo, setPhoto] = useState<string | null>(member?.photo ?? null);
  const handSet = member?.photoFocusX != null || member?.photoFocusY != null || member?.photoZoom != null;
  const [cropOn, setCropOn] = useState(handSet);
  const [focus, setFocus] = useState<PortraitFocus>({
    x: member?.photoFocusX ?? FOCUS_DEFAULT.x,
    y: member?.photoFocusY ?? FOCUS_DEFAULT.y,
    zoom: member?.photoZoom ?? FOCUS_DEFAULT.zoom,
  });
  const designationRequired = tier !== "Sub-Executive";
  const staffRole = tier === "Executive" ? "Team Manager" : tier === "Sub-Executive" ? "Team In-charge" : null;

  // The card exactly as the album builds it (name tidied, role from the designation, armband
  // for the president, the page's finish, the crop rule).
  const person = useMemo(() => {
    const draft = {
      id: member?.id ?? "draft",
      name: name || "Member name",
      designation: designation || null,
      tier,
      sport: sport || null,
      photo,
      photoFocusX: cropOn ? focus.x : null,
      photoFocusY: cropOn ? focus.y : null,
      photoZoom: cropOn ? focus.zoom : null,
    } as Member;
    const stored = photo && photo === member?.photo;
    return panelSheet([draft], stored && frame ? { [photo]: frame } : {}, new Map(), stored && head ? { [photo]: head } : {})[0];
  }, [member, name, designation, tier, sport, photo, cropOn, focus, frame, head]);

  return (
    <form action={formAction}>
      <EditorGrid
        live={
          <div className="mx-auto w-[220px]">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[14px]">
              <CardFront person={person} sizes="220px" />
            </div>
          </div>
        }
      >
        <Card number="01" label="Who" frame>
          <div className="space-y-5">
            <FormField label="Name" htmlFor="name">
              <Input id="name" name="name" required defaultValue={member?.name} onChange={(e) => setName(e.target.value)} />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Tier" htmlFor="tier" hint="Which page of the album the card goes on.">
                <Select id="tier" name="tier" value={tier} onChange={(e) => setTier(e.target.value as MemberTier)}>
                  {TIERS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label={designationRequired ? "Designation" : "Designation (optional)"} htmlFor="designation" hint="The teal tab on the card, e.g. President.">
                <Input id="designation" name="designation" required={designationRequired} defaultValue={member?.designation ?? ""} placeholder="e.g. President" onChange={(e) => setDesignation(e.target.value)} />
              </FormField>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <FormField label="Department" htmlFor="department">
                <Input id="department" name="department" defaultValue={member?.department ?? ""} placeholder="e.g. CSE" />
              </FormField>
              <FormField label="Batch" htmlFor="batch">
                <Input id="batch" name="batch" defaultValue={member?.batch ?? ""} placeholder="e.g. Spring 2023" />
              </FormField>
              <FormField label="Sport" htmlFor="sport" hint="Sets the icon on the card.">
                <Input id="sport" name="sport" defaultValue={member?.sport ?? ""} placeholder="e.g. Football" onChange={(e) => setSport(e.target.value)} />
              </FormField>
            </div>
            <FormField label="Bio" htmlFor="additionalInfo" hint="Two or three lines for the back of the card. Leave empty if there's nothing real to say.">
              <Textarea id="additionalInfo" name="additionalInfo" rows={3} defaultValue={member?.additionalInfo ?? ""} />
            </FormField>
          </div>
        </Card>

        <Card number="02" label="Photo" frame>
          <div className="space-y-5">
            <ImageUploader name="photo" label="Photo (transparent cut-out)" existingUrl={member?.photo} aspectRatio={16 / 10} onPreview={setPhoto} />
            <div className="rounded-[10px] border border-hi/10 px-4 py-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-semibold text-ink/85">Set the crop by hand</p>
                  <p className="mt-0.5 text-[12px] text-ink/55">Off: the album finds the head and crops every card the same way.</p>
                </div>
                <Toggle checked={cropOn} onChange={setCropOn} label="Set the crop by hand" />
              </div>
              {cropOn && (
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <Slider label="Left / right" name="photoFocusX" value={focus.x} min={0} max={100} step={1} onChange={(x) => setFocus((f) => ({ ...f, x }))} />
                  <Slider label="Up / down" name="photoFocusY" value={focus.y} min={0} max={100} step={1} onChange={(y) => setFocus((f) => ({ ...f, y }))} />
                  <Slider label="Zoom" name="photoZoom" value={focus.zoom} min={0.5} max={3} step={0.05} onChange={(zoom) => setFocus((f) => ({ ...f, zoom }))} />
                  <button type="button" onClick={() => setFocus(FOCUS_DEFAULT)} className={cn(buttonClass("ghost", "sm"), "justify-self-start sm:col-span-3")}>
                    Reset to centre
                  </button>
                </div>
              )}
            </div>
          </div>
        </Card>

        {staffRole && teams.length > 0 && (
          <Card number="03" label={`${staffRole} of`} frame>
            <p className="-mt-2 mb-4 text-[13px] text-ink/60">Shown in the Officials section of each ticked team&rsquo;s page, above the players.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {teams.map((team) => (
                <label key={team.id} className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-[10px] border border-hi/10 px-4 py-2.5 text-[14px] text-ink/85 transition-colors hover:border-hi/25 has-[:checked]:border-accent/60">
                  <input type="checkbox" name="staffTeamIds" value={team.id} defaultChecked={staffTeamIds.includes(team.id)} className="h-4 w-4 accent-[#3fcfca]" />
                  {team.name}
                </label>
              ))}
            </div>
          </Card>
        )}

        <Card number={staffRole && teams.length > 0 ? "04" : "03"} label="Contact" frame>
          <div className="space-y-5">
            <p className="-mt-2 text-[13px] text-ink/60">At least one of email, phone, Facebook or LinkedIn. The card back only shows the ones filled in.</p>
            <ContactsGate>
            <div className="grid gap-5 sm:grid-cols-3">
              <FormField label="Email" htmlFor="email">
                <Input id="email" name="email" type="email" defaultValue={member?.email ?? ""} />
              </FormField>
              <FormField label="Phone" htmlFor="phone" hint="Public: shown on their card on the Members page.">
                <Input id="phone" name="phone" defaultValue={member?.phone ?? ""} placeholder="+880 1XXX-XXXXXX" />
              </FormField>
              <FormField label="WhatsApp" htmlFor="whatsapp" hint="Only if different from the phone.">
                <Input id="whatsapp" name="whatsapp" defaultValue={member?.whatsapp ?? ""} placeholder="+880 1XXX-XXXXXX" />
              </FormField>
            </div>
            <ShowContactToggle defaultChecked={member?.showContactPublicly ?? false} what="the email and WhatsApp" />
            </ContactsGate>
            <div className="grid gap-5 sm:grid-cols-3">
              <FormField label="Facebook" htmlFor="facebook">
                <Input id="facebook" name="facebook" type="url" defaultValue={member?.facebook ?? ""} placeholder="https://facebook.com/..." />
              </FormField>
              <FormField label="Instagram" htmlFor="instagram">
                <Input id="instagram" name="instagram" type="url" defaultValue={member?.instagram ?? ""} placeholder="https://instagram.com/..." />
              </FormField>
              <FormField label="LinkedIn" htmlFor="linkedin">
                <Input id="linkedin" name="linkedin" type="url" defaultValue={member?.linkedin ?? ""} placeholder="https://linkedin.com/in/..." />
              </FormField>
            </div>
          </div>
        </Card>
      </EditorGrid>
      {state?.notice && (
        <p role="status" className="mt-6 rounded-[10px] border border-[#FBBF24]/40 px-4 py-3 text-[13px] text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]">
          {state.notice}
        </p>
      )}
      <SaveBar
        status={!member ? "draft" : member.isHidden ? "archived" : "live"}
        statusLabel={!member ? "New" : member.isHidden ? "Hidden from the site" : "In the album"}
        cancelHref="/admin/dashboard/members"
        submitLabel={member ? "Save changes" : "Add member"}
        error={state?.error}
      />
    </form>
  );
}
