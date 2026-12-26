import type { PostgrestSingleResponse } from "@supabase/supabase-js";
import { ask, read } from "@/lib/data/read";

// Columns public pages may read. Email, phone and WhatsApp aren't on these tables at all any
// more: they live in contact_details (supabase/migrations/0034), where visitors can read a row
// only when that person chose "Show contact publicly".
//
// The album fields (department ... photo_zoom) come from docs/proposals/members-album.sql. Until
// that has run they don't exist, so a read that fails on an unknown column (42703) retries
// with "*", and any personal field is dropped in code as a second line of defence.

export const MEMBER_COLUMNS =
  "id, panel_id, name, photo, designation, tier, facebook, linkedin, additional_info, department, batch, sport, instagram, photo_focus_x, photo_focus_y, photo_zoom, sort_order";
export const PLAYER_COLUMNS = "id, team_id, name, photo, facebook, position, bio, sort_order, gender";
export const ALUMNI_COLUMNS = "id, name, photo, tier, team, current_role_title, quote, class_year_id, facebook, sort_order";

const PRIVATE = ["email", "phone", "whatsapp", "show_phone_publicly"] as const;

/** Drops the personal contact fields from rows read with "*" (the fallback path). */
export function stripPrivate<T extends Record<string, unknown>>(rows: T[]): T[] {
  return rows.map((row) => {
    const copy = { ...row } as Record<string, unknown>;
    for (const key of PRIVATE) delete copy[key];
    return copy as T;
  });
}

// The column list is built at run time, so the client can't type the rows; they are plain records.
type Row = Record<string, unknown>;

/** Runs a read with the public column list; if a column doesn't exist yet, again with "*". */
export async function readPublic(run: (columns: string) => PromiseLike<PostgrestSingleResponse<unknown>>, columns: string): Promise<Row[]> {
  const first = await ask(() => run(columns));
  if (!first.error) return first.data as Row[];
  return stripPrivate((await read(() => run("*"))) as Row[]);
}
