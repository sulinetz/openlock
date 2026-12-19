import { NextRequest, NextResponse } from "next/server";
import { analyzeMatch } from "@/lib/coach-engine";
import {
  fetchHeroStats,
  fetchItemStats,
  fetchMatchMetadata,
  fetchSteamProfiles,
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

    const allAccountIds = metadata.match_info.players.map((p) => p.account_id);

    const [heroItemStats, itemCatalog, steamProfiles] = await Promise.all([
      fetchItemStats(targetPlayer.hero_id, 80),
      fetchUpgradeItems(),
      fetchSteamProfiles(allAccountIds),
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
        const sp = steamProfiles[p.account_id];
        return {
          account_id: p.account_id,
          personaName: sp?.personaname || null,
          avatar: sp?.avatarmedium || sp?.avatar || null,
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

    const targetSteam = steamProfiles[targetPlayer.account_id] ?? null;

    return NextResponse.json({
      matchId,
      analyzedAccountId: targetPlayer.account_id,
      analyzedPlayerName: targetSteam?.personaname ?? null,
      analyzedPlayerAvatar:
        targetSteam?.avatarfull || targetSteam?.avatarmedium || null,
      winningTeam: metadata.match_info.winning_team,
      durationSec: metadata.match_info.duration_s,
      averageBadgeTeam0: metadata.match_info.average_badge_team0 ?? null,
      averageBadgeTeam1: metadata.match_info.average_badge_team1 ?? null,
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
