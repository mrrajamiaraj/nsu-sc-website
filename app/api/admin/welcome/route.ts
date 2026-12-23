import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { claimAccount } from "@/lib/admin/claim";
import { sameOrigin } from "@/lib/same-origin";

export const dynamic = "force-dynamic";

/**
 * An admin invitation link carries the new account's session in the URL fragment, which only
 * the browser sees. /admin/welcome posts it here so the server can store it in the HttpOnly
 * session cookies. (An applicant's link from Supabase's own mailer arrives the same way.) Any
 * password set before the link was opened is replaced. Same-origin requests only.
 */
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });

  let body: { access_token?: unknown; refresh_token?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const access = typeof body.access_token === "string" ? body.access_token : "";
  const refresh = typeof body.refresh_token === "string" ? body.refresh_token : "";
  if (!access || !refresh || access.length > 4096 || refresh.length > 512) return NextResponse.json({ ok: false }, { status: 400 });

  const supabase = await createClient();
  const { data, error } = await supabase.auth.setSession({ access_token: access, refresh_token: refresh });
  if (error || !data.user) return NextResponse.json({ ok: false }, { status: 401 });
  const claimed = await claimAccount(supabase, data.user.id);
  if (!claimed) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, next: claimed === "kept" ? "/admin/waiting" : "/admin/reset-password" }, { headers: { "Cache-Control": "no-store" } });
}
