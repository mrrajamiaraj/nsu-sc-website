import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// The admin only: its sign-in, session and idle checks. Public pages come straight from the
// cache; running anything in front of them costs processor time on every single visit.
export function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
