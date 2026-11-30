import { NextResponse } from "next/server";
import { getDeckPlayers } from "@/lib/teams-deck";

// Every Teams page player as a small JSON (for the roster's player cards): built from the cached data layer, refreshed
// hourly and whenever a squad or player is saved (the data reads carry the "teams" tag).
export const revalidate = 3600;

export async function GET() {
  const players = await getDeckPlayers();
  return NextResponse.json({ players }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
