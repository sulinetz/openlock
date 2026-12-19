import { NextRequest, NextResponse } from "next/server";
import {
  fetchSteamProfiles,
  normalizeSteamAccountId,
  searchSteamPlayers,
} from "@/lib/deadlock-api";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json({ results: [] });

  // Direct numeric ID lookup
  const numericId = normalizeSteamAccountId(q);
  if (numericId) {
    const map = await fetchSteamProfiles([numericId]);
    const p = map[numericId];
    return NextResponse.json({
      results: [
        p || {
          account_id: numericId,
          personaname: `Account #${numericId}`,
          avatar: "",
          avatarmedium: "",
          avatarfull: "",
        },
      ],
    });
  }

  const results = await searchSteamPlayers(q);
  return NextResponse.json({ results });
}
