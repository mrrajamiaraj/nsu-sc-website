import { NextResponse, type NextRequest } from "next/server";

const MAX = 8_192;
const line = (v: unknown) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, 200);

/** Addresses without their query: it can hold sign-in tokens, which don't belong in logs. */
const address = (v: unknown) => line(v).split(/[?#]/)[0];

// Browsers post here when the Content Security Policy (next.config.mjs) stops or flags something.
// One line in the server log each; nothing is stored.
export async function POST(request: NextRequest) {
  const done = new NextResponse(null, { status: 204 });
  if (Number(request.headers.get("content-length") ?? MAX + 1) > MAX) return done;
  try {
    const body = JSON.parse((await request.text()).slice(0, MAX));
    const r = body?.["csp-report"];
    // Browser extensions trip the policy on every page; they aren't ours to fix.
    if (r && !/^(chrome|moz|safari-web|ms-browser)-extension/.test(String(r["source-file"] ?? r["blocked-uri"])))
      console.warn(`[csp] ${line(r.disposition)} ${line(r["effective-directive"] ?? r["violated-directive"])} blocked ${address(r["blocked-uri"])} on ${address(r["document-uri"])}`);
  } catch {
    // Not a report.
  }
  return done;
}
