import { NextRequest, NextResponse } from "next/server";
import { buildCoachGoals } from "@/lib/coach-engine";
import {
  fetchHeroStats,
  fetchPlayerEnemyStats,
  fetchPlayerHeroStats,
  fetchPlayerMatchHistory,
  fetchPlayerMateStats,
  fetchPlayerRank,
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
    const [
      matches,
      heroStats,
      oracleBenchmarks,
      rank,
      rawMates,
      rawEnemies,
    ] = await Promise.all([
      fetchPlayerMatchHistory(accountId),
      fetchPlayerHeroStats(accountId),
      fetchHeroStats(80),
      fetchPlayerRank(accountId),
      fetchPlayerMateStats(accountId),
      fetchPlayerEnemyStats(accountId),
    ]);

    const topMatesRaw = [...rawMates]
      .filter((m) => m.matches_played >= 2)
      .sort((a, b) => b.matches_played - a.matches_played)
      .slice(0, 6);

    const topEnemiesRaw = [...rawEnemies]
      .filter((e) => e.matches_played >= 2)
      .sort((a, b) => b.matches_played - a.matches_played)
      .slice(0, 6);

    const idsToLookup = [
      accountId,
      ...topMatesRaw.map((m) => m.mate_id),
      ...topEnemiesRaw.map((e) => e.enemy_id),
    ];
    const steamMap = await fetchSteamProfiles(idsToLookup);

    const topMates = topMatesRaw.map((m) => ({
      accountId: m.mate_id,
      personaName: steamMap[m.mate_id]?.personaname || `Player #${m.mate_id}`,
      avatar:
        steamMap[m.mate_id]?.avatarmedium || steamMap[m.mate_id]?.avatar || "",
      wins: m.wins,
      matches: m.matches_played,
    }));

    const topNemeses = topEnemiesRaw.map((e) => ({
      accountId: e.enemy_id,
      personaName: steamMap[e.enemy_id]?.personaname || `Player #${e.enemy_id}`,
      avatar:
        steamMap[e.enemy_id]?.avatarmedium ||
        steamMap[e.enemy_id]?.avatar ||
        "",
      wins: e.wins,
      matches: e.matches_played,
    }));

    const sortedMatches = [...matches].sort(
      (a, b) => b.start_time - a.start_time
    );
    const goals = buildCoachGoals(sortedMatches, oracleBenchmarks);

    return NextResponse.json({
      accountId,
      steamProfile: steamMap[accountId] ?? null,
      rank,
      topMates,
      topNemeses,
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
