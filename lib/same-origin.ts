/**
 * Whether a request comes from one of this site's own pages. Browsers send Origin with every
 * POST; "null" (a sandboxed frame, some redirects) or anything that isn't an address is refused.
 */
export function sameOrigin(request: { headers: Headers; nextUrl: { host: string } }): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.nextUrl.host;
  } catch {
    return false;
  }
}
