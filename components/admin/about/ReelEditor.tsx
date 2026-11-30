"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { Pencil, Plus } from "lucide-react";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Textarea } from "@/components/admin/Textarea";
import { SubmitButton } from "@/components/admin/SubmitButton";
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
        <div className="rounded-2xl border border-hi/10 bg-hi/[0.02] p-5 text-sm text-ink/70">
          <p>The page shows frames built from the club&rsquo;s records. Copy them here to edit them, or add frames from scratch.</p>
          <form action={onImport} className="mt-3">
            <SubmitButton pendingLabel="Copying…">Start from the current frames</SubmitButton>
          </form>
        </div>
      ) : (
        <ul className="space-y-2">
          {frames.map((f) => (
            <li key={f.id} className="flex items-center gap-3 rounded-xl border border-hi/10 bg-hi/[0.03] p-3">
              <span className="relative block h-12 w-16 shrink-0 overflow-hidden rounded bg-hi/10">
                {f.photo && <Image src={f.photo} alt="" fill sizes="96px" className="object-cover" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-hi">
                  {f.year} · {f.title}
                </span>
                <span className="block truncate text-xs text-ink/50">{f.text}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditing(f);
                  setFormKey((k) => k + 1);
                }}
                aria-label={`Edit ${f.year} ${f.title}`}
                className="rounded-full border border-hi/15 bg-hi/5 p-2 text-ink/75 hover:bg-hi/10"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <ConfirmDeleteButton action={onRemove.bind(null, f.id)} itemLabel={`${f.year} · ${f.title}`} />
            </li>
          ))}
        </ul>
      )}

      <form key={formKey} action={formAction} className="space-y-4 rounded-2xl border border-hi/10 bg-hi/[0.03] p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-hi">
          {editing ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editing ? `Edit frame: ${editing.year}` : "Add a frame"}
        </p>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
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
        {state.error && <p className="text-sm text-red-400">{state.error}</p>}
        <div className="flex items-center gap-3">
          <SubmitButton pendingLabel="Saving…">{editing ? "Save frame" : "Add frame"}</SubmitButton>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormKey((k) => k + 1);
              }}
              className="text-sm text-ink/60 hover:text-hi"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
