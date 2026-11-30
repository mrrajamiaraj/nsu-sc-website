// Links typed into the CMS (Facebook, LinkedIn, registration forms) end up in href="".
// Only real web addresses may: "javascript:" or "data:" links would run code when a visitor
// clicks them (security/REPORT.md, S-08). http:// is upgraded to https://.

/** The link as https://…, or null when it isn't a web address. */
export function httpsUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim().replace(/^http:\/\//i, "https://");
  if (!/^https:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.includes(".") ? url.toString() : null;
  } catch {
    return null;
  }
}
