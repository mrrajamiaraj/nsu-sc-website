"use server";

import { requireAdmin } from "@/lib/admin/guard";
import { getAdminSession } from "@/lib/admin/session";
import { can, type Section } from "@/lib/admin/permissions";
import { createClient } from "@/lib/supabase/server";

export interface SearchHit {
  id: string;
  label: string;
  detail: string;
  href: string;
}

const SOURCES: Array<{ table: string; section: Section; column: string; extra: string; detail: string; href: (row: Record<string, unknown>) => string }> = [
  { table: "members", section: "members", column: "name", extra: "designation, tier", detail: "Member", href: (r) => `/admin/dashboard/members/${r.id}/edit` },
  { table: "players", section: "teams", column: "name", extra: "team_id, position", detail: "Player", href: (r) => `/admin/dashboard/teams/${r.team_id}/players/${r.id}/edit` },
  { table: "events", section: "events", column: "name", extra: "date", detail: "Event", href: (r) => `/admin/dashboard/events/${r.id}/edit` },
  { table: "teams", section: "teams", column: "name", extra: "description", detail: "Squad", href: (r) => `/admin/dashboard/teams/${r.id}/edit` },
  { table: "achievements", section: "achievements", column: "title", extra: "date", detail: "Achievement", href: (r) => `/admin/dashboard/achievements/${r.id}/edit` },
  { table: "blog_posts", section: "gazette", column: "title", extra: "date", detail: "Gazette", href: (r) => `/admin/dashboard/blog/${r.id}/edit` },
  { table: "alumni", section: "alumni", column: "name", extra: "tier", detail: "Alumnus", href: (r) => `/admin/dashboard/alumni/${r.id}/edit` },
  { table: "sponsors", section: "partners", column: "name", extra: "category", detail: "Partner", href: (r) => `/admin/dashboard/sponsors/${r.id}/edit` },
];

/** ⌘K record search: names and titles across the sections this admin can see. */
export async function searchRecords(query: string): Promise<SearchHit[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { access } = await getAdminSession();
  const q = query.trim().slice(0, 60);
  if (q.length < 2) return [];
  // ilike with the user's text as a literal: escape the wildcard characters.
  const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

  const results = await Promise.all(
    SOURCES.filter((s) => can(access, s.section, "view")).map(async (s) => {
      const { data } = await supabase.from(s.table).select(`id, ${s.column}, ${s.extra}`).ilike(s.column, pattern).limit(5);
      return ((data ?? []) as unknown as Record<string, unknown>[]).map((row) => {
        const extra = s.extra
          .split(",")
          .map((c) => row[c.trim()])
          .filter((v) => typeof v === "string" && v && !/^[0-9a-f-]{36}$/.test(v))[0] as string | undefined;
        return { id: `${s.table}:${row.id}`, label: String(row[s.column] ?? ""), detail: extra ? `${s.detail} · ${extra}` : s.detail, href: s.href(row) };
      });
    }),
  );
  return results.flat().slice(0, 20);
}
