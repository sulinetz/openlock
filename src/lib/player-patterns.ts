import type { PlayerHeroStatRow, PlayerMatchSummary } from "./deadlock-api";
import { getHero } from "./heroes";

export type PatternTone = "good" | "neutral" | "bad";

export interface BehaviorPattern {
  id: string;
  tone: PatternTone;
  labelRu: string;
  labelEn: string;
  detailRu: string;
  detailEn: string;
  fixRu?: string;
  fixEn?: string;
}

export function detectBehaviorPatterns(
  matches: PlayerMatchSummary[],
  heroStats: PlayerHeroStatRow[] = []
): BehaviorPattern[] {
  if (matches.length < 3) return [];

  const patterns: BehaviorPattern[] = [];
  const recent20 = matches.slice(0, 20);
  const count = recent20.length;

  const avgSpm =
    recent20.reduce(
      (a, m) => a + m.net_worth / Math.max(m.match_duration_s / 60, 1),
      0
    ) / count;
  const avgDeaths =
    recent20.reduce((a, m) => a + m.player_deaths, 0) / count;
  const avgKills =
    recent20.reduce((a, m) => a + m.player_kills, 0) / count;
  const avgAssists =
    recent20.reduce((a, m) => a + m.player_assists, 0) / count;
  const avgKda =
    recent20.reduce(
      (a, m) =>
        a + (m.player_kills + m.player_assists) / Math.max(m.player_deaths, 1),
      0
    ) / count;
  const avgLhpm =
    recent20.reduce(
      (a, m) => a + m.last_hits / Math.max(m.match_duration_s / 60, 1),
      0
    ) / count;
  const avgDurationMin =
    recent20.reduce((a, m) => a + m.match_duration_s / 60, 0) / count;

  // 1. Hot Streak / Cold Streak
  const latestWon = matches[0].player_team === matches[0].match_result;
  let streak = 0;
  for (const m of matches) {
    if ((m.player_team === m.match_result) === latestWon) streak++;
    else break;
  }
  if (latestWon && streak >= 3) {
    patterns.push({
      id: "hot-streak",
      tone: "good",
      labelRu: `🔥 В ударе (${streak}W подряд)`,
      labelEn: `🔥 Hot Streak (${streak}W)`,
      detailRu: `Серия из ${streak} побед подряд — отличная текущая форма.`,
      detailEn: `Currently on a ${streak}-game win streak.`,
    });
  } else if (!latestWon && streak >= 3) {
    patterns.push({
      id: "cold-streak",
      tone: "bad",
      labelRu: `❄️ Лузстрик (${streak}L подряд)`,
      labelEn: `❄️ Cold Streak (${streak}L)`,
      detailRu: `Серия из ${streak} поражений подряд — высокий риск тильта.`,
      detailEn: `Currently on a ${streak}-game loss streak — high tilt risk.`,
      fixRu: "Сделай перерыв на 30 минут или смени героя перед следующей каткой.",
      fixEn: "Take a short break or reset on your highest-winrate comfort hero.",
    });
  }

  // 2. Survivability (Unkillable vs Vulnerable)
  if (avgDeaths <= 4.8) {
    patterns.push({
      id: "unkillable",
      tone: "good",
      labelRu: "🛡️ Неубиваемый",
      labelEn: "🛡️ Unkillable",
      detailRu: `Всего ${avgDeaths.toFixed(1)} смертей в среднем за матч — отличная позиционка.`,
      detailEn: `Only ${avgDeaths.toFixed(1)} deaths/match average — disciplined positioning.`,
    });
  } else if (avgDeaths >= 7.2) {
    patterns.push({
      id: "vulnerable",
      tone: "bad",
      labelRu: "💀 Часто умирает",
      labelEn: "💀 Vulnerable",
      detailRu: `${avgDeaths.toFixed(1)} смертей/матч — слишком много отданных душ и темпа.`,
      detailEn: `${avgDeaths.toFixed(1)} deaths/match average — giving away too many free kills.`,
      fixRu: "Сохраняй 1–2 деления стамины для отхода и раньше покупай защитный слот.",
      fixEn: "Hold 1–2 stamina bars for disengage and buy defensive armor earlier.",
    });
  }

  // 3. Soul Economy (Soul Machine vs Low Farm)
  if (avgSpm >= 1250) {
    patterns.push({
      id: "soul-machine",
      tone: "good",
      labelRu: "💰 Машина фарма",
      labelEn: "💰 Soul Machine",
      detailRu: `${Math.round(avgSpm)} душ/мин в среднем — стабильное экономическое преимущество.`,
      detailEn: `Averaging ${Math.round(avgSpm)} souls/min — consistently ahead in net worth.`,
    });
  } else if (avgSpm < 920) {
    patterns.push({
      id: "low-farm",
      tone: "bad",
      labelRu: "📉 Проседает фарм",
      labelEn: "📉 Low Farm",
      detailRu: `${Math.round(avgSpm)} душ/мин — отставание по таймингам ключевых предметов.`,
      detailEn: `Averaging ${Math.round(avgSpm)} souls/min — delaying core item spikes.`,
      fixRu: "Забирай нейтральные лагеря и ящики при каждой смене линии после 8:00.",
      fixEn: "Clear neutral camps and boxes on every rotation after 8:00.",
    });
  }

  // 4. KDA / Impact
  if (avgKda >= 4.0) {
    patterns.push({
      id: "kda-god",
      tone: "good",
      labelRu: "⚔️ Высокий импакт (KDA)",
      labelEn: "⚔️ High KDA Impact",
      detailRu: `Средний KDA ${avgKda.toFixed(2)} за последние ${count} игр.`,
      detailEn: `Averaging ${avgKda.toFixed(2)} KDA across the last ${count} matches.`,
    });
  }

  // 5. Assist Machine / Team Player
  if (avgAssists >= avgKills * 1.55 && avgAssists >= 7.5) {
    patterns.push({
      id: "team-player",
      tone: "neutral",
      labelRu: "🤝 Командный игрок",
      labelEn: "🤝 Team Player",
      detailRu: `В среднем ${avgAssists.toFixed(1)} ассистов vs ${avgKills.toFixed(1)} киллов — активно играет на команду.`,
      detailEn: `Averages ${avgAssists.toFixed(1)} assists vs ${avgKills.toFixed(1)} kills — strong setup & utility.`,
    });
  } else if (avgKills >= 7.5 && avgDeaths >= 6.0) {
    patterns.push({
      id: "brawler",
      tone: "neutral",
      labelRu: "🥊 Агрессивный боец",
      labelEn: "🥊 Constant Brawler",
      detailRu: `${avgKills.toFixed(1)} киллов и ${avgDeaths.toFixed(1)} смертей — любит рискованные драки.`,
      detailEn: `${avgKills.toFixed(1)} kills & ${avgDeaths.toFixed(1)} deaths — thrives on aggressive skirmishes.`,
    });
  }

  // 6. Hero Pool: OTP / Main vs Flex Pick
  const uniqueRecentHeroes = new Set(recent20.map((m) => m.hero_id)).size;
  const topHero = heroStats[0];
  if (topHero && topHero.matches_played >= 35) {
    const h = getHero(topHero.hero_id);
    const wr = Math.round(
      (topHero.wins / Math.max(topHero.matches_played, 1)) * 100
    );
    patterns.push({
      id: "otp-main",
      tone: wr >= 50 ? "good" : "neutral",
      labelRu: `🎯 Мейнер ${h.name}`,
      labelEn: `🎯 ${h.name} Main`,
      detailRu: `${topHero.matches_played} матчей на ${h.name} (${wr}% WR).`,
      detailEn: `${topHero.matches_played} career matches on ${h.name} (${wr}% WR).`,
    });
  }
  if (uniqueRecentHeroes >= 9) {
    patterns.push({
      id: "flex-pool",
      tone: "neutral",
      labelRu: `🎲 Универсал (${uniqueRecentHeroes} героев)`,
      labelEn: `🎲 Flex Pool (${uniqueRecentHeroes} heroes)`,
      detailRu: `Сыграно на ${uniqueRecentHeroes} разных героях за последние ${count} матчей.`,
      detailEn: `Played ${uniqueRecentHeroes} different heroes in the last ${count} games.`,
    });
  }

  // 7. Laning CS
  if (avgLhpm >= 5.6) {
    patterns.push({
      id: "cs-master",
      tone: "good",
      labelRu: "🌾 Мастер добиваний",
      labelEn: "🌾 CS Master",
      detailRu: `${avgLhpm.toFixed(1)} добиваний крипов в минуту — сильный лайнинг.`,
      detailEn: `Averaging ${avgLhpm.toFixed(1)} last hits/min — dominant laning.`,
    });
  } else if (avgLhpm < 3.6) {
    patterns.push({
      id: "missed-cs",
      tone: "bad",
      labelRu: "🧱 Пропускает крипов",
      labelEn: "🧱 Low Last-Hits",
      detailRu: `Всего ${avgLhpm.toFixed(1)} добиваний/мин — теряешь бесплатные души на линии.`,
      detailEn: `Only ${avgLhpm.toFixed(1)} last hits/min — leaving free lane souls behind.`,
      fixRu: "Первые 8 минут фокусируйся на добивании крипов и подтверждении сфер душ.",
      fixEn: "Focus on securing lane creeps & soul orbs during the first 8 minutes.",
    });
  }

  // 8. Early Closer vs Late-Game Monster / Throw
  const shortGames = matches.filter((m) => m.match_duration_s < 28 * 60);
  if (shortGames.length >= 5) {
    const shortWr =
      (shortGames.filter((m) => m.player_team === m.match_result).length /
        shortGames.length) *
      100;
    if (shortWr >= 60) {
      patterns.push({
        id: "early-closer",
        tone: "good",
        labelRu: "⚡ Спринтер (<28 мин)",
        labelEn: "⚡ Early Closer",
        detailRu: `${Math.round(shortWr)}% винрейт в быстрых играх до 28 минут (${shortGames.length} игр).`,
        detailEn: `${Math.round(shortWr)}% winrate in fast games under 28 minutes.`,
      });
    }
  }

  const lateGames = matches.filter((m) => m.match_duration_s >= 35 * 60);
  if (lateGames.length >= 4) {
    const lateWr =
      (lateGames.filter((m) => m.player_team === m.match_result).length /
        lateGames.length) *
      100;
    if (lateWr >= 60) {
      patterns.push({
        id: "late-monster",
        tone: "good",
        labelRu: "👑 Лейт-босс (35+ мин)",
        labelEn: "👑 Late-Game Monster",
        detailRu: `${Math.round(lateWr)}% винрейт в затяжных матчах 35+ минут.`,
        detailEn: `${Math.round(lateWr)}% winrate in late-game matches (35m+).`,
      });
    } else if (lateWr <= 38) {
      patterns.push({
        id: "late-throw",
        tone: "bad",
        labelRu: "⏳ Слабый лейт",
        labelEn: "⏳ Late-Game Struggles",
        detailRu: `Всего ${Math.round(lateWr)}% винрейт в матчах длиннее 35 минут.`,
        detailEn: `Only ${Math.round(lateWr)}% winrate in matches lasting 35+ minutes.`,
        fixRu: "В лейте не ходи один без вижена и играй строго от Mid-Boss и выкупов.",
        fixEn: "In late game, group around Mid-Boss and avoid solo deaths with long timers.",
      });
    }
  }

  // 9. Session Tilt / Tilt-Proof
  const chronoAll = [...matches].sort((a, b) => a.start_time - b.start_time);
  let sessIdx = 0;
  let prevEnd = 0;
  let freshW = 0,
    freshT = 0,
    longW = 0,
    longT = 0;
  for (const m of chronoAll) {
    sessIdx = prevEnd > 0 && m.start_time - prevEnd <= 90 * 60 ? sessIdx + 1 : 1;
    prevEnd = m.start_time + m.match_duration_s;
    const w = m.player_team === m.match_result;
    if (sessIdx <= 2) {
      freshT++;
      if (w) freshW++;
    } else {
      longT++;
      if (w) longW++;
    }
  }
  if (freshT >= 3 && longT >= 3) {
    const fWr = (freshW / freshT) * 100;
    const lWr = (longW / longT) * 100;
    if (fWr - lWr >= 14) {
      patterns.push({
        id: "session-tilt",
        tone: "bad",
        labelRu: "😤 Усталость в сессии",
        labelEn: "😤 Session Tilt",
        detailRu: `После 2 игр подряд винрейт падает с ${Math.round(fWr)}% до ${Math.round(lWr)}%.`,
        detailEn: `Winrate drops from ${Math.round(fWr)}% to ${Math.round(lWr)}% after 2 games in a row.`,
        fixRu: "Играй короткими сессиями по 2 матча с паузой.",
        fixEn: "Play in focused 2-game blocks with short breaks.",
      });
    } else if (lWr >= 55) {
      patterns.push({
        id: "tilt-proof",
        tone: "good",
        labelRu: "🧊 Железные нервы",
        labelEn: "🧊 Tilt-Proof",
        detailRu: `Держит ${Math.round(lWr)}% винрейт даже в длинных сессиях (3+ игры подряд).`,
        detailEn: `Holds ${Math.round(lWr)}% winrate even in 3+ game marathon sessions.`,
      });
    }
  }

  // 10. Fast-paced games trait
  if (avgDurationMin < 26 && patterns.length < 7) {
    patterns.push({
      id: "fast-tempo",
      tone: "neutral",
      labelRu: `⏱️ Быстрый темп (~${Math.round(avgDurationMin)} мин)`,
      labelEn: `⏱️ Fast Tempo (~${Math.round(avgDurationMin)}m)`,
      detailRu: `Средняя длительность твоих матчей — ${Math.round(avgDurationMin)} минут.`,
      detailEn: `Average match duration is ${Math.round(avgDurationMin)} minutes.`,
    });
  }

  // Sort: good -> neutral -> bad
  const order: Record<PatternTone, number> = { good: 0, neutral: 1, bad: 2 };
  return patterns.sort((a, b) => order[a.tone] - order[b.tone]);
}
