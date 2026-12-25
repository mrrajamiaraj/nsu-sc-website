import { createHash } from "node:crypto";

export const LEAKED_PASSWORD = "This password has appeared in a data leak on another site, so it's easy to guess. Choose a different one.";

/**
 * Whether a password is in the public lists of leaked passwords (Have I Been Pwned's Pwned
 * Passwords). Only the first five characters of its SHA-1 hash are sent, and the answer holds
 * hundreds of possible matches that are compared here, so the service can't tell which password
 * was asked about. Supabase has the same check, but not on the free plan.
 *
 * If the service can't be reached the password is allowed: nobody should be kept from setting a
 * password because another site is down.
 */
export async function isLeakedPassword(password: string): Promise<boolean> {
  const hash = createHash("sha1").update(password).digest("hex").toUpperCase();
  try {
    const res = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, {
      // Padding hides how many matches there were; the added lines have a count of 0.
      headers: { "Add-Padding": "true", "User-Agent": "password-check" },
      cache: "no-store",
      signal: AbortSignal.timeout(4_000),
    });
    if (!res.ok) throw new Error(`answered ${res.status}`);
    const line = (await res.text()).split(/\r?\n/).find((l) => l.startsWith(`${hash.slice(5)}:`));
    return Number(line?.split(":")[1] ?? 0) > 0;
  } catch (e) {
    console.error("[leaked-password] not checked:", e instanceof Error ? e.message : "unknown error");
    return false;
  }
}
