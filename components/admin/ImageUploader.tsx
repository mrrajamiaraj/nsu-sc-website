"use client";

import frame from "@/components/admin/ui/backstage.module.css";

import { useRef, useState, type ChangeEvent } from "react";
import { Crop, ImagePlus } from "lucide-react";
import { validateImageFile } from "@/lib/validation/shared";
import { ImageCropModal, type CropState } from "@/components/admin/ImageCropModal";

export function ImageUploader({
  name,
  label,
  existingUrl,
  aspectRatio = 1,
  onPreview,
}: {
  name: string;
  label: string;
  existingUrl?: string | null;
  /** Called with the new preview URL after a crop, so a live card can show it. */
  onPreview?: (url: string) => void;
  /** width / height of the crop frame, e.g. 16 / 10 for a banner or 1 for a square photo */
  aspectRatio?: number;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(existingUrl ?? null);
  const [error, setError] = useState<string | null>(null);
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [lastCrop, setLastCrop] = useState<CropState | undefined>(undefined);
  const [cropping, setCropping] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(false);

  // Lets the admin re-crop an already-uploaded image without re-picking it. Remote (R2)
  // images go through our own route so the request is same-origin — the bucket sends no
  // CORS headers, so a direct fetch would be blocked.
  async function recropExisting() {
    if (!existingUrl) return;
    setLoadingExisting(true);
    setError(null);
    try {
      const src = existingUrl.startsWith("http")
        ? `/admin/dashboard/image-source?url=${encodeURIComponent(existingUrl)}`
        : existingUrl;
      const res = await fetch(src);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      // An expired session redirects to the login page, which still comes back 200.
      if (!blob.type.startsWith("image/")) throw new Error();
      setLastCrop(undefined);
      setRawFile(new File([blob], "existing", { type: blob.type }));
      setCropping(true);
    } catch {
      setError("Couldn't load the current image for cropping.");
    } finally {
      setLoadingExisting(false);
    }
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      event.target.value = "";
      return;
    }

    setError(null);
    setLastCrop(undefined);
    setRawFile(file);
    setCropping(true);
  }

  function applyCroppedFile(croppedFile: File, crop: CropState) {
    if (inputRef.current) {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(croppedFile);
      inputRef.current.files = dataTransfer.files;
    }
    const url = URL.createObjectURL(croppedFile);
    setPreview(url);
    onPreview?.(url);
    setLastCrop(crop);
    setCropping(false);
  }

  function cancelCrop() {
    setCropping(false);
    if (!lastCrop) {
      // No crop has ever been applied for this pick — drop the raw selection entirely.
      if (inputRef.current) inputRef.current.value = "";
      setRawFile(null);
    }
  }

  return (
    <div>
      <label className="text-[13px] font-semibold text-ink/85">{label}</label>
      <div className="mt-2 flex items-center gap-4">
        <div className={`relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[12px] ${frame.photoFrame}`}>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- blob/remote preview, not a next/image candidate
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-6 w-6 text-accent/70" />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <input
            ref={inputRef}
            type="file"
            name={name}
            accept="image/jpeg,image/png,image/webp"
            onChange={handleChange}
            className="w-full min-w-0 max-w-full text-[13px] text-ink/60 file:mr-3 file:h-10 file:cursor-pointer file:rounded-[10px] file:border file:border-hi/20 file:bg-transparent file:px-3.5 file:text-[13px] file:font-semibold file:text-hi hover:file:border-accent hover:file:text-accent"
          />
          {rawFile ? (
            <button
              type="button"
              onClick={() => setCropping(true)}
              className="inline-flex min-h-[32px] items-center gap-1.5 text-[13px] font-semibold text-accent hover:underline"
            >
              <Crop className="h-3.5 w-3.5" />
              Adjust crop
            </button>
          ) : (
            existingUrl && (
              <button
                type="button"
                onClick={recropExisting}
                disabled={loadingExisting}
                className="inline-flex min-h-[32px] items-center gap-1.5 text-[13px] font-semibold text-accent hover:underline disabled:opacity-50"
              >
                <Crop className="h-3.5 w-3.5" />
                {loadingExisting ? "Loading…" : "Re-crop current image"}
              </button>
            )
          )}
        </div>
      </div>
      {error && <p role="alert" className="mt-1.5 text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">{error}</p>}
      <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink/50">JPG, PNG or WebP · max 10 MB</p>

      {cropping && rawFile && (
        <ImageCropModal
          file={rawFile}
          aspectRatio={aspectRatio}
          initialCrop={lastCrop}
          onCancel={cancelCrop}
          onApply={applyCroppedFile}
        />
      )}
    </div>
  );
}
