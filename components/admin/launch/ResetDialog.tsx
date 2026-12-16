"use client";

import { useEffect, useState } from "react";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Modal } from "@/components/admin/Modal";
import { buttonClass } from "@/components/admin/ui/Backstage";
import { fromDhakaInput, toDhakaInput, type LaunchState } from "@/lib/launch/state";
import { cn } from "@/lib/utils";
import { inPlainWords } from "./words";

/** Puts the countdown in front of the site: with the target already set, or a new one. */
export function ResetDialog({
  open,
  state,
  now,
  onClose,
  onReset,
}: {
  open: boolean;
  state: LaunchState;
  now: number;
  onClose: () => void;
  /** Null when it worked, "" when it asked for a code first (then `again` runs), else the reason. */
  onReset: (target: string | null, again: () => void) => Promise<string | null>;
}) {
  const [fresh, setFresh] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!open) return;
    setFresh(false);
    setError(null);
    setValue(toDhakaInput(state.target_at));
    // Only when it opens: a change arriving meanwhile mustn't wipe what's typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const target = fresh ? fromDhakaInput(value) : state.target_at;
  const past = target !== null && Date.parse(target) <= now;
  const submit = async () => {
    if (!target) return;
    setBusy(true);
    setError(null);
    const problem = await onReset(fresh ? target : null, () => void submit());
    setBusy(false);
    if (problem === null) onClose();
    else if (problem) setError(problem);
  };
  const options = [
    { on: !fresh, choose: () => setFresh(false), title: "Use the same time", text: inPlainWords(state.target_at, now) },
    { on: fresh, choose: () => setFresh(true), title: "Set a new time", text: "Counts down to a date you choose." },
  ];

  return (
    <Modal open={open} onClose={onClose} title="Put the countdown up">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="space-y-4"
      >
        <fieldset className="space-y-2.5">
          <legend className="sr-only">Count down to</legend>
          {options.map((o) => (
            <label key={o.title} className={cn("flex cursor-pointer items-start gap-3 rounded-[10px] border p-3.5", o.on ? "border-accent bg-accent/[0.07]" : "border-hi/10 hover:border-hi/25")}>
              <input type="radio" name="launch-reset" checked={o.on} onChange={o.choose} className="mt-1 h-4 w-4 accent-[#3fcfca]" />
              <span>
                <span className="block text-[14px] font-semibold text-hi">{o.title}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-ink/65">{o.text}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {fresh && (
          <FormField label="Date and time (Dhaka)" htmlFor="launch-reset-at" error={target ? undefined : "Choose a date and time."} hint={target ? inPlainWords(target, now) : undefined}>
            <Input id="launch-reset-at" type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} className="[color-scheme:dark] [[data-theme=light]_&]:[color-scheme:light]" />
          </FormField>
        )}
        <p className="text-[14px] leading-relaxed text-ink/75">
          {past ? "That time has passed, so every page goes straight to Stand by and waits for GO LIVE." : "Every public page shows the countdown within a few seconds, until you go live. The admin area stays open."}
        </p>
        {error && (
          <p role="alert" className="text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={buttonClass("secondary")}>
            Cancel
          </button>
          <button type="submit" disabled={busy || !target} className={buttonClass("primary")}>
            {busy ? "Starting…" : "Show the countdown"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
