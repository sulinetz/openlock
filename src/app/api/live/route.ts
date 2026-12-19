import { NextRequest, NextResponse } from "next/server";
import {
  fetchActiveMatches,
  fetchPlayerMatchHistory,
  fetchPlayerRank,
  fetchSteamProfiles,
  normalizeSteamAccountId,
  type ActiveMatchRow,
} from "@/lib/deadlock-api";
import { detectBehaviorPatterns } from "@/lib/player-patterns";

async function fetchActiveByAccount(
  accountId: number
): Promise<ActiveMatchRow | null> {
  try {
    const res = await fetch(
      `https://api.deadlock-api.com/v1/matches/active?account_ids=${accountId}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as ActiveMatchRow[];
    return Array.isArray(data) && data.length > 0 ? data[0] : null;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const accRaw = req.nextUrl.searchParams.get("account") || "";
  const matchRaw = req.nextUrl.searchParams.get("match") || "";
  const targetAccount = accRaw ? normalizeSteamAccountId(accRaw) : null;
  const targetMatchId =
    matchRaw && /^\d+$/.test(matchRaw) ? Number(matchRaw) : null;

  const [active, directAccountMatch] = await Promise.all([
    fetchActiveMatches(),
    targetAccount && !targetMatchId
      ? fetchActiveByAccount(targetAccount)
      : Promise.resolve(null),
  ]);

  const found =
    (targetMatchId
      ? active.find((m) => m.match_id === targetMatchId)
      : null) ??
    directAccountMatch ??
    (targetAccount
      ? active.find((m) =>
          m.players.some((p) => p.account_id === targetAccount)
        )
      : null);

  let enrichedMatch = null;
  if (found) {
    const ids = found.players.map((p) => p.account_id);
    const [steamMap, ranks, histories] = await Promise.all([
      fetchSteamProfiles(ids),
      Promise.all(ids.map((id) => fetchPlayerRank(id))),
      Promise.all(ids.map((id) => fetchPlayerMatchHistory(id).catch(() => []))),
    ]);
    const rankMap = new Map(ids.map((id, i) => [id, ranks[i]?.badge ?? null]));
    const patternMap = new Map(
      ids.map((id, i) => {
        const sorted = [...histories[i]].sort(
          (a, b) => b.start_time - a.start_time
        );
        return [id, detectBehaviorPatterns(sorted).slice(0, 3)];
      })
    );

    enrichedMatch = {
      matchId: found.match_id,
      startTime: found.start_time,
      players: found.players.map((p) => ({
        accountId: p.account_id,
        personaName:
          steamMap[p.account_id]?.personaname || `Player #${p.account_id}`,
        avatar:
          steamMap[p.account_id]?.avatarmedium ||
          steamMap[p.account_id]?.avatar ||
          "",
        team: p.team,
        heroId: p.hero_id,
        badge: rankMap.get(p.account_id) ?? null,
        patterns: patternMap.get(p.account_id) ?? [],
      })),
    };
  }

  return NextResponse.json({
    totalActive: active.length,
    playerInLiveMatch: Boolean(directAccountMatch),
    liveMatch: enrichedMatch,
    featuredActive: active.slice(0, 9).map((m) => ({
      matchId: m.match_id,
      startTime: m.start_time,
      heroes: m.players.map((p) => p.hero_id),
    })),
  });
}
