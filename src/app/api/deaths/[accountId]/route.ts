import { NextRequest, NextResponse } from "next/server";
import {
  fetchMatchMetadata,
  fetchPlayerMatchHistory,
  normalizeSteamAccountId,
} from "@/lib/deadlock-api";

export interface AggregatedDeathPoint {
  id: string;
  matchId: number;
  myHeroId: number;
  killerHeroId: number | null;
  minute: number;
  timeSec: number;
  ttk: number;
  // Normalized so Team 0 (bottom) = your base, Top = enemy base
  x: number;
  y: number;
  phase: "early" | "mid" | "late";
  zone: "own_half" | "mid_river" | "enemy_half";
}

export interface DeathPatternsPayload {
  accountId: number;
  matchesScanned: number;
  totalDeaths: number;
  avgDeathsPerMatch: number;
  avgTtkSec: number;
  burstDeathsPct: number; // TTK <= 5s
  phases: {
    early: { count: number; pct: number }; // 0-10m
    mid: { count: number; pct: number }; // 10-22m
    late: { count: number; pct: number }; // 22m+
  };
  zones: {
    ownHalf: { count: number; pct: number };
    midRiver: { count: number; pct: number };
    enemyHalf: { count: number; pct: number };
  };
  topKillers: Array<{
    heroId: number;
    kills: number;
  }>;
  primaryPattern: {
    id: string;
    titleRu: string;
    titleEn: string;
    detailRu: string;
    detailEn: string;
    fixRu: string;
    fixEn: string;
  };
  points: AggregatedDeathPoint[];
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
    const last10 = [...history]
      .sort((a, b) => b.start_time - a.start_time)
      .slice(0, 10);

    const metas = await Promise.all(
      last10.map((m) => fetchMatchMetadata(m.match_id))
    );

    const points: AggregatedDeathPoint[] = [];
    const killerCounts = new Map<number, number>();
    let matchesScanned = 0;
    let ttkSum = 0;
    let ttkCount = 0;
    let burstCount = 0;

    for (let i = 0; i < last10.length; i++) {
      const summary = last10[i];
      const meta = metas[i];
      if (!meta?.match_info?.players?.length) continue;

      const me = meta.match_info.players.find(
        (p) => p.account_id === accountId
      );
      if (!me) continue;

      matchesScanned++;
      const slotMap = new Map(
        meta.match_info.players.map((p) => [p.player_slot, p])
      );
      // Team 0 spawns bottom (negative y), Team 1 spawns top (positive y).
      // Flip both x & y for Team 1 so bottom = ALWAYS your base, top = ALWAYS enemy base!
      const flip = me.team === 1 ? -1 : 1;

      for (let dIdx = 0; dIdx < (me.death_details ?? []).length; dIdx++) {
        const d = me.death_details![dIdx];
        const nx = (d.death_pos?.x ?? 0) * flip;
        const ny = (d.death_pos?.y ?? 0) * flip;
        const t = d.game_time_s || 0;
        const ttk = d.time_to_kill_s || 0;

        const phase: AggregatedDeathPoint["phase"] =
          t <= 600 ? "early" : t <= 1320 ? "mid" : "late";
        const zone: AggregatedDeathPoint["zone"] =
          ny > 1400 ? "enemy_half" : ny < -1400 ? "own_half" : "mid_river";

        const killer = slotMap.get(d.killer_player_slot);
        if (killer && killer.team !== me.team) {
          killerCounts.set(
            killer.hero_id,
            (killerCounts.get(killer.hero_id) ?? 0) + 1
          );
        }

        if (ttk > 0) {
          ttkSum += ttk;
          ttkCount++;
          if (ttk <= 5.5) burstCount++;
        }

        points.push({
          id: `${summary.match_id}-d-${dIdx}`,
          matchId: summary.match_id,
          myHeroId: me.hero_id,
          killerHeroId: killer?.hero_id ?? null,
          minute: Math.round((t / 60) * 10) / 10,
          timeSec: t,
          ttk: Math.round(ttk * 10) / 10,
          x: nx,
          y: ny,
          phase,
          zone,
        });
      }
    }

    const total = points.length;
    const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

    const earlyC = points.filter((p) => p.phase === "early").length;
    const midC = points.filter((p) => p.phase === "mid").length;
    const lateC = points.filter((p) => p.phase === "late").length;

    const ownC = points.filter((p) => p.zone === "own_half").length;
    const riverC = points.filter((p) => p.zone === "mid_river").length;
    const enemyC = points.filter((p) => p.zone === "enemy_half").length;

    const avgDeaths =
      matchesScanned > 0
        ? Math.round((total / matchesScanned) * 10) / 10
        : 0;
    const avgTtk =
      ttkCount > 0 ? Math.round((ttkSum / ttkCount) * 10) / 10 : 0;
    const burstPct = ttkCount > 0 ? Math.round((burstCount / ttkCount) * 100) : 0;

    const topKillers = Array.from(killerCounts.entries())
      .map(([heroId, kills]) => ({ heroId, kills }))
      .sort((a, b) => b.kills - a.kills)
      .slice(0, 5);

