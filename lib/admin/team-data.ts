import type { SupabaseClient } from "@supabase/supabase-js";
import { serviceClient } from "@/lib/supabase/admin";
import { normalise, presetLabel, termEnd, visibleSections, type Access, type Section } from "@/lib/admin/permissions";

/** Server-side reads for the Admin team screens (the caller is a Super Admin: RLS lets them read all). */

type Member = { name: string; photo: string | null; designation: string | null } | null;
const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? (v[0] ?? null) : (v ?? null));

export interface AuthInfo {
  email: string;
  lastSignIn: string | null;
  mfa: boolean;
  name: string | null;
}

/** Emails, last sign-in and MFA from Supabase Auth (server key). Empty without the key. */
export async function authAccounts(): Promise<Map<string, AuthInfo> | null> {
  const service = serviceClient();
  if (!service) return null;
  const map = new Map<string, AuthInfo>();
  for (let page = 1; page <= 10; page++) {
    const { data } = await service.auth.admin.listUsers({ page, perPage: 200 });
    for (const u of data?.users ?? []) {
      map.set(u.id, {
        email: u.email ?? "",
        lastSignIn: u.last_sign_in_at ?? null,
        mfa: (u.factors ?? []).some((f) => f.status === "verified"),
        name: (u.user_metadata?.full_name as string | undefined) ?? null,
      });
    }
    if (!data || data.users.length < 200) break;
  }
  return map;
}

export async function scopeOptions(supabase: SupabaseClient) {
  const [{ data: teams }, { data: series }, { data: panel }] = await Promise.all([
    supabase.from("teams").select("id, name").order("name"),
    supabase.from("event_series").select("id, name").order("name"),
    supabase.from("panels").select("name, term_ends_on").eq("is_active", true).maybeSingle(),
  ]);
  return {
    squads: (teams ?? []).map((t) => ({ id: t.id as string, name: t.name as string })),
    series: (series ?? []).map((s) => ({ id: s.id as string, name: s.name as string })),
    termEnd: termEnd(panel as { name: string; term_ends_on: string | null } | null),
  };
}

export async function pendingRequests(supabase: SupabaseClient) {
  const { data } = await supabase
    .from("admin_requests")
    .select("id, user_id, full_name, email, designation, sections_requested, reason, created_at, info_request, member:members(name, photo, designation)")
    .eq("status", "pending")
    .order("created_at");
  return (data ?? []).map((r) => ({
    id: r.id as string,
    userId: r.user_id as string,
    fullName: r.full_name as string,
    email: r.email as string,
    designation: (r.designation as string | null) ?? null,
    member: one(r.member as Member | Member[]),
    sections: (r.sections_requested as string[]) ?? [],
    reason: (r.reason as string) ?? "",
    createdAt: r.created_at as string,
    infoRequest: (r.info_request as string | null) ?? null,
  }));
}

export interface AdminRow {
  userId: string;
  access: Access;
  name: string | null;
  photo: string | null;
  expiresAt: string | null;
  deactivated: boolean;
  expired: boolean;
  createdAt: string;
}

export async function adminRows(supabase: SupabaseClient): Promise<AdminRow[]> {
  const { data } = await supabase
    .from("admins")
    .select("user_id, role, permissions, squad_ids, series_ids, expires_at, deactivated_at, full_name, created_at, member:members(name, photo, designation)")
    .order("created_at");
  return (data ?? []).map((r) => {
    const member = one(r.member as Member | Member[]);
    const superAdmin = r.role === "super_admin";
    return {
      userId: r.user_id as string,
      access: {
        superAdmin,
        permissions: superAdmin ? {} : normalise(r.permissions),
        squadIds: (r.squad_ids as string[] | null) ?? [],
        seriesIds: (r.series_ids as string[] | null) ?? [],
      },
      name: (r.full_name as string | null) ?? member?.name ?? null,
      photo: member?.photo ?? null,
      expiresAt: (r.expires_at as string | null) ?? null,
      deactivated: Boolean(r.deactivated_at),
      expired: Boolean(r.expires_at && Date.parse(r.expires_at as string) <= Date.now()),
      createdAt: r.created_at as string,
    };
  });
}

export async function openInvites(supabase: SupabaseClient) {
  const { data } = await supabase
    .from("admin_invites")
    .select("id, email, full_name, role, permissions, squad_ids, series_ids, expires_at, created_at")
    .is("accepted_at", null)
    .is("revoked_at", null)
    .order("created_at", { ascending: false });
  return (data ?? []).map((i) => {
    const access: Access = { superAdmin: i.role === "super_admin", permissions: normalise(i.permissions), squadIds: (i.squad_ids as string[]) ?? [], seriesIds: (i.series_ids as string[]) ?? [] };
    return {
      id: i.id as string,
      email: i.email as string,
      name: (i.full_name as string | null) ?? null,
      presetLabel: presetLabel(access),
      sections: visibleSections(access) as Section[],
      superAdmin: access.superAdmin,
      createdAt: i.created_at as string,
      expiresAt: i.expires_at as string,
      expired: Date.parse(i.expires_at as string) <= Date.now(),
    };
  });
}
