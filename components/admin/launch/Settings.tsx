"use client";

import { useEffect, useRef, useState } from "react";
import { Wand2 } from "lucide-react";
import { AdminButton, Card, buttonClass } from "@/components/admin/ui/Backstage";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Toggle } from "@/components/admin/Toggle";
import { fromDhakaInput, toDhakaInput, type LaunchState } from "@/lib/launch/state";
import type { LaunchSettings } from "@/lib/launch/control";
import { dhakaLong, inPlainWords } from "./words";

const formOf = (s: LaunchState) => ({
  target: toDhakaInput(s.target_at),
  seconds: String(s.countdown_seconds),
  headline: s.headline,
  subline: s.subline,
  eventLine: s.event_line,
  auto: s.auto_launch,
  sound: s.stage_sound,
});
type Form = ReturnType<typeof formOf>;

export function Settings({ state, locked, now, onSave, number }: { state: LaunchState; locked: boolean; now: number; onSave: (s: LaunchSettings) => Promise<string | null>; number: string }) {
  const [form, setForm] = useState<Form>(() => formOf(state));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  // Someone else's change shows here too, unless this form is being edited.
  const latest = useRef(dirty);
  latest.current = dirty;
  useEffect(() => {
    if (!latest.current) setForm(formOf(state));
  }, [state]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
    setSaid(null);
  };
  const target = fromDhakaInput(form.target);
  const seconds = Number(form.seconds);
  const badSeconds = !Number.isInteger(seconds) || seconds < 5 || seconds > 30;

  const save = async () => {
    if (!target || badSeconds) return;
    setBusy(true);
    const error = await onSave({ targetAt: target, countdownSeconds: seconds, headline: form.headline, subline: form.subline, eventLine: form.eventLine, autoLaunch: form.auto, stageSound: form.sound }).catch(
      () => "Couldn't save. Check your connection and try again.",
    );
    setBusy(false);
    if (!error) setDirty(false);
    setSaid(error ? { ok: false, text: error } : { ok: true, text: "Saved. Every open screen has it." });
  };

  return (
    <Card number={number} label="Settings" title="The countdown">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <fieldset disabled={locked || busy} className="grid gap-5 sm:grid-cols-2">
          <legend className="sr-only">Countdown settings</legend>
          <div className="sm:col-span-2">
            <FormField label="Launch date and time (Dhaka)" htmlFor="launch-target" error={target ? undefined : "Choose a date and time."}>
              <Input id="launch-target" type="datetime-local" value={form.target} onChange={(e) => set("target", e.target.value)} className="sm:max-w-[280px] [color-scheme:dark] [[data-theme=light]_&]:[color-scheme:light]" />
            </FormField>
            {target && <p className="mt-2 text-[14px] font-medium text-hi">{inPlainWords(target, now)}</p>}
          </div>
          <FormField label="Headline" htmlFor="launch-headline" count={form.headline.length} max={24}>
            <Input id="launch-headline" value={form.headline} maxLength={24} required onChange={(e) => set("headline", e.target.value)} />
          </FormField>
          <FormField label="Second line" htmlFor="launch-subline" count={form.subline.length} max={24}>
            <Input id="launch-subline" value={form.subline} maxLength={24} required onChange={(e) => set("subline", e.target.value)} />
          </FormField>
          <div className="sm:col-span-2">
            <FormField label="Event line" htmlFor="launch-event" count={form.eventLine.length} max={90} hint="Shown under the clock. Change it when you change the date.">
              <div className="flex gap-2">
                <Input id="launch-event" value={form.eventLine} maxLength={90} required onChange={(e) => set("eventLine", e.target.value)} />
                <AdminButton variant="secondary" icon={Wand2} disabled={!target} onClick={() => target && set("eventLine", `${dhakaLong(target)} · North South University`)} className="shrink-0">
                  Use the date
                </AdminButton>
              </div>
            </FormField>
          </div>
          <FormField label="Final countdown (seconds)" htmlFor="launch-seconds" error={badSeconds ? "5 to 30 seconds." : undefined} hint="10 works best with the floodlights.">
            <Input id="launch-seconds" type="number" min={5} max={30} value={form.seconds} onChange={(e) => set("seconds", e.target.value)} className="max-w-[120px]" />
          </FormField>
          <div className="space-y-4">
            <Switch label="Launch by itself at zero" hint={form.auto ? "On: the site goes live at the target time even if nobody presses GO LIVE." : "Off: at zero the screens wait on Stand by until you press GO LIVE."} checked={form.auto} onChange={(v) => set("auto", v)} disabled={locked || busy} />
            <Switch label="Stage screen offers sound" hint="The projector page asks for one click to turn sound on." checked={form.sound} onChange={(v) => set("sound", v)} disabled={locked || busy} />
          </div>
        </fieldset>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={locked || busy || !dirty || !target || badSeconds} className={buttonClass("primary")}>
            {busy ? "Saving…" : "Save settings"}
          </button>
          {dirty && !busy && (
            <button
              type="button"
              className={buttonClass("ghost")}
              onClick={() => {
                setForm(formOf(state));
                setDirty(false);
                setSaid(null);
              }}
            >
              Undo changes
            </button>
          )}
          <p role="status" className={said && !said.ok ? "text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]" : "text-[13px] text-ink/65"}>
            {locked ? "Locked while the launch is running." : said?.text}
          </p>
        </div>
      </form>
    </Card>
  );
}

function Switch({ label, hint, checked, onChange, disabled }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void; disabled: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <Toggle checked={checked} onChange={onChange} label={label} disabled={disabled} />
      <div className="min-w-0">
        <p aria-hidden className="text-[13px] font-semibold text-ink/85">
          {label}
        </p>
        <p className="mt-0.5 text-[12px] leading-snug text-ink/60">{hint}</p>
      </div>
    </div>
  );
}
