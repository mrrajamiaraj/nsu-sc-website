import { NextResponse } from "next/server";
import { getActivePanel, getPanelMembers } from "@/lib/data/members";
import { panelSheet } from "@/lib/members-sheet";

// One member's contact rows for the back of their album card, fetched when the card is opened
// so the Members page HTML doesn't carry every member's details. The same rules apply as on
// the card (phone and WhatsApp only with "Show phone publicly"). Reads the cached panel.
export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  const panel = await getActivePanel();
  const person = panel ? panelSheet(await getPanelMembers(panel.id), {}).find((p) => p.slug === params.slug) : undefined;
  if (!person) return NextResponse.json({ error: "Unknown member" }, { status: 404 });
  return NextResponse.json({ contacts: person.contacts ?? [] }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
