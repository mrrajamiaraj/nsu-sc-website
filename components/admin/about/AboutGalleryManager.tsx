"use client";

import Image from "next/image";
import { useFormState } from "react-dom";
import { Trash2 } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";

type AddAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

export function AboutGalleryManager({
  images,
  onAdd,
  onRemove,
}: {
  images: string[];
  onAdd: AddAction;
  onRemove: (url: string) => Promise<void>;
}) {
  const [state, formAction] = useFormState(onAdd, {});

  return (
    <div>
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((url) => (
            <div key={url} className="group relative aspect-square overflow-hidden rounded-[10px] border border-hi/10 bg-surface-2">
              <Image src={url} alt="" fill sizes="(min-width: 1024px) 15vw, 33vw" className="object-cover" />
              <form action={onRemove.bind(null, url)} className="absolute right-1 top-1">
                <button
                  type="submit"
                  className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-black/65 text-[#F87171] transition-opacity hover:bg-black/80 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F87171] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
                  aria-label="Remove image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          ))}
        </div>
      )}

      <form action={formAction} className="mt-4 flex flex-wrap items-center gap-3">
        <input
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp"
          className="max-w-full text-[13px] text-ink/60 file:mr-3 file:h-10 file:cursor-pointer file:rounded-[10px] file:border file:border-hi/20 file:bg-transparent file:px-3.5 file:text-[13px] file:font-semibold file:text-hi hover:file:border-accent hover:file:text-accent"
        />
        <SubmitButton pendingLabel="Uploading…" doneLabel="Added">Add photo</SubmitButton>
      </form>
      {state?.error && <p role="alert" className="mt-2 text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">{state.error}</p>}
    </div>
  );
}
