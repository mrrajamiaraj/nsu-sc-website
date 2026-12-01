"use client";

import { buttonClass } from "@/components/admin/ui/Backstage";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type SyntheticEvent,
} from "react";

export type CropState = { zoom: number; offsetX: number; offsetY: number };

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const MAX_OUTPUT_WIDTH = 2000;

export function ImageCropModal({
  file,
  aspectRatio,
  initialCrop,
  onCancel,
  onApply,
}: {
  file: File;
  aspectRatio: number;
  initialCrop?: CropState;
  onCancel: () => void;
  onApply: (croppedFile: File, crop: CropState) => void;
}) {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [frameSize, setFrameSize] = useState<{ w: number; h: number } | null>(null);
  const [crop, setCrop] = useState<CropState>(initialCrop ?? { zoom: 1, offsetX: 0, offsetY: 0 });

  // Create and revoke the object URL within the same effect run — pairing them across a
  // useState initializer + separate cleanup effect breaks under Strict Mode's dev-only
  // double-invoke (mount -> cleanup -> mount), which revokes the URL right after creating it.
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImgUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => setFrameSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const baseScale = natural && frameSize ? Math.max(frameSize.w / natural.w, frameSize.h / natural.h) : 1;
  const totalScale = baseScale * crop.zoom;

  const clamp = useCallback(
    (offsetX: number, offsetY: number, zoom: number) => {
      if (!natural || !frameSize) return { offsetX, offsetY };
      const scale = baseScale * zoom;
      const dispW = natural.w * scale;
      const dispH = natural.h * scale;
      // Free positioning: the image may be dragged past the frame edges (e.g. pulled down to
      // leave headroom), leaving empty space that's padded on export — just never so far that
      // less than a quarter of it stays inside the frame.
      const clampAxis = (offset: number, disp: number, frame: number) => {
        const minVisible = Math.min(disp, frame) * 0.25;
        return Math.min(frame - minVisible, Math.max(minVisible - disp, offset));
      };
      return {
        offsetX: clampAxis(offsetX, dispW, frameSize.w),
        offsetY: clampAxis(offsetY, dispH, frameSize.h),
      };
    },
    [natural, frameSize, baseScale],
  );

  // Center the image the first time we know both its natural size and the frame size.
  useEffect(() => {
    if (natural && frameSize && !initialCrop) {
      const dispW = natural.w * baseScale;
      const dispH = natural.h * baseScale;
      setCrop({ zoom: 1, offsetX: (frameSize.w - dispW) / 2, offsetY: (frameSize.h - dispH) / 2 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only re-center when the image/frame first resolve
  }, [natural, frameSize]);

  function handleImageLoad(event: SyntheticEvent<HTMLImageElement>) {
    const img = event.currentTarget;
    setNatural({ w: img.naturalWidth, h: img.naturalHeight });
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { startX: event.clientX, startY: event.clientY, origX: crop.offsetX, origY: crop.offsetY };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    const next = clamp(dragRef.current.origX + dx, dragRef.current.origY + dy, crop.zoom);
    setCrop((c) => ({ ...c, ...next }));
  }

  function handlePointerUp() {
    dragRef.current = null;
  }

  function handleZoomChange(zoom: number) {
    setCrop((c) => ({ zoom, ...clamp(c.offsetX, c.offsetY, zoom) }));
  }

  async function handleApply() {
    if (!natural || !frameSize || !imgRef.current) return;

    const sx = -crop.offsetX / totalScale;
    const sy = -crop.offsetY / totalScale;
    const sWidth = frameSize.w / totalScale;
    const sHeight = frameSize.h / totalScale;

    const outputWidth = Math.round(Math.min(sWidth, MAX_OUTPUT_WIDTH));
    const outputHeight = Math.round(outputWidth / aspectRatio);

    // Only JPEG sources stay JPEG — PNG/WebP may carry transparency (cutout photos), so
    // they're exported as PNG to keep it. The server re-encodes to WebP, which keeps alpha.
    const mime = file.type === "image/jpeg" ? "image/jpeg" : "image/png";

    const canvas = document.createElement("canvas");
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Zooming out below "cover" scale can leave the frame partly uncovered by the image.
    // JPEG has no alpha channel, so pad that with the dark photo-backdrop base color
    // (reads as part of the card rather than a white box); PNG keeps it transparent.
    if (mime === "image/jpeg") {
      ctx.fillStyle = "#0a2220";
      ctx.fillRect(0, 0, outputWidth, outputHeight);
    }
    ctx.drawImage(imgRef.current, sx, sy, sWidth, sHeight, 0, 0, outputWidth, outputHeight);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, 0.95));
    if (!blob) return;

    const croppedFile = new File([blob], `cropped.${mime === "image/png" ? "png" : "jpg"}`, { type: mime });
    onApply(croppedFile, crop);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-[14px] border border-hi/10 bg-surface p-5 shadow-[0_24px_60px_-20px_rgb(var(--c-shadow)/0.7)]">
        <h3 className="text-sm font-medium text-ink/85">Adjust image</h3>

        <div
          ref={frameRef}
          className="relative mx-auto mt-4 touch-none overflow-hidden rounded-xl border border-hi/10 bg-black"
          // Width (not max-height) is what's capped, so portrait frames keep their aspect
          // ratio while leaving the Apply button on screen.
          style={{ aspectRatio: `${aspectRatio}`, width: `min(100%, calc(60vh * ${aspectRatio}))` }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {imgUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- object URL crop source, drawn to canvas, not a next/image candidate
            <img
              ref={imgRef}
              src={imgUrl}
              alt=""
              draggable={false}
              onLoad={handleImageLoad}
              className="absolute left-0 top-0 max-w-none cursor-grab select-none active:cursor-grabbing"
              style={
                natural
                  ? {
                      width: natural.w * totalScale,
                      height: natural.h * totalScale,
                      transform: `translate(${crop.offsetX}px, ${crop.offsetY}px)`,
                    }
                  : undefined
              }
            />
          )}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span className="text-xs text-ink/50">Zoom</span>
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.01}
            value={crop.zoom}
            onChange={(e) => handleZoomChange(Number(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className={buttonClass("secondary")}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className={buttonClass("primary")}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
