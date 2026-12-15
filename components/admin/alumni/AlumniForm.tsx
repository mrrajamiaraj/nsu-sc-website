"use client";

import { useMemo, useState } from "react";
import { useFormState } from "react-dom";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Textarea } from "@/components/admin/Textarea";
import { Select } from "@/components/admin/Select";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ContactsGate } from "@/components/admin/access/ContactsGate";
import { Card } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import { AlumniCardFace, Figure, NowCard } from "@/components/alumni/relay/PanelView";
import { relayPerson, relayTerm } from "@/lib/alumni-relay";
import type { HeadFrame } from "@/lib/data/cutouts";
import type { CutoutFrame } from "@/lib/team-sheet";
import type { AlumniClassYear, AlumniProfile } from "@/lib/types";

type FormAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;
type Tier = AlumniProfile["tier"];

const warn = "rounded-[10px] border border-[#FBBF24]/40 px-3 py-2 text-[12.5px] leading-snug text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]";

export function AlumniForm({
  alumnus,
  classYears,
  defaultClassYearId,
  action,
  frame = null,
  head = null,
}: {
  alumnus?: AlumniProfile;
  classYears: AlumniClassYear[];
  defaultClassYearId?: string;
  action: FormAction;
  /** The stored photo's cut-out and head frames, as the Alumni page works them out. */
  frame?: CutoutFrame | null;
  head?: HeadFrame | null;
}) {
  const [state, formAction] = useFormState(action, {});
  const [name, setName] = useState(alumnus?.name ?? "");
  const [classYearId, setClassYearId] = useState(alumnus?.classYearId ?? defaultClassYearId ?? classYears[0]?.id ?? "");
  const [tier, setTier] = useState<Tier>(alumnus?.tier ?? "Executive");
  const [role, setRole] = useState(alumnus?.team ?? "");
  const [now, setNow] = useState(alumnus?.currentRole ?? "");
  const [photo, setPhoto] = useState<string | null>(alumnus?.photo ?? null);

  const year = classYears.find((y) => y.id === classYearId);
  const term = year ? relayTerm(year.label) : null;

  // The person exactly as the Alumni page builds them (name tidied, role read from the "team"
  // field, the head crop from the stored photo's frames).
  const person = useMemo(() => {
    const draft = {
      id: alumnus?.id ?? "draft",
      name: name || "Alumnus name",
      photo,
      classYearId,
      classYear: year?.label ?? "",
      tier,
      team: role || null,
      currentRole: now || null,
      quote: null,
      facebook: null,
      phone: null,
      showContactPublicly: false,
      sortOrder: 0,
    } satisfies AlumniProfile;
    const stored = photo && photo === alumnus?.photo;
    return relayPerson(draft, "draft", term?.slug ?? "", stored && frame ? { [photo]: frame } : {}, stored && head ? { [photo]: head } : {});
  }, [alumnus, name, photo, classYearId, year, tier, role, now, term, frame, head]);

  return (
    <form action={formAction}>
      <EditorGrid
        live={
          <div className="space-y-3">
            {tier === "Executive" ? (
              // Executives stand in the panel line-up (the phone layout's single figure).
              <div data-theme="dark" className="overflow-hidden rounded-[14px] bg-surface pb-5">
                <div className="relative mx-auto mt-6 aspect-[3/4] w-[150px]">
                  <Figure person={person} sizes="300px" />
                </div>
                <div className="mt-3 flex flex-col items-center gap-2 px-4 text-center">
                  <span className="font-display text-[22px] font-extrabold uppercase leading-none text-ink">{person.name}</span>
                  <span className="text-[13px] text-ink/60">{person.role}</span>
                  <NowCard person={person} />
                </div>
              </div>
            ) : (
              <div className="group relative mx-auto aspect-[3/4] w-[220px] overflow-hidden rounded-[14px] bg-surface [isolation:isolate]">
                <AlumniCardFace person={person} panelLabel={term?.label ?? "?"} />
              </div>
            )}
            {!term && year && <p className={warn}>&ldquo;{year.label}&rdquo; doesn&rsquo;t read as a term like 2022-2025, so this panel isn&rsquo;t on the Alumni page.</p>}
            {photo && photo !== alumnus?.photo && <p className="text-[12px] text-ink/55">New photo: the site fits the crop to the head after you save.</p>}
          </div>
        }
      >
        <Card number="01" label="Who" frame>
          <div className="space-y-5">
            <FormField label="Name" htmlFor="name" hint="The site tidies capitals and “Md” for display; the record keeps what you type.">
              <Input id="name" name="name" required defaultValue={alumnus?.name} onChange={(e) => setName(e.target.value)} />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Panel (class year)" htmlFor="classYearId">
                <Select id="classYearId" name="classYearId" value={classYearId} onChange={(e) => setClassYearId(e.target.value)}>
                  {classYears.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.label}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Committee" htmlFor="tier" hint="Executives stand in the line-up; sub-executives get a card.">
                <Select id="tier" name="tier" value={tier} onChange={(e) => setTier(e.target.value as Tier)}>
                  <option value="Executive">Executive</option>
                  <option value="Sub-Executive">Sub-Executive</option>
                </Select>
              </FormField>
            </div>
            {/* Stored in the "team" column: the Alumni page reads it as the seat held. */}
            <FormField label="Role on the panel" htmlFor="team" hint="e.g. President, General Secretary. Empty means a plain Executive or Sub-Executive seat. The line-up is ordered by this.">
              <Input id="team" name="team" defaultValue={alumnus?.team ?? ""} placeholder="e.g. General Secretary" onChange={(e) => setRole(e.target.value)} />
            </FormField>
          </div>
        </Card>

        <Card number="02" label="Now" frame>
          <div className="space-y-5">
            <FormField label="What they do now" htmlFor="currentRole" hint="Shown as “Now: …”. Empty asks visitors to help update it.">
              <Input id="currentRole" name="currentRole" defaultValue={alumnus?.currentRole ?? ""} placeholder="e.g. Product Manager at bKash, Dhaka" onChange={(e) => setNow(e.target.value)} />
            </FormField>
            <FormField label="Quote" htmlFor="quote" hint="Only on their profile drawer. Their own words, or leave it empty.">
              <Textarea id="quote" name="quote" rows={2} defaultValue={alumnus?.quote ?? ""} />
            </FormField>
          </div>
        </Card>

        <Card number="03" label="Photo" frame>
          {/* 4:5 keeps uploads consistent; the Alumni page shows them as cut-outs framed by the head. */}
          <ImageUploader name="photo" label="Photo (transparent cut-out)" existingUrl={alumnus?.photo} aspectRatio={4 / 5} onPreview={setPhoto} />
        </Card>

        <Card number="04" label="Contact" frame>
          <div className="space-y-5">
            <FormField label="Facebook" htmlFor="facebook" hint="A button on their profile drawer.">
              <Input id="facebook" name="facebook" type="url" defaultValue={alumnus?.facebook ?? ""} placeholder="https://www.facebook.com/..." />
            </FormField>
            <ContactsGate>
            <FormField label="Phone" htmlFor="phone" hint="Public: shown on their profile on the Alumni page.">
              <Input id="phone" name="phone" type="tel" defaultValue={alumnus?.phone ?? ""} placeholder="+880 1XXX-XXXXXX" />
            </FormField>
            {/* The phone is their only contact detail and always public, so there is no switch; a choice made earlier is kept. */}
            {alumnus?.showContactPublicly && <input type="hidden" name="showContactPublicly" value="on" />}
            </ContactsGate>
          </div>
        </Card>
      </EditorGrid>
      <SaveBar
        status={alumnus ? (term ? "live" : "warning") : "draft"}
        statusLabel={alumnus ? (term ? "On the Alumni page" : "Not shown") : "New"}
        cancelHref="/admin/dashboard/alumni"
        submitLabel={alumnus ? "Save changes" : "Add alumnus"}
        error={state?.error}
      />
    </form>
  );
}
