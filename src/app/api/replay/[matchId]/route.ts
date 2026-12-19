import { NextRequest, NextResponse } from "next/server";
import { fetchMatchMetadata, fetchSteamProfiles } from "@/lib/deadlock-api";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ matchId: string }> }
) {
  const { matchId: raw } = await context.params;
  const matchId = Number(raw);
  if (!Number.isSafeInteger(matchId) || matchId <= 0) {
    return NextResponse.json({ error: "Invalid match ID" }, { status: 400 });
  }

  const meta = await fetchMatchMetadata(matchId);
  if (!meta?.match_info?.players?.length) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }

  const players = meta.match_info.players;
  const steamMap = await fetchSteamProfiles(players.map((p) => p.account_id));
  const slotToPlayer = new Map(players.map((p) => [p.player_slot, p]));

  // Extract all death/kill events across all 12 players with 2D coordinates
  const events: Array<{
    timeSec: number;
    victimAccountId: number;
    victimHeroId: number;
    victimTeam: number;
    victimName: string;
    killerHeroId: number | null;
    killerName: string | null;
    x: number;
    y: number;
    kx: number | null;
    ky: number | null;
  }> = [];

  for (const p of players) {
    const victimName =
      steamMap[p.account_id]?.personaname || `#${p.account_id}`;
    for (const d of p.death_details ?? []) {
      const killer = slotToPlayer.get(d.killer_player_slot);
      events.push({
        timeSec: d.game_time_s,
        victimAccountId: p.account_id,
        victimHeroId: p.hero_id,
        victimTeam: p.team,
        victimName,
        killerHeroId: killer?.hero_id ?? null,
        killerName: killer
          ? steamMap[killer.account_id]?.personaname || `#${killer.account_id}`
          : null,
        x: d.death_pos?.x ?? 0,
        y: d.death_pos?.y ?? 0,
        kx: d.killer_pos?.x ?? null,
        ky: d.killer_pos?.y ?? null,
      });
    }
  }
  events.sort((a, b) => a.timeSec - b.timeSec);

  // Team Net Worth snapshots over time
  const timeBuckets = new Map<number, { team0: number; team1: number }>();
  for (const p of players) {
    for (const s of p.stats ?? []) {
      const cur = timeBuckets.get(s.time_stamp_s) ?? { team0: 0, team1: 0 };
      if (p.team === 0) cur.team0 += s.net_worth;
      else cur.team1 += s.net_worth;
      timeBuckets.set(s.time_stamp_s, cur);
    }
  }
  const teamSouls = Array.from(timeBuckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([timeSec, v]) => ({ timeSec, ...v }));

  return NextResponse.json({
    matchId,
    durationSec: meta.match_info.duration_s,
    winningTeam: meta.match_info.winning_team,
    events,
    teamSouls,
    roster: players.map((p) => ({
      accountId: p.account_id,
      name: steamMap[p.account_id]?.personaname || `#${p.account_id}`,
      heroId: p.hero_id,
      team: p.team,
      kills: p.kills,
      deaths: p.deaths,
      assists: p.assists,
      netWorth: p.net_worth,
    })),
  });
}
