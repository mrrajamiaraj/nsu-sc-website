"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { Film, Pencil, Plus } from "lucide-react";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Textarea } from "@/components/admin/Textarea";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { EmptyState, MetaLine, buttonClass, editFrame } from "@/components/admin/ui/Backstage";
import { cn } from "@/lib/utils";
import { ImageUploader } from "@/components/admin/ImageUploader";
import type { StoredFrame } from "@/lib/reel";

type Result = { error?: string; success?: boolean };

/**
 * "The club reel" on the About page: one frame per milestone, shown in year order. Until any
 * frame is saved, the page shows frames built from the club's records; "Start from the
 * current frames" copies those here to edit.
 */
export function ReelEditor({
  frames,
  onSave,
  onRemove,
  onImport,
}: {
  frames: StoredFrame[];
  onSave: (prev: Result | undefined, formData: FormData) => Promise<Result>;
  onRemove: (id: string) => Promise<void>;
  onImport: () => Promise<void>;
}) {
  const [state, formAction] = useFormState(onSave, {});
  const [editing, setEditing] = useState<StoredFrame | null>(null);
  const [formKey, setFormKey] = useState(0);
  useEffect(() => {
    if (!state.success) return;
    setEditing(null);
    setFormKey((k) => k + 1);
  }, [state]);

  return (
    <div className="space-y-5">
      {frames.length === 0 ? (
        <EmptyState
          icon={Film}
          sentence="The page shows frames built from the club's records. Copy them here to edit them, or add frames from scratch."
          action={
            <form action={onImport}>
              <SubmitButton pendingLabel="Copying…">Start from the current frames</SubmitButton>
            </form>
          }
        />
      ) : (
        <ul className="space-y-2">
          {frames.map((f) => (
            <li key={f.id} className={cn("flex items-center gap-3 rounded-[12px] border border-hi/[0.08] bg-surface p-2.5 pr-3 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)]", editFrame)}>
              <span className="relative block h-12 w-16 shrink-0 overflow-hidden rounded-[8px] bg-surface-2">
                {f.photo && <Image src={f.photo} alt="" fill sizes="96px" className="object-cover" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="font-display text-[18px] font-extrabold leading-none text-accent">{f.year}</span>
                  <span className="truncate text-[15px] font-semibold text-hi">{f.title}</span>
                </span>
                <MetaLine className="mt-1 truncate" items={[f.text.split(/\n/)[0], !f.photo && "No photo"]} />
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditing(f);
                  setFormKey((k) => k + 1);
                }}
                aria-label={`Edit ${f.year} ${f.title}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <ConfirmDeleteButton action={onRemove.bind(null, f.id)} itemLabel={`${f.year} · ${f.title}`} />
            </li>
          ))}
        </ul>
      )}

      <form key={formKey} action={formAction} className={cn("space-y-5 rounded-[14px] border p-5", editing ? "border-accent/50" : "border-hi/10")}>
        <p className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/70">
          {editing ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editing ? `Edit frame: ${editing.year}` : "Add a frame"}
        </p>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="grid gap-5 sm:grid-cols-[120px_1fr]">
          <FormField label="Year" htmlFor="reel-year">
            <Input id="reel-year" name="year" inputMode="numeric" maxLength={4} required defaultValue={editing?.year ?? ""} placeholder="1997" />
          </FormField>
          <FormField label="Title" htmlFor="reel-title">
            <Input id="reel-title" name="title" required defaultValue={editing?.title ?? ""} placeholder="Batch '96 hat-trick" />
          </FormField>
        </div>
        <FormField label="Text" htmlFor="reel-text" hint="The first lines show under the frame; the rest in the projection. A blank line starts a new paragraph.">
          <Textarea id="reel-text" name="text" rows={4} required defaultValue={editing?.text ?? ""} />
        </FormField>
        <FormField label="Related link (optional)" htmlFor="reel-href" hint="An event or achievement page, e.g. /achievements/…">
          <Input id="reel-href" name="href" defaultValue={editing?.href ?? ""} placeholder="/events/…" />
        </FormField>
        <ImageUploader name="photo" label={editing?.photo ? "Replace photo (optional)" : "Photo"} existingUrl={editing?.photo ?? null} aspectRatio={4 / 3} />
        {state.error && (
          <p role="alert" className="text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">
            {state.error}
          </p>
        )}
        <div className="flex items-center gap-3">
          <SubmitButton pendingLabel="Saving…">{editing ? "Save frame" : "Add frame"}</SubmitButton>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormKey((k) => k + 1);
              }}
              className={buttonClass("ghost")}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
