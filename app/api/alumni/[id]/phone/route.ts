import { NextResponse } from "next/server";
import { publicClient } from "@/lib/supabase/public";

// One alumnus's phone number for their profile drawer, fetched when the drawer opens so the
// Alumni page HTML doesn't carry anyone's number. Public for every alumnus
// (supabase/migrations/0040), and read with the public key.

// Read it fresh each time, or Next keeps the first answer for good (see the members route).
export const fetchCache = "force-no-store";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!UUID.test(params.id)) return NextResponse.json({ error: "Unknown alumnus" }, { status: 404 });
  const { data, error } = await publicClient().rpc("alumnus_phone", { p_alumnus_id: params.id });
  // A failed read isn't cached, so the number shows again as soon as the database answers.
  if (error) return NextResponse.json({ error: "Phone unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const phone = (data as string | null)?.trim() || null;
  // Kept for minutes only, so a corrected or removed number is gone soon after.
  return NextResponse.json({ phone }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300" } });
}
