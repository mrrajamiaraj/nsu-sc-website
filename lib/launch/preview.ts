/**
 * The admin's "Preview site" pass: while the countdown is up, a signed cookie lets an admin see
 * the real site. "<expiry ms>.<HMAC-SHA256>", signed with PREVIEW_SECRET. Web Crypto only, so
 * the middleware (edge) and the server actions share it.
 */
export const PREVIEW_COOKIE = "nsusc_preview";
/** Readable "a preview is on" hint (no secret), so static pages can show the preview bar. */
export const PREVIEW_HINT_COOKIE = "nsusc_preview_on";
/** Set by a countdown page that saw the launch happen: the gate then re-reads the state. */
export const LAUNCHED_COOKIE = "nsusc_launched";
export const PREVIEW_MS = 24 * 3600_000;

async function sign(text: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode(`nsusc-preview:${text}`));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function makePreview(secret: string, now: number): Promise<string> {
  const exp = String(now + PREVIEW_MS);
  return `${exp}.${await sign(exp, secret)}`;
}

export async function checkPreview(value: string | undefined, secret: string | undefined, now: number): Promise<boolean> {
  if (!value || !secret || secret.length < 16) return false;
  const [exp, mac] = value.split(".");
  if (!/^\d{13}$/.test(exp ?? "") || !mac || Number(exp) < now) return false;
  const good = await sign(exp, secret);
  if (good.length !== mac.length) return false;
  let diff = 0;
  for (let i = 0; i < good.length; i++) diff |= good.charCodeAt(i) ^ mac.charCodeAt(i);
  return diff === 0;
}
