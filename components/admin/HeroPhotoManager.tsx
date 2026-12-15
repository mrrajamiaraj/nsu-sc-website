"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { RotateCcw } from "lucide-react";
import { FormField } from "@/components/admin/FormField";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Select } from "@/components/admin/Select";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { buttonClass } from "@/components/admin/ui/Backstage";
import { heroFraming, type HeroFocus, type HeroPhoto } from "@/lib/home";
import { cn } from "@/lib/utils";

type SaveAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

// The full-screen photo at the top of the homepage, shown here as a computer and a phone crop it.
export function HeroPhotoManager({ photo, onSave, onRemove }: { photo: HeroPhoto; onSave: SaveAction; onRemove: () => Promise<void> }) {
  const [state, formAction] = useFormState(onSave, {});
  const [picked, setPicked] = useState<string | null>(null);
  const [focus, setFocus] = useState<HeroFocus>(photo.focus);
  const shown: HeroPhoto = { src: picked ?? photo.src, focus, custom: photo.custom || picked !== null };
  const framing = heroFraming(shown);

  return (
    <div className="space-y-5">
      <div className="flex items-end gap-4">
        {[
          { label: "Computer", box: "aspect-video min-w-0 flex-1" },
          { label: "Phone", box: "aspect-[9/17] w-[21%] shrink-0" },
        ].map((view) => (
          <figure key={view.label} className={view.label === "Computer" ? "min-w-0 flex-1" : "contents"}>
            <div data-theme="dark" className={cn("relative overflow-hidden rounded-[12px] bg-page", view.box)}>
              {/* eslint-disable-next-line @next/next/no-img-element -- may be a local preview of a photo not uploaded yet */}
              <img src={shown.src} alt={`Hero photo on a ${view.label.toLowerCase()}`} className={cn("absolute inset-0 h-full w-full", framing.className)} style={framing.style} />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-page via-page/55 to-page/20" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-page/85 via-page/30 to-transparent" />
              <span aria-hidden className="absolute bottom-2 left-2.5 text-[11px] font-semibold text-hi">{view.label}</span>
            </div>
          </figure>
        ))}
      </div>

      <form action={formAction} className="space-y-5">
        <ImageUploader name="photo" label={photo.custom ? "Replace the photo" : "Choose a photo"} existingUrl={photo.custom ? photo.src : null} aspectRatio={16 / 9} onPreview={setPicked} />
        <FormField label="Keep in view" htmlFor="heroFocus" hint="Phones show only a tall slice of the photo. Pick the side the players are on. The club's name sits on the left.">
          <Select id="heroFocus" name="focus" value={focus} onChange={(e) => setFocus(e.target.value as HeroFocus)}>
            <option value="left">Left side</option>
            <option value="center">Centre</option>
            <option value="right">Right side</option>
          </Select>
        </FormField>
        <SubmitButton pendingLabel="Saving…">Save photo</SubmitButton>
      </form>
      {state?.error && (
        <p role="alert" className="text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">
          {state.error}
        </p>
      )}
      {photo.custom && (
        <form action={onRemove}>
          <button type="submit" className={cn(buttonClass("secondary", "sm"))}>
            <RotateCcw className="h-4 w-4" />
            Use the original photo
          </button>
        </form>
      )}
    </div>
  );
}