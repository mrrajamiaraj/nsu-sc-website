import { NextResponse } from "next/server";
import { getActivePanel, getPanelMembers } from "@/lib/data/members";
import { publicClient } from "@/lib/supabase/public";
import { contactsOf, panelSheet } from "@/lib/members-sheet";

// One member's contact rows for the back of their album card, fetched when the card is opened
// so the Members page HTML doesn't carry anyone's details. Everything is read with the public
// key. The phone is public for the whole active panel (supabase/migrations/0039); the database
// returns email and WhatsApp only when the member chose "Show contact publicly" (0034).
async function publicContacts(memberId: string) {
  const db = publicClient();
  const [{ data }, { data: phone }] = await Promise.all([
    db.from("contact_details").select("email, phone, whatsapp, show_publicly").eq("person_type", "member").eq("person_id", memberId).maybeSingle(),
    // Until 0039 has run this is an error with no data, and only opted-in phones show.
    db.rpc("panel_member_phone", { p_member_id: memberId }),
  ]);
  const panelPhone = (phone as string | null) ?? null;
  if (!data?.show_publicly) return { email: null, phone: panelPhone, whatsapp: null, showContactPublicly: false };
  return { email: data.email as string | null, phone: panelPhone ?? (data.phone as string | null), whatsapp: data.whatsapp as string | null, showContactPublicly: true };
}

// Read the details fresh each time: Next would otherwise keep the first answer for good, so a
// corrected or removed number would stay public. ("force-dynamic" alone doesn't stop that in a
// route handler.) The Cache-Control below still spares the database, for minutes and not a day.
export const fetchCache = "force-no-store";

export async function GET(_request: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const panel = await getActivePanel();
  const members = panel ? await getPanelMembers(panel.id) : [];
  const person = panelSheet(members, {}).find((p) => p.slug === params.slug);
  const member = person ? members.find((m) => m.id === person.id) : undefined;
  if (!member) return NextResponse.json({ error: "Unknown member" }, { status: 404 });
  const contacts = contactsOf({ ...member, ...(await publicContacts(member.id)) });
  return NextResponse.json({ contacts }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300" } });
}