    // Determine primary actionable death pattern
    let primaryPattern: DeathPatternsPayload["primaryPattern"];
    if (pct(enemyC) >= 42) {
      primaryPattern = {
        id: "overextending",
        titleRu: `Глубокий оверэкстенд на вражеской половине (${pct(enemyC)}% смертей)`,
        titleEn: `Overextending on Enemy Half (${pct(enemyC)}% of deaths)`,
        detailRu: `${enemyC} из ${total} твоих смертей за последние ${matchesScanned} игр случились за рекой, на территории врага.`,
        detailEn: `${enemyC} of your ${total} deaths over the last ${matchesScanned} games happened deep on the enemy side of the map.`,
        fixRu: "Перед заходом за реку проверяй миникарту: если ≥3 врагов не видно — не пушь следующую волну в одиночку.",
        fixEn: "Check the minimap before crossing river: if 3+ enemies are missing, back off after pushing the wave.",
      };
    } else if (pct(earlyC) >= 34) {
      primaryPattern = {
        id: "early-laning",
        titleRu: `Слишком много ранних смертей на лайне (${pct(earlyC)}% до 10-й мин)`,
        titleEn: `High Early Laning Deaths (${pct(earlyC)}% before 10m)`,
        detailRu: `${earlyC} смертей до 10:00 за последние ${matchesScanned} матчей — это отдаёт врагу ранний перевес по душам и темпу.`,
        detailEn: `${earlyC} deaths before 10:00 across your last ${matchesScanned} games — feeding early lane snowball.`,
        fixRu: "Играй от укрытия, не ныряй под вражеского Guardian без полного понимания кулдаунов врага и бери ранний слот на реген (Extra Regen / Restorative Shot).",
        fixEn: "Play tighter cover, avoid diving Guardians early, and grab an early lane sustain item (Extra Regen / Restorative Shot).",
      };
    } else if (burstPct >= 35) {
      primaryPattern = {
        id: "instant-burst",
        titleRu: `Быстрое стирание за прокаст (${burstPct}% смертей быстрее 5.5 сек)`,
        titleEn: `Deleted by Fast Burst (${burstPct}% deaths under 5.5s TTK)`,
        detailRu: `В ${burstPct}% случаев враги убивают тебя почти мгновенно (средний TTK: ${avgTtk} сек) — не хватает защитных слотов или ты заходишь первым под фокус.`,
        detailEn: `In ${burstPct}% of deaths you get burst down under 5.5s (avg TTK ${avgTtk}s) — missing defensive items or getting caught first.`,
        fixRu: "Покупай профильную броню (Bullet/Spirit Armor, Debuff Remover, Reactive Barrier) уже на 2–3 ключевом слоте, а не в самом конце игры.",
        fixEn: "Buy defensive counter-items (Bullet/Spirit Armor, Debuff Remover, Reactive Barrier) by mid-game instead of greedily stacking damage.",
      };
    } else if (pct(lateC) >= 38) {
      primaryPattern = {
        id: "late-game-deaths",
        titleRu: `Дорогие смерти в лейте (${pct(lateC)}% после 22-й минуты)`,
        titleEn: `Costly Late-Game Deaths (${pct(lateC)}% after 22m)`,
        detailRu: `${lateC} из ${total} смертей приходятся на позднюю стадию, где длинный таймер возрождения напрямую стоит Mid-Boss или базы.`,
        detailEn: `${lateC} of ${total} deaths happen in late game where long respawn timers directly cost Mid-Boss or base.`,
        fixRu: "После 22-й минуты не фарми открытые сайд-линии в одиночку — двигайся связкой с командой и держи защитный актив (Ethereal Shift / Unstoppable / Metal Skin).",
        fixEn: "After 22m, stop solo-pushing dark side lanes — move with your team and hold a defensive active.",
      };
    } else {
      primaryPattern = {
        id: "balanced-mid",
        titleRu: `Основные смерти в стычках мидгейма (${pct(midC)}% на 10–22 мин)`,
        titleEn: `Mid-Game Skirmish Deaths (${pct(midC)}% during 10–22m)`,
        detailRu: `В среднем ${avgDeaths} смертей за матч (средний TTK ${avgTtk} сек). Большинство смертей происходит в борьбе за реку, урну и Волкеров.`,
        detailEn: `Averaging ${avgDeaths} deaths/match (avg TTK ${avgTtk}s). Most deaths happen contesting mid-game river, Urn, and Walkers.`,
        fixRu: "Не заходи в драку за Урну или Волкера в меньшинстве — дождись подхода команды и сохраняй 1 деление стамины на отход.",
        fixEn: "Avoid contesting Urn or Walkers outnumbered — wait for teammates and keep 1 stamina bar for disengage.",
      };
    }

    const payload: DeathPatternsPayload = {
      accountId,
      matchesScanned,
      totalDeaths: total,
      avgDeathsPerMatch: avgDeaths,
      avgTtkSec: avgTtk,
      burstDeathsPct: burstPct,
      phases: {
        early: { count: earlyC, pct: pct(earlyC) },
        mid: { count: midC, pct: pct(midC) },
        late: { count: lateC, pct: pct(lateC) },
      },
      zones: {
        ownHalf: { count: ownC, pct: pct(ownC) },
        midRiver: { count: riverC, pct: pct(riverC) },
        enemyHalf: { count: enemyC, pct: pct(enemyC) },
      },
      topKillers,
      primaryPattern,
      points,
    };

    return NextResponse.json(payload);
  } catch (err) {
    console.error("deaths pattern api error:", err);
    return NextResponse.json(
      { error: "Failed to analyze 10-game death patterns" },
      { status: 502 }
    );
  }
}
