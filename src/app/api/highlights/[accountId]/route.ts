import { NextRequest, NextResponse } from "next/server";
import {
  fetchMatchMetadata,
  fetchPlayerMatchHistory,
  fetchSteamProfiles,
  normalizeSteamAccountId,
  type MatchMetadataResponse,
  type PlayerMatchSummary,
} from "@/lib/deadlock-api";

export type HighlightKind =
  | "multikill"
  | "first_blood"
  | "fast_burst"
  | "long_range";

export interface PersonalHighlightMoment {
  id: string;
  kind: HighlightKind;
  matchId: number;
  matchStartTime: number;
  won: boolean;
  myHeroId: number;
  victimHeroIds: number[];
  victimNames: string[];
  timeSec: number;
  clipStartSec: number;
  clipEndSec: number;
  sourceTick: number;
  demoUrl: string | null;
  titleRu: string;
  titleEn: string;
  subtitleRu: string;
  subtitleEn: string;
  x: number;
  y: number;
  kx: number | null;
  ky: number | null;
  priority: number;
}

export interface PersonalRecordMatch {
  badgeRu: string;
  badgeEn: string;
  matchId: number;
  heroId: number;
  won: boolean;
  kills: number;
  deaths: number;
  assists: number;
  soulsPerMin: number;
  durationMin: number;
  valueLabel: string;
}

