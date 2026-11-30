// What a file really is, from its first bytes. The browser-reported type (file.type) is just
// a label the uploader controls; this reads the content (security/REPORT.md, S-05).

export type ImageKind = "jpeg" | "png" | "webp";
export type VideoKind = "mp4" | "webm";

const starts = (b: Uint8Array, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);

export function sniffImage(b: Uint8Array): ImageKind | null {
  if (starts(b, [0xff, 0xd8, 0xff])) return "jpeg";
  if (starts(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  // "RIFF" <size> "WEBP"
  if (starts(b, [0x52, 0x49, 0x46, 0x46]) && starts(b, [0x57, 0x45, 0x42, 0x50], 8)) return "webp";
  return null;
}

export function sniffVideo(b: Uint8Array): VideoKind | null {
  // ISO media: <size> "ftyp"
  if (starts(b, [0x66, 0x74, 0x79, 0x70], 4)) return "mp4";
  // EBML header (WebM / Matroska)
  if (starts(b, [0x1a, 0x45, 0xdf, 0xa3])) return "webm";
  return null;
}
