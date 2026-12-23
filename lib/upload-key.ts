/**
 * The storage key behind a public address, if the file is an upload from `folder` on our own
 * storage; null for anything else (a built-in picture, another site, another section's file).
 */
export function uploadKey(url: string | null | undefined, publicUrl: string, folder: string): string | null {
  const base = `${publicUrl.replace(/\/+$/, "")}/`;
  if (!url?.startsWith(`${base}${folder}/`)) return null;
  return url.includes("..") ? null : url.slice(base.length);
}
