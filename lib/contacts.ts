import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Email, phone and WhatsApp live in public.contact_details (supabase/migrations/0034), one row
 * per person, never on the members, players or alumni rows. Visitors can read a row only when
 * "Show contact publicly" is on; admins read and write all of them.
 */
export type PersonType = "member" | "player" | "alumni";

export interface ContactFields {
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  showPublicly: boolean;
}

const clean = (v: string | null | undefined) => (v ?? "").trim() || null;

/** The database row for one person, or null when there is nothing to keep. */
export function contactRow(type: PersonType, id: string, c: ContactFields) {
  const email = clean(c.email);
  const phone = clean(c.phone);
  const whatsapp = clean(c.whatsapp);
  if (!email && !phone && !whatsapp) return null;
  return { person_type: type, person_id: id, email, phone, whatsapp, show_publicly: c.showPublicly, updated_at: new Date().toISOString() };
}

/** Saves (or clears) one person's contact details. Returns an error message, or null. */
//
// Only for admins with Contact details / edit. For anyone else the form doesn't show the fields,
// so nothing is saved (and nothing cleared): the existing row stays as it was.
export async function saveContacts(supabase: SupabaseClient, type: PersonType, id: string, c: ContactFields): Promise<string | null> {
  // Loaded here so contactRow() stays importable by the node tests (no "@/" paths there).
  const { allowed } = await import("@/lib/admin/guard");
  if (!(await allowed("contacts", "edit"))) return null;
  const row = contactRow(type, id, c);
  const { error } = row
    ? await supabase.from("contact_details").upsert(row, { onConflict: "person_type,person_id" })
    : await supabase.from("contact_details").delete().eq("person_type", type).eq("person_id", id);
  return error ? `Contact details weren't saved: ${error.message}` : null;
}

/**
 * Adds email, phone, whatsapp and show_contact_publicly to each row, for the admin pages (the
 * admin's session can read every contact row it may see). Rows without contact details, and
 * every row for admins without Contact details / view, get nulls.
 */
export async function withContacts<T extends Record<string, unknown>>(supabase: SupabaseClient, type: PersonType, rows: T[]): Promise<T[]> {
  const ids = rows.map((r) => r.id as string).filter(Boolean);
  if (!ids.length) return rows;
  const { data, error } = await supabase.from("contact_details").select("person_id, email, phone, whatsapp, show_publicly").eq("person_type", type).in("person_id", ids);
  if (error) console.error("[contacts] read failed:", error.message);
  const byId = new Map((data ?? []).map((c) => [c.person_id as string, c]));
  return rows.map((r) => {
    const c = byId.get(r.id as string);
    return { ...r, email: c?.email ?? null, phone: c?.phone ?? null, whatsapp: c?.whatsapp ?? null, show_contact_publicly: c?.show_publicly === true };
  });
}
