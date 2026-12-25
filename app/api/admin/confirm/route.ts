import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { claimAccount } from "@/lib/admin/claim";
import { sameOrigin } from "@/lib/same-origin";

export const dynamic = "force-dynamic";

/**
 * Confirms an access applicant's email from the link we sent (token_hash), and signs them in
 * (HttpOnly session cookies). Answers where to go next: the waiting room, or choosing a password
 * when the request came from another browser. Same-origin requests only.
 */
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  let body: { token_hash?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const tokenHash = typeof body.token_hash === "string" ? body.token_hash : "";
  if (!tokenHash || tokenHash.length > 256) return NextResponse.json({ ok: false }, { status: 400 });

  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "signup" });
  if (error || !data.user) return NextResponse.json({ ok: false }, { status: 401 });
  const claimed = await claimAccount(supabase, data.user.id);
  if (!claimed) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, next: claimed === "kept" ? "/admin/waiting" : "/admin/reset-password" }, { headers: { "Cache-Control": "no-store" } });
}
