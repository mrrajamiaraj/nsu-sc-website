// Supabase session cookies are set server-side only (middleware, server actions, route
// handlers), so the browser never needs to read them: HttpOnly keeps them away from scripts.
// Secure is off only on http://localhost in development.
export function hardenCookie<T extends object>(options: T | undefined) {
  return { ...options, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
}

/**
 * A readable "maybe signed in as admin" hint (no secret, just "1"). Public pages are static,
 * so the browser checks it after load and only then asks /api/admin/session, which verifies
 * the real HttpOnly session. Visitors without it make no request at all.
 */
export const ADMIN_HINT_COOKIE = "nsusc_admin";
export const ADMIN_HINT_OPTIONS = {
  httpOnly: false,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

export const INACTIVITY_COOKIE = "admin_last_active";
export const INACTIVITY_LIMIT_MS = 60 * 60 * 1000; // sign out after 60 minutes of inactivity

/** Kept far longer than the limit: a cookie that is gone after 60 minutes can't show that 61 passed. */
export const inactivityCookie = () => hardenCookie({ maxAge: 60 * 60 * 24 * 400 });

/**
 * Whether a signed-in admin has been away for longer than the limit. Activity is the later of the
 * cookie's time and the session's newest sign-in step (the JWT's `amr`), so a session that has
 * lost its cookie is judged by when it signed in, and one with neither counts as idle.
 */
export function isIdle(lastActive: string | undefined, amr: unknown, now: number = Date.now()): boolean {
  const seen = Number(lastActive);
  const times = seen > 0 && seen <= now + 60_000 ? [seen] : [];
  for (const step of Array.isArray(amr) ? amr : []) {
    const at = (step as { timestamp?: unknown } | null)?.timestamp;
    if (typeof at === "number" && Number.isFinite(at)) times.push(at * 1000);
  }
  return times.length === 0 || now - Math.max(...times) > INACTIVITY_LIMIT_MS;
}
