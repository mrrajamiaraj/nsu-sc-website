"use client";

import Image from "next/image";
import { useFormState } from "react-dom";
import { Trash2 } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { buttonClass } from "@/components/admin/ui/Backstage";
import { cn } from "@/lib/utils";

type UploadAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

// The crest in the navbar, footer and Gazette masthead. Without one, the site shows its text badge.
export function SiteLogoManager({ logoUrl, onUpload, onRemove }: { logoUrl: string; onUpload: UploadAction; onRemove: () => Promise<void> }) {
  const [state, formAction] = useFormState(onUpload, {});

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-hi/10 bg-surface-2">
          {logoUrl ? (
            <Image src={logoUrl} alt="Club crest" fill sizes="64px" className="object-contain p-1.5" />
          ) : (
            <span className="font-display text-[15px] font-extrabold uppercase text-ink/60">NSU</span>
          )}
        </span>
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-hi">{logoUrl ? "Club crest" : "Text badge"}</p>
          <p className="text-[13px] text-ink/60">In the navbar, the footer and the Gazette masthead.</p>
        </div>
        {logoUrl && (
          <form action={onRemove} className="ml-auto">
            <button type="submit" className={cn(buttonClass("danger", "sm"))}>
              <Trash2 className="h-4 w-4" />
              Remove
            </button>
          </form>
        )}
      </div>

      <form action={formAction} className="flex flex-wrap items-center gap-3">
        <input
          type="file"
          name="logo"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Crest image"
          className="min-w-0 flex-1 text-[13px] text-ink/60 file:mr-4 file:min-h-[40px] file:rounded-[10px] file:border file:border-hi/20 file:bg-transparent file:px-4 file:text-[13px] file:font-semibold file:text-hi hover:file:border-hi/40"
        />
        <SubmitButton pendingLabel="Uploading…">{logoUrl ? "Replace" : "Upload"}</SubmitButton>
      </form>
      <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink/45">PNG or WebP with a transparent background works best</p>
      {state?.error && (
        <p role="alert" className="text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">
          {state.error}
        </p>
      )}
    </div>
  );
}
