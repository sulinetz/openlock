import { NextRequest, NextResponse } from "next/server";
import { buildCoachGoals } from "@/lib/coach-engine";
import {
  fetchHeroStats,
  fetchPlayerHeroStats,
  fetchPlayerMatchHistory,
  fetchSteamProfiles,
  normalizeSteamAccountId,
} from "@/lib/deadlock-api";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ accountId: string }> }
) {
  const { accountId: raw } = await context.params;
  const accountId = normalizeSteamAccountId(raw);
  if (!accountId) {
    return NextResponse.json({ error: "Invalid Steam ID" }, { status: 400 });
  }

  try {
    const [matches, heroStats, oracleBenchmarks, steamMap] = await Promise.all([
      fetchPlayerMatchHistory(accountId),
      fetchPlayerHeroStats(accountId),
      fetchHeroStats(80),
      fetchSteamProfiles([accountId]),
    ]);

    const sortedMatches = [...matches].sort(
      (a, b) => b.start_time - a.start_time
    );
    const goals = buildCoachGoals(sortedMatches, oracleBenchmarks);

    return NextResponse.json({
      accountId,
      steamProfile: steamMap[accountId] ?? null,
      matches: sortedMatches.slice(0, 40),
      heroStats: heroStats.sort((a, b) => b.matches_played - a.matches_played),
      goals,
      oracleBenchmarks,
    });
  } catch (err) {
    console.error("player api error:", err);
    return NextResponse.json(
      { error: "Failed to load player data from deadlock-api.com" },
      { status: 502 }
    );
  }
}
