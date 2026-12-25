import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_HINT_COOKIE,
  ADMIN_HINT_OPTIONS,
  INACTIVITY_COOKIE,
  hardenCookie,
  inactivityCookie,
  isIdle,
} from "@/lib/supabase/cookies";

// Reachable without a session. Everything else under /admin needs one.
const OPEN = ["/admin/login", "/admin/forgot-password", "/admin/reset-password", "/admin/welcome", "/admin/request-access", "/admin/confirm"];
const isOpen = (path: string) => OPEN.some((p) => path === p || path.startsWith(`${p}/`));

// Runs for /admin/:path* only (see middleware.ts), so public pages stay static and cached.
// Session refresh and sign-in only (no database queries): whether the account is on the admin list is checked by the dashboard
// layout (and enforced on the data by row-level security).
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, hardenCookie(options)));
      },
    },
  });

  // Refreshes an expiring session (rewriting the cookies) and verifies the JWT locally against
  // the project's ES256 keys: no Auth server round trip on every admin request.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims?.sub ? { id: data.claims.sub } : null;
  const now = Date.now();
  const idle = Boolean(user) && isIdle(request.cookies.get(INACTIVITY_COOKIE)?.value, data?.claims?.amr, now);
  const { pathname, search } = request.nextUrl;

  // Keeps the cookies Supabase refreshed on whatever response we send.
  const redirect = (path: string, params: Record<string, string> = {}) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = new URLSearchParams(params).toString();
    const response = NextResponse.redirect(url);
    supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
    return response;
  };

  // Already signed in: the login page goes straight to the admin.
  if (user && !idle && pathname === "/admin/login") return redirect("/admin");

  if (isOpen(pathname)) return supabaseResponse;

  if (!user) {
    const response = redirect("/admin/login", pathname === "/admin" ? {} : { next: pathname + search });
    response.cookies.delete(ADMIN_HINT_COOKIE);
    return response;
  }

  if (idle) {
    // This browser only: the admin may be working on another device.
    await supabase.auth.signOut({ scope: "local" });
    const response = redirect("/admin/login", { reason: "timeout", next: pathname + search });
    response.cookies.delete(INACTIVITY_COOKIE);
    response.cookies.delete(ADMIN_HINT_COOKIE);
    return response;
  }

  supabaseResponse.cookies.set(INACTIVITY_COOKIE, String(now), inactivityCookie());
  // Lets public pages show the admin toolbar to a session that predates the hint cookie.
  if (!request.cookies.has(ADMIN_HINT_COOKIE)) supabaseResponse.cookies.set(ADMIN_HINT_COOKIE, "1", ADMIN_HINT_OPTIONS);

  return supabaseResponse;
}
