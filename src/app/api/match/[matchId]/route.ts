import { NextRequest, NextResponse } from "next/server";
import { analyzeMatch } from "@/lib/coach-engine";
import {
  fetchHeroStats,
  fetchItemStats,
  fetchMatchMetadata,
  fetchUpgradeItems,
} from "@/lib/deadlock-api";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ matchId: string }> }
) {
  const { matchId: rawId } = await context.params;
  const matchId = Number(rawId);
  if (!Number.isSafeInteger(matchId) || matchId <= 0) {
    return NextResponse.json({ error: "Invalid match ID" }, { status: 400 });
  }

  const accountParam = req.nextUrl.searchParams.get("account");
  const requestedAccountId = accountParam ? Number(accountParam) : 0;

  try {
    const [metadata, oracleBenchmarks] = await Promise.all([
      fetchMatchMetadata(matchId),
      fetchHeroStats(80),
    ]);

    if (!metadata || !metadata.match_info?.players?.length) {
      return NextResponse.json(
        { error: "Match metadata not found yet in deadlock-api.com" },
        { status: 404 }
      );
    }

    const targetPlayer =
      metadata.match_info.players.find(
        (p) => p.account_id === requestedAccountId
      ) ?? metadata.match_info.players[0];

    const [heroItemStats, itemCatalog] = await Promise.all([
      fetchItemStats(targetPlayer.hero_id, 80),
      fetchUpgradeItems(),
    ]);
    const analysis = analyzeMatch(
      metadata,
      targetPlayer.account_id,
      oracleBenchmarks,
      heroItemStats,
      itemCatalog
    );

    const scoreboard = metadata.match_info.players
      .map((p) => {
        const last = p.stats?.[p.stats.length - 1];
        return {
          account_id: p.account_id,
          hero_id: p.hero_id,
          team: p.team,
          kills: p.kills,
          deaths: p.deaths,
          assists: p.assists,
          net_worth: p.net_worth,
          last_hits: p.last_hits,
          denies: p.denies,
          level: p.level,
          player_damage: last?.player_damage ?? 0,
          boss_damage: last?.boss_damage ?? 0,
        };
      })
      .sort((a, b) => a.team - b.team || b.net_worth - a.net_worth);

    return NextResponse.json({
      matchId,
      analyzedAccountId: targetPlayer.account_id,
      winningTeam: metadata.match_info.winning_team,
      durationSec: metadata.match_info.duration_s,
      analysis,
      scoreboard,
    });
  } catch (err) {
    console.error("match api error:", err);
    return NextResponse.json(
      { error: "Failed to analyze match" },
      { status: 502 }
    );
  }
}
