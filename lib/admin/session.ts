import { cache } from "react";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { gateFor, type AdminGate } from "@/lib/admin/gate";
import { normalise, type Access } from "@/lib/admin/permissions";
import { INACTIVITY_COOKIE, isIdle } from "@/lib/supabase/cookies";

/**
 * Who is asking, worked out once per request (React cache): the layout, the page, adminGate()
 * and requireAdmin() all read this instead of asking Supabase again.
 *
 * - The user, the MFA level and when the authenticator code was last entered come from the
 *   session's JWT, verified locally by getClaims() against the project's published ES256 keys
 *   (no Auth server round trip). If the claims can't be read, it falls back to getUser() and the
 *   assurance-level call.
 * - "Is an admin, with which access" is one query for the account's own admins row. It's the
 *   same rule as private.has_permission(), which guards the data through RLS.
 * - A session left alone past the inactivity limit counts as signed out here too: actions and
 *   route handlers can be called on addresses the middleware doesn't watch.
 */
export interface AdminSession {
  supabase: Awaited<ReturnType<typeof createClient>>;
  user: { id: string; email: string } | null;
  aal: string | null;
  /** When the authenticator code was last entered this session (ms since epoch), or null. */
  mfaAt: number | null;
  role: "super_admin" | "admin" | null;
  /** The admin's access; null for anyone who isn't an active admin past the authenticator step. */
  access: Access | null;
  squadIds: string[];
  /** Why an account on the list can't get in. */
  inactive: "deactivated" | "expired" | null;
  expiresAt: string | null;
  fullName: string | null;
  gate: AdminGate;
}

type Amr = { method?: string; timestamp?: number };

export const getAdminSession = cache(async (): Promise<AdminSession> => {
  const supabase = await createClient();
  let user: AdminSession["user"] = null;
  let aal: string | null = null;
  let mfaAt: number | null = null;
  let steps: unknown = null;

  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!error && claims?.sub) {
    user = { id: claims.sub, email: typeof claims.email === "string" ? claims.email : "" };
    aal = typeof claims.aal === "string" ? claims.aal : null;
    const amr = (Array.isArray(claims.amr) ? claims.amr : []) as Amr[];
    steps = amr;
    const totp = amr.filter((m) => m?.method === "totp" && typeof m.timestamp === "number").map((m) => m.timestamp! * 1000);
    mfaAt = totp.length ? Math.max(...totp) : null;
  } else {
    const {
      data: { user: fetched },
    } = await supabase.auth.getUser();
    if (fetched) {
      user = { id: fetched.id, email: fetched.email ?? "" };
      const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      aal = level?.currentLevel ?? null;
      steps = level?.currentAuthenticationMethods;
      const totp = (level?.currentAuthenticationMethods ?? []).flatMap((m) => (typeof m === "object" && m.method === "totp" ? [m.timestamp * 1000] : []));
      mfaAt = totp.length ? Math.max(...totp) : null;
    }
  }

  const empty = { role: null, access: null, squadIds: [], inactive: null, expiresAt: null, fullName: null } as const;
  if (user && isIdle((await cookies()).get(INACTIVITY_COOKIE)?.value, steps)) user = null;
  if (!user) return { supabase, user: null, aal: null, mfaAt: null, ...empty, squadIds: [], gate: "signed-out" };

  const { data: row, error: rowError } = await supabase
    .from("admins")
    .select("role, permissions, squad_ids, series_ids, expires_at, deactivated_at, full_name")
    .eq("user_id", user.id)
    .maybeSingle();

  const expired = Boolean(row?.expires_at && new Date(row.expires_at as string).getTime() <= Date.now());
  const inactive = !row || rowError ? null : row.deactivated_at ? "deactivated" : expired ? "expired" : null;
  const active = !rowError && Boolean(row) && !inactive;
  const superAdmin = active && row?.role === "super_admin";
  const gate = gateFor(true, active, aal);
  const access: Access | null = gate === "ok"
    ? {
        superAdmin,
        permissions: superAdmin ? {} : normalise(row?.permissions),
        squadIds: superAdmin ? [] : ((row?.squad_ids as string[] | null) ?? []),
        seriesIds: superAdmin ? [] : ((row?.series_ids as string[] | null) ?? []),
      }
    : null;

  return {
    supabase,
    user,
    aal,
    mfaAt,
    role: gate === "ok" ? (superAdmin ? "super_admin" : "admin") : null,
    access,
    squadIds: access?.squadIds ?? [],
    inactive,
    expiresAt: (row?.expires_at as string | null) ?? null,
    fullName: (row?.full_name as string | null) ?? null,
    gate,
  };
});
