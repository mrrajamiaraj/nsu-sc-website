import { NextResponse } from "next/server";
import { getActivePanel, getPanelMembers } from "@/lib/data/members";
import { publicClient } from "@/lib/supabase/public";
import { contactsOf, panelSheet } from "@/lib/members-sheet";

// One member's contact rows for the back of their album card, fetched when the card is opened
// so the Members page HTML doesn't carry anyone's details. Email, phone and WhatsApp come from
// contact_details with the public key, so the database returns them only when the member chose
// "Show contact publicly" (supabase/migrations/0034).
async function publicContacts(memberId: string) {
  const { data } = await publicClient()
    .from("contact_details")
    .select("email, phone, whatsapp, show_publicly")
    .eq("person_type", "member")
    .eq("person_id", memberId)
    .maybeSingle();
  if (!data?.show_publicly) return { email: null, phone: null, whatsapp: null, showContactPublicly: false };
  return { email: data.email as string | null, phone: data.phone as string | null, whatsapp: data.whatsapp as string | null, showContactPublicly: true };
}

export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  const panel = await getActivePanel();
  const members = panel ? await getPanelMembers(panel.id) : [];
  const person = panelSheet(members, {}).find((p) => p.slug === params.slug);
  const member = person ? members.find((m) => m.id === person.id) : undefined;
  if (!member) return NextResponse.json({ error: "Unknown member" }, { status: 404 });
  const contacts = contactsOf({ ...member, ...(await publicContacts(member.id)) });
  return NextResponse.json({ contacts }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