interface RawMyKill {
  timeSec: number;
  victimHeroId: number;
  victimAccountId: number;
  ttk: number;
  x: number;
  y: number;
  kx: number | null;
  ky: number | null;
  dist: number;
}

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
    const history = await fetchPlayerMatchHistory(accountId);
    const sorted = [...history].sort((a, b) => b.start_time - a.start_time);

    // 1. Career / Recent Best Match Records (from top 40 stored matches)
    const recent40 = sorted.slice(0, 40);
    const records: PersonalRecordMatch[] = [];

    if (recent40.length > 0) {
      const mostKills = [...recent40].sort(
        (a, b) => b.player_kills - a.player_kills
      )[0];
      if (mostKills && mostKills.player_kills > 0) {
        const mins = Math.max(Math.round(mostKills.match_duration_s / 60), 1);
        records.push({
          badgeRu: "Рекорд по киллам",
          badgeEn: "Most Kills Game",
          matchId: mostKills.match_id,
          heroId: mostKills.hero_id,
          won: mostKills.player_team === mostKills.match_result,
          kills: mostKills.player_kills,
          deaths: mostKills.player_deaths,
          assists: mostKills.player_assists,
          soulsPerMin: Math.round(mostKills.net_worth / mins),
          durationMin: mins,
          valueLabel: `${mostKills.player_kills} Kills`,
        });
      }

      const bestKda = [...recent40].sort(
        (a, b) =>
          (b.player_kills + b.player_assists) / Math.max(b.player_deaths, 1) -
          (a.player_kills + a.player_assists) / Math.max(a.player_deaths, 1)
      )[0];
      if (bestKda) {
        const mins = Math.max(Math.round(bestKda.match_duration_s / 60), 1);
        const kda = (
          (bestKda.player_kills + bestKda.player_assists) /
          Math.max(bestKda.player_deaths, 1)
        ).toFixed(1);
        records.push({
          badgeRu: "Лучший KDA",
          badgeEn: "Highest KDA",
          matchId: bestKda.match_id,
          heroId: bestKda.hero_id,
          won: bestKda.player_team === bestKda.match_result,
          kills: bestKda.player_kills,
          deaths: bestKda.player_deaths,
          assists: bestKda.player_assists,
          soulsPerMin: Math.round(bestKda.net_worth / mins),
          durationMin: mins,
          valueLabel: `${kda} KDA`,
        });
      }

      const bestFarm = [...recent40].sort(
        (a, b) =>
          b.net_worth / Math.max(b.match_duration_s / 60, 1) -
          a.net_worth / Math.max(a.match_duration_s / 60, 1)
      )[0];
      if (bestFarm) {
        const mins = Math.max(Math.round(bestFarm.match_duration_s / 60), 1);
        const spm = Math.round(bestFarm.net_worth / mins);
        records.push({
          badgeRu: "Пиковый фарм душ",
          badgeEn: "Peak Soul Pace",
          matchId: bestFarm.match_id,
          heroId: bestFarm.hero_id,
          won: bestFarm.player_team === bestFarm.match_result,
          kills: bestFarm.player_kills,
          deaths: bestFarm.player_deaths,
          assists: bestFarm.player_assists,
          soulsPerMin: spm,
          durationMin: mins,
          valueLabel: `${spm} / min`,
        });
      }
    }

    // 2. Scan metadata of top candidate matches (recent + high-kill games, up to 10 unique matches)
    const candidateMap = new Map<number, PlayerMatchSummary>();
    for (const m of sorted.slice(0, 6)) candidateMap.set(m.match_id, m);
    for (const m of [...recent40]
      .sort((a, b) => b.player_kills - a.player_kills)
      .slice(0, 6)) {
      if (candidateMap.size < 10) candidateMap.set(m.match_id, m);
    }
    const candidates = Array.from(candidateMap.values());

    const [metas, saltResults] = await Promise.all([
      Promise.all(candidates.map((m) => fetchMatchMetadata(m.match_id))),
      Promise.all(
        candidates.map(async (m) => {
          try {
            const r = await fetch(
              `https://api.deadlock-api.com/v1/matches/${m.match_id}/salts`,
              { next: { revalidate: 86400 } }
            );
            if (!r.ok) return null;
            const d = (await r.json()) as { demo_url?: string };
            return d.demo_url || null;
          } catch {
            return null;
          }
        })
      ),
    ]);
    const demoUrlMap = new Map<number, string | null>(
      candidates.map((m, i) => [m.match_id, saltResults[i] ?? null])
    );

    // Collect victim account IDs to resolve real Steam nicknames
    const victimAccIds = new Set<number>([accountId]);
    const extractedPerMatch: Array<{
      summary: PlayerMatchSummary;
      meta: MatchMetadataResponse;
      myKills: RawMyKill[];
      firstMatchDeathSec: number;
    }> = [];

    for (let i = 0; i < candidates.length; i++) {
      const summary = candidates[i];
      const meta = metas[i];
      if (!meta?.match_info?.players?.length) continue;

      const me = meta.match_info.players.find(
        (p) => p.account_id === accountId
      );
      if (!me) continue;

      let firstMatchDeathSec = Infinity;
      const myKills: RawMyKill[] = [];

      for (const p of meta.match_info.players) {
        for (const d of p.death_details ?? []) {
          if (d.game_time_s > 0 && d.game_time_s < firstMatchDeathSec) {
            firstMatchDeathSec = d.game_time_s;
          }
          if (p.team !== me.team && d.killer_player_slot === me.player_slot) {
            const x = d.death_pos?.x ?? 0;
            const y = d.death_pos?.y ?? 0;
            const kx = d.killer_pos?.x ?? null;
            const ky = d.killer_pos?.y ?? null;
            const dist =
              kx !== null && ky !== null
                ? Math.hypot(x - kx, y - ky)
                : 0;
            victimAccIds.add(p.account_id);
            myKills.push({
              timeSec: d.game_time_s,
              victimHeroId: p.hero_id,
              victimAccountId: p.account_id,
              ttk: d.time_to_kill_s || 0,
              x,
              y,
              kx,
              ky,
              dist,
            });
          }
        }
      }

      myKills.sort((a, b) => a.timeSec - b.timeSec);
      if (myKills.length > 0) {
        extractedPerMatch.push({
          summary,
          meta,
          myKills,
          firstMatchDeathSec,
        });
      }
    }

    const steamMap = await fetchSteamProfiles(Array.from(victimAccIds));
    const moments: PersonalHighlightMoment[] = [];

    for (const { summary, meta, myKills, firstMatchDeathSec } of extractedPerMatch) {
      const won =
        (meta.match_info.players.find((p) => p.account_id === accountId)?.team ??
          summary.player_team) === meta.match_info.winning_team;

      // A) Detect Multi-Kills (kills chained within <= 24s gap)
      const usedInMulti = new Set<number>();
      let idx = 0;
      while (idx < myKills.length) {
        const chain = [myKills[idx]];
        let j = idx + 1;
        while (
          j < myKills.length &&
          myKills[j].timeSec - chain[chain.length - 1].timeSec <= 24
        ) {
          chain.push(myKills[j]);
          j++;
        }
        if (chain.length >= 2) {
          for (let k = idx; k < j; k++) usedInMulti.add(k);
          const count = chain.length;
          const labelEn =
            count >= 4
              ? "ULTRA KILL"
              : count === 3
                ? "TRIPLE KILL"
                : "DOUBLE KILL";
          const labelRu =
            count >= 4
              ? "УЛЬТРА-КИЛЛ (4+ фрага)"
              : count === 3
                ? "ТРИПЛ-КИЛЛ (3 фрага подряд)"
                : "ДАБЛ-КИЛЛ (2 фрага подряд)";
          const spanSec = Math.max(
            1,
            chain[chain.length - 1].timeSec - chain[0].timeSec
          );
          const vNames = chain.map(
            (c) =>
              steamMap[c.victimAccountId]?.personaname ||
              `#${c.victimAccountId}`
          );
          const clipStartSec = Math.max(0, chain[0].timeSec - 8);
          const clipEndSec = chain[chain.length - 1].timeSec + 10;
          moments.push({
            id: `${summary.match_id}-multi-${chain[0].timeSec}`,
            kind: "multikill",
            matchId: summary.match_id,
            matchStartTime: summary.start_time,
            won,
            myHeroId: summary.hero_id,
            victimHeroIds: chain.map((c) => c.victimHeroId),
            victimNames: vNames,
            timeSec: chain[0].timeSec,
            clipStartSec,
            clipEndSec,
            sourceTick: clipStartSec * 64,
            demoUrl: demoUrlMap.get(summary.match_id) ?? null,
            titleRu: labelRu,
            titleEn: labelEn,
            subtitleRu: `Минус ${count} за ${spanSec} сек (${vNames.join(", ")})`,
            subtitleEn: `${count} kills in ${spanSec}s (${vNames.join(", ")})`,
            x: chain[0].x,
            y: chain[0].y,
            kx: chain[0].kx,
            ky: chain[0].ky,
            priority: 100 + count * 20,
          });
          idx = j;
        } else {
          idx++;
        }
      }

      // B) Detect First Blood, Fast Burst Assassinations (<= 6.5s TTK), and Long-Range Picks (>= 1400 units)
      for (let k = 0; k < myKills.length; k++) {
        const kill = myKills[k];
        const vName =
          steamMap[kill.victimAccountId]?.personaname ||
          `#${kill.victimAccountId}`;

        const clipStartSec = Math.max(0, kill.timeSec - 8);
        const clipEndSec = kill.timeSec + 10;
        const demoUrl = demoUrlMap.get(summary.match_id) ?? null;

        if (kill.timeSec === firstMatchDeathSec) {
          moments.push({
            id: `${summary.match_id}-fb-${kill.timeSec}`,
            kind: "first_blood",
            matchId: summary.match_id,
            matchStartTime: summary.start_time,
            won,
            myHeroId: summary.hero_id,
            victimHeroIds: [kill.victimHeroId],
            victimNames: [vName],
            timeSec: kill.timeSec,
            clipStartSec,
            clipEndSec,
            sourceTick: clipStartSec * 64,
            demoUrl,
            titleRu: "FIRST BLOOD (Первая кровь)",
            titleEn: "FIRST BLOOD",
            subtitleRu: `Открыл счёт матча, забрав ${vName}`,
            subtitleEn: `Opened the match by eliminating ${vName}`,
            x: kill.x,
            y: kill.y,
            kx: kill.kx,
            ky: kill.ky,
            priority: 95,
          });
          continue;
        }

        if (!usedInMulti.has(k) && kill.ttk > 0.3 && kill.ttk <= 6.5) {
          moments.push({
            id: `${summary.match_id}-burst-${kill.timeSec}`,
            kind: "fast_burst",
            matchId: summary.match_id,
            matchStartTime: summary.start_time,
            won,
            myHeroId: summary.hero_id,
            victimHeroIds: [kill.victimHeroId],
            victimNames: [vName],
            timeSec: kill.timeSec,
            clipStartSec,
            clipEndSec,
            sourceTick: clipStartSec * 64,
            demoUrl,
            titleRu: `Быстрый ваншот за ${kill.ttk.toFixed(1)} сек`,
            titleEn: `Fast Burst Kill (${kill.ttk.toFixed(1)}s TTK)`,
            subtitleRu: `Мгновенно стёр ${vName} за один прокаст`,
            subtitleEn: `Deleted ${vName} in ${kill.ttk.toFixed(1)} seconds`,
            x: kill.x,
            y: kill.y,
            kx: kill.kx,
            ky: kill.ky,
            priority: Math.round(88 - kill.ttk),
          });
          continue;
        }

        if (!usedInMulti.has(k) && kill.dist >= 1350) {
          const meters = Math.round(kill.dist / 39.37); // Source units -> meters approx
          moments.push({
            id: `${summary.match_id}-snipe-${kill.timeSec}`,
            kind: "long_range",
            matchId: summary.match_id,
            matchStartTime: summary.start_time,
            won,
            myHeroId: summary.hero_id,
            victimHeroIds: [kill.victimHeroId],
            victimNames: [vName],
            timeSec: kill.timeSec,
            clipStartSec,
            clipEndSec,
            sourceTick: clipStartSec * 64,
            demoUrl,
            titleRu: `Дальний фраг (~${meters} м)`,
            titleEn: `Long-Range Pick (~${meters}m)`,
            subtitleRu: `Достал ${vName} с большой дистанции`,
            subtitleEn: `Sniped ${vName} from ~${meters}m away`,
            x: kill.x,
            y: kill.y,
            kx: kill.kx,
            ky: kill.ky,
            priority: 75,
          });
        }
      }
    }

    moments.sort((a, b) => b.priority - a.priority || b.matchId - a.matchId);

    return NextResponse.json({
      accountId,
      playerName:
        steamMap[accountId]?.personaname || `Player #${accountId}`,
      playerAvatar:
        steamMap[accountId]?.avatarfull ||
        steamMap[accountId]?.avatarmedium ||
        "",
      scannedMatches: extractedPerMatch.length,
      moments: moments.slice(0, 24),
      records,
    });
  } catch (err) {
    console.error("highlights api error:", err);
    return NextResponse.json(
      { error: "Failed to scan personal highlights" },
      { status: 502 }
    );
  }
}
