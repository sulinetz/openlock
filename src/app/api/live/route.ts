import { NextRequest, NextResponse } from "next/server";
import {
  fetchActiveMatches,
  fetchPlayerRank,
  fetchSteamProfiles,
  normalizeSteamAccountId,
} from "@/lib/deadlock-api";

export async function GET(req: NextRequest) {
  const accRaw = req.nextUrl.searchParams.get("account") || "";
  const matchRaw = req.nextUrl.searchParams.get("match") || "";
  const targetAccount = accRaw ? normalizeSteamAccountId(accRaw) : null;
  const targetMatchId = matchRaw && /^\d+$/.test(matchRaw) ? Number(matchRaw) : null;

  const active = await fetchActiveMatches();

  const found =
    (targetMatchId
      ? active.find((m) => m.match_id === targetMatchId)
      : null) ??
    (targetAccount
      ? active.find((m) =>
          m.players.some((p) => p.account_id === targetAccount)
        )
      : null);

  // Enrich the selected live match (if found) with Steam profiles + Ranks
  let enrichedMatch = null;
  if (found) {
    const ids = found.players.map((p) => p.account_id);
    const [steamMap, ranks] = await Promise.all([
      fetchSteamProfiles(ids),
      Promise.all(ids.map((id) => fetchPlayerRank(id))),
    ]);
    const rankMap = new Map(ids.map((id, i) => [id, ranks[i]?.badge ?? null]));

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
      })),
    };
  }

  return NextResponse.json({
    totalActive: active.length,
    playerInLiveMatch: Boolean(
      targetAccount &&
        active.some((m) => m.players.some((p) => p.account_id === targetAccount))
    ),
    liveMatch: enrichedMatch,
    featuredActive: active.slice(0, 9).map((m) => ({
      matchId: m.match_id,
      startTime: m.start_time,
      heroes: m.players.map((p) => p.hero_id),
    })),
  });
}
