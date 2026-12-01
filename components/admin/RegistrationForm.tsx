"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { AlertTriangle, ArrowUpRight } from "lucide-react";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Toggle } from "@/components/admin/Toggle";
import { Card } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import { JOIN_LABEL, clubRegistration } from "@/lib/registration";
import { todayInDhaka } from "@/lib/events";
import type { RegistrationSettings } from "@/lib/types";

type FormAction = (
  prevState: { error?: string; success?: boolean } | undefined,
  formData: FormData,
) => Promise<{ error?: string; success?: boolean }>;

const WARN = "flex gap-2 text-[12.5px] leading-snug text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]";

// The join panel as the Events, About, Contact and Trophy room pages word it, worked out with the
// same function, plus the reasons the site might not show what the switch says.
function JoinPanel({ draft }: { draft: RegistrationSettings }) {
  const club = clubRegistration(draft);
  const notes: string[] = [];
  if (draft.isOpen && !draft.googleFormUrl) notes.push("Switched on but there's no form link, so the site shows sign-ups as closed.");
  // A Google link that isn't one form ("forms.google.com/club-name") opens Google's own
  // create-a-form page. A shared form link is forms.gle/... or docs.google.com/forms/d/...
  const url = draft.googleFormUrl ?? "";
  if (/google\.com/i.test(url) && !/docs\.google\.com\/forms\/d\//i.test(url)) notes.push("This Google link doesn't open a form. Use the form's Send link: forms.gle/... or docs.google.com/forms/d/...");
  if (draft.nextIntakeDate && draft.nextIntakeDate < todayInDhaka()) notes.push("The next intake date has passed, so the site doesn't show it.");
  return (
    <div>
      <div className="rounded-[10px] bg-deep p-5">
        <p className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
          <span aria-hidden className={club.open ? "h-2 w-2 rounded-full bg-[#3fcfca]" : "h-2 w-2 rounded-full bg-ink/40"} />
          {club.status}
        </p>
        <p className="mt-3 text-[14px] leading-relaxed text-ink/80">{club.body}</p>
        <span
          className={
            club.open
              ? "mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-gradient px-4 text-[14px] font-semibold text-night-950"
              : "mt-4 inline-flex h-10 items-center rounded-full border border-hi/15 px-4 text-[14px] font-semibold text-ink/50"
          }
        >
          {JOIN_LABEL}
          {club.open && <ArrowUpRight aria-hidden className="h-4 w-4" />}
        </span>
      </div>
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

export function RegistrationForm({ settings, action }: { settings: RegistrationSettings; action: FormAction }) {
  const [state, formAction] = useFormState(action, {});
  const [isOpen, setIsOpen] = useState(settings.isOpen);
  const [googleFormUrl, setUrl] = useState(settings.googleFormUrl ?? "");
  const [nextIntakeDate, setIntake] = useState(settings.nextIntakeDate ?? "");
  const draft = { isOpen, googleFormUrl: googleFormUrl.trim() || null, nextIntakeDate: nextIntakeDate || null };
  const open = clubRegistration(draft).open;

  return (
    <form action={formAction}>
      <EditorGrid live={<JoinPanel draft={draft} />}>
        <Card number="01" label="Sign-ups" frame>
          <div className="flex items-center justify-between gap-4 rounded-[10px] border border-hi/10 px-4 py-3">
            <div>
              <p className="text-[13px] font-semibold text-ink/85">Sign-ups are {isOpen ? "open" : "closed"}</p>
              <p className="mt-0.5 text-[12px] text-ink/55">Turns the Join button on across the site. It needs a form link below.</p>
            </div>
            <Toggle checked={isOpen} onChange={setIsOpen} label="Sign-ups open" />
            <input type="hidden" name="isOpen" value={String(isOpen)} />
          </div>
          {state?.success && (
            <p role="status" className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
              Saved
            </p>
          )}
        </Card>

        <Card number="02" label="Form and next intake" frame>
          <div className="space-y-5">
            <FormField label="Google Form link" htmlFor="googleFormUrl" hint="Where the Join button goes while sign-ups are open.">
              <Input id="googleFormUrl" name="googleFormUrl" type="url" placeholder="https://forms.gle/..." defaultValue={settings.googleFormUrl ?? ""} onChange={(e) => setUrl(e.target.value)} />
            </FormField>
            <FormField label="Next intake" htmlFor="nextIntakeDate" hint="Shown while sign-ups are closed. Leave empty if there's no date yet.">
              <Input id="nextIntakeDate" name="nextIntakeDate" type="date" defaultValue={settings.nextIntakeDate ?? ""} onChange={(e) => setIntake(e.target.value)} />
            </FormField>
          </div>
        </Card>
      </EditorGrid>
      <SaveBar
        status={open ? "live" : "archived"}
        statusLabel={open ? "Open on the site" : "Closed on the site"}
        cancelHref="/admin/dashboard"
        submitLabel="Save changes"
        error={state?.error}
      />
    </form>
  );
}
