import { NextResponse } from "next/server";
import { getDeckPlayers } from "@/lib/teams-deck";

// Every Teams page player as a small JSON (for the roster's player cards): built from the cached data layer, refreshed
// daily and whenever a squad or player is saved (the data reads carry the "teams" tag).
export const revalidate = 86400;

export async function GET() {
  const players = await getDeckPlayers();
  return NextResponse.json({ players });
}
