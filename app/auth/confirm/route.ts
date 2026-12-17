import { type NextRequest, NextResponse } from "next/server";
import { safeNext } from "@/lib/admin/access";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // Only a path on this site: "?next=@evil.example" would otherwise leave it.
  const next = safeNext(searchParams.get("next")) ?? "/admin/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(next, origin));
    }
  }

  return NextResponse.redirect(`${origin}/admin/login?reason=reset-failed`);
}
