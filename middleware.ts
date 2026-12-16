import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { launchGate } from "@/lib/launch/gate";

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  // The admin, its login and MFA are never behind the countdown.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return updateSession(request);
  // Share images keep working while the countdown is up.
  if (pathname.endsWith("/og")) return NextResponse.next();
  return launchGate(request, event);
}

export const config = {
  matcher: [
    "/admin/:path*",
    // Public pages only: not APIs, sign-in links, the countdown itself, Next's own files, or
    // anything with a file extension (images, fonts, robots.txt, sitemap.xml, icons).
    "/((?!admin|api/|auth/|launch(?:/|$)|_next/|_vercel/|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
