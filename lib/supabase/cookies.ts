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
