import type { NextRequest } from "next/server";

/** Whether a request came from this site's own pages. A missing, "null" or malformed Origin is a no. */
export function sameOrigin(request: Pick<NextRequest, "headers" | "nextUrl">): boolean {
  try {
    return new URL(request.headers.get("origin") ?? "").host === request.nextUrl.host;
  } catch {
    return false;
  }
}
