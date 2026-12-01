"use client";

import Image from "next/image";
import { useFormState } from "react-dom";
import { ImagePlus, Images, Trash2 } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { EmptyState, StatusChip } from "@/components/admin/ui/Backstage";
import { FIELD } from "@/components/admin/ui/field";
import { cn } from "@/lib/utils";

type FormAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

const ERROR = "text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]";

// Photos for the season page gallery: upload several at once, caption them, remove them.
export function EventGalleryManager({
  photos,
  captions,
  bannerImage,
  onAdd,
  onRemove,
  onSaveCaptions,
}: {
  photos: string[];
  captions: Record<string, string>;
  bannerImage: string | null;
  onAdd: FormAction;
  onRemove: (url: string) => Promise<void>;
  onSaveCaptions: FormAction;
}) {
  const [addState, addAction] = useFormState(onAdd, {});
  const [captionState, captionAction] = useFormState(onSaveCaptions, {});

  return (
    <div className="space-y-6">
      {photos.length > 0 ? (
        <form action={captionAction} className="space-y-5">
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {photos.map((url, index) => (
              <li key={url} className="rounded-[14px] border border-hi/[0.08] bg-surface-2 p-3">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] bg-deep">
                  <Image src={url} alt="" fill sizes="(min-width: 1280px) 18rem, (min-width: 640px) 40vw, 90vw" className="object-cover" />
                  <span className="absolute left-2 top-2 rounded-[6px] bg-page/80 px-1.5 py-0.5 font-mono text-[11px] text-ink/80">{String(index + 1).padStart(2, "0")}</span>
                  {url === bannerImage && <StatusChip status="published" className="absolute right-2 top-2 bg-page/80">Banner</StatusChip>}
                </div>
                <label htmlFor={`caption-${index}`} className="sr-only">
                  Caption for photo {index + 1}
                </label>
                <input
                  id={`caption-${index}`}
                  name={`caption-${index}`}
                  defaultValue={captions[url] ?? ""}
                  maxLength={160}
                  placeholder="Caption: who, what, when"
                  className={cn(FIELD, "mt-3 h-10 text-[14px]")}
                />
                <button
                  type="submit"
                  formAction={onRemove.bind(null, url)}
                  className="mt-2 inline-flex min-h-[32px] items-center gap-1.5 text-[12.5px] font-medium text-[#F87171] hover:underline [[data-theme=light]_&]:text-[#B91C1C]"
                >
                  <Trash2 aria-hidden className="h-3.5 w-3.5" />
                  Remove photo
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <SubmitButton pendingLabel="Saving...">Save captions</SubmitButton>
            {captionState?.error && <p role="alert" className={ERROR}>{captionState.error}</p>}
          </div>
        </form>
      ) : (
        <EmptyState icon={Images} sentence="No photos from this event yet. Upload a few below." />
      )}

      <form action={addAction} className="rounded-[14px] border border-dashed border-hi/20 p-5">
        <div className="flex items-start gap-3">
          <ImagePlus aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div>
            <label htmlFor="photos" className="text-[13px] font-semibold text-ink/85">
              Add photos
            </label>
            <p className="mt-0.5 text-[12px] text-ink/55">JPG, PNG or WebP. A few at a time, up to 12MB per batch.</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            id="photos"
            type="file"
            name="photos"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="min-w-0 flex-1 text-[13px] text-ink/65 file:mr-4 file:h-9 file:rounded-[10px] file:border file:border-hi/20 file:bg-transparent file:px-3 file:text-[13px] file:font-semibold file:text-hi hover:file:border-hi/40"
          />
          <SubmitButton pendingLabel="Uploading...">Upload</SubmitButton>
        </div>
        {addState?.error && <p role="alert" className={cn(ERROR, "mt-3")}>{addState.error}</p>}
      </form>
    </div>
  );
}
