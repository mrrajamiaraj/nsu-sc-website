/**
 * Where a visitor stands with the admin area:
 *   "signed-out"  no session;
 *   "not-admin"   signed in, but not on public.admins;
 *   "needs-mfa"   an admin who hasn't passed the authenticator-app step this session (aal1);
 *   "ok"          an admin at aal2: may see admin pages and run admin actions.
 */
export type AdminGate = "signed-out" | "not-admin" | "needs-mfa" | "ok";

/** The rule itself, kept pure for the unit tests. */
export function gateFor(signedIn: boolean, admin: boolean, aal: string | null | undefined): AdminGate {
  if (!signedIn) return "signed-out";
  if (!admin) return "not-admin";
  return aal === "aal2" ? "ok" : "needs-mfa";
}
