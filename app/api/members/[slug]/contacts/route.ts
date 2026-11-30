import { NextResponse } from "next/server";
import { getActivePanel, getPanelMembers } from "@/lib/data/members";
import { publicClient } from "@/lib/supabase/public";
import { contactsOf, panelSheet } from "@/lib/members-sheet";

// One member's contact rows for the back of their album card, fetched when the card is opened
// so the Members page HTML doesn't carry anyone's details. Email always; phone and WhatsApp
// only with "Show phone publicly". The private fields come from member_public_contacts()
// (docs/proposals/security-pii.sql), which applies that rule in the database; until that
// exists, from the row itself (the same rule applied here).
const MISSING = new Set(["PGRST202", "42883"]);

async function privateFields(memberId: string) {
  const db = publicClient();
  const rpc = await db.rpc("member_public_contacts", { p_member_id: memberId });
  if (!rpc.error) {
    const row = (Array.isArray(rpc.data) ? rpc.data[0] : rpc.data) as { email: string | null; phone: string | null; whatsapp: string | null } | null;
    return { email: row?.email ?? null, phone: row?.phone ?? null, whatsapp: row?.whatsapp ?? null };
  }
  if (!MISSING.has(rpc.error.code ?? "")) return { email: null, phone: null, whatsapp: null };
  // "*": before members-album.sql there is no show_phone_publicly column (phones stay hidden).
  const { data } = await db.from("members").select("*").eq("id", memberId).maybeSingle();
  const open = data?.show_phone_publicly === true;
  return { email: (data?.email as string | null) ?? null, phone: open ? ((data?.phone as string | null) ?? null) : null, whatsapp: open ? ((data?.whatsapp as string | null) ?? null) : null };
}

export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  const panel = await getActivePanel();
  const members = panel ? await getPanelMembers(panel.id) : [];
  const person = panelSheet(members, {}).find((p) => p.slug === params.slug);
  const member = person ? members.find((m) => m.id === person.id) : undefined;
  if (!member) return NextResponse.json({ error: "Unknown member" }, { status: 404 });
  const contacts = contactsOf({ ...member, ...(await privateFields(member.id)) });
  return NextResponse.json({ contacts }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
