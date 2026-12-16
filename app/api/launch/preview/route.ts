import { NextResponse } from "next/server";
import { PREVIEW_COOKIE, PREVIEW_HINT_COOKIE } from "@/lib/launch/preview";

/** "Exit preview": drops the pass, so this browser sees the countdown like everyone else. */
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  for (const name of [PREVIEW_COOKIE, PREVIEW_HINT_COOKIE]) response.cookies.set(name, "", { path: "/", maxAge: 0 });
  return response;
}
