import type { PostgrestError } from "@supabase/supabase-js";

// Columns public pages may read. Personal contact fields (email, phone, WhatsApp) are left
// out: docs/proposals/security-pii.sql takes them away from the anon role entirely, and a
// member's chosen contacts come from member_public_contacts() instead.
//
// Until that SQL has run, some of these columns may not exist yet (the album fields from
// members-album.sql), so a read that fails on an unknown column (42703) retries with "*" and
// the personal fields are dropped in code. After the SQL, a plain "*" would fail for anon.

export const MEMBER_COLUMNS =
  "id, panel_id, name, photo, designation, tier, facebook, linkedin, additional_info, department, batch, sport, instagram, show_phone_publicly, photo_focus_x, photo_focus_y, photo_zoom, sort_order";
export const PLAYER_COLUMNS = "id, team_id, name, photo, facebook, position, bio, sort_order, gender";
export const ALUMNI_COLUMNS = "id, name, photo, tier, team, current_role_title, quote, class_year_id, facebook, sort_order";

const PRIVATE = ["email", "phone", "whatsapp"] as const;

/** Drops the personal contact fields from rows read with "*" (the fallback path). */
export function stripPrivate<T extends Record<string, unknown>>(rows: T[]): T[] {
  return rows.map((row) => {
    const copy = { ...row } as Record<string, unknown>;
    for (const key of PRIVATE) delete copy[key];
    return copy as T;
  });
}

// The column list is built at run time, so the client can't type the rows; they are plain records.
type Result = { data: unknown; error: PostgrestError | null };
type Row = Record<string, unknown>;

/** Runs a read with the public column list; if a column doesn't exist yet, again with "*". */
export async function readPublic(run: (columns: string) => PromiseLike<Result>, columns: string): Promise<Row[]> {
  const first = await run(columns);
  if (!first.error) return (first.data as Row[] | null) ?? [];
  if (first.error.code !== "42703") return [];
  const fallback = await run("*");
  return stripPrivate((fallback.data as Row[] | null) ?? []);
}
