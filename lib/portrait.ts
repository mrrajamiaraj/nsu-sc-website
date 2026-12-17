import type { CSSProperties } from "react";
import type { HeadFrame } from "@/lib/data/cutouts";

/** A hand-set crop from the admin (any field left empty takes its default). */
export interface PortraitFocus {
  x: number; // 0–100
  y: number; // 0–100
  zoom: number;
}

export const FOCUS_DEFAULT: PortraitFocus = { x: 50, y: 20, zoom: 1 };

// The album's one crop rule, for a 3:4 card: the top of the head 12% down, the neck (just
// under the chin) at 47%, the head centred across, and the shoulders running down behind the
// name plate. The image never ends above `floor`, so no cut edge shows above the plate.
const HEAD_TOP = 0.12;
const NECK = 0.47;

/** How wide a card is drawn: a CSS length on phones, pixels from 768px up. */
export interface CardWidth {
  phone: string;
  wide: number;
}

/**
 * next/image `sizes` for a portrait that is `crop` times as wide as its card, so each photo
 * loads at the size it is really drawn (a tight crop needs a wider file than a loose one).
 */
export function cropSizes(card: CardWidth, crop: number): string {
  return `(min-width: 768px) ${Math.ceil(card.wide * crop)}px, calc(${card.phone} * ${(Math.ceil(crop * 100) / 100).toFixed(2)})`;
}

export function portraitStyle(head: HeadFrame | null, focus: PortraitFocus | null, boxRatio = 0.75, floor = 0.8): { box: CSSProperties; img: CSSProperties } | null {
  if (focus) {
    // Hand-set: cover the card, aim at the focal point, zoom around it.
    return {
      box: { inset: 0 },
      img: { objectFit: "cover", objectPosition: `${focus.x}% ${focus.y}%`, transform: `scale(${focus.zoom})`, transformOrigin: `${focus.x}% ${focus.y}%` },
    };
  }
  if (!head) return null;
  const span = Math.max(0.08, head.chin - head.top);
  // Image height in card heights: the head span fills NECK − HEAD_TOP of the card, unless
  // that would leave the image's bottom edge showing above the floor.
  const height = Math.max((NECK - HEAD_TOP) / span, (floor - HEAD_TOP) / Math.max(0.05, 1 - head.top));
  const width = (height * head.ratio) / boxRatio; // in card widths
  return {
    box: {
      height: `${height * 100}%`,
      width: `${width * 100}%`,
      top: `${(HEAD_TOP - head.top * height) * 100}%`,
      left: `${(0.5 - head.cx * width) * 100}%`,
    },
    img: { objectFit: "contain" },
  };
}
