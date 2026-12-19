import type { HeroStatRow, PlayerHeroStatRow } from "./deadlock-api";
import type { TrafficLight } from "./coach-engine";
import { getHero } from "./heroes";

export interface HeroMetricComparison {
  id: "souls" | "damage" | "deaths" | "lasthits" | "objectives";
  labelRu: string;
  labelEn: string;
  playerVal: string;
  oracleVal: string;
  diffPct: number; // positive = better than benchmark
  light: TrafficLight;
  adviceRu: string;
  adviceEn: string;
}

export interface HeroMasteryReport {
  heroId: number;
  heroName: string;
  matchesPlayed: number;
  winrate: number;
  oracleWinrate: number;
  grade: "S" | "A" | "B" | "C" | "D";
  score: number;
  metrics: HeroMetricComparison[];
  weaknesses: HeroMetricComparison[];
  strengths: HeroMetricComparison[];
}

export function evaluateHeroMastery(
  playerHero: PlayerHeroStatRow,
  oracleHero: HeroStatRow | undefined,
  heroId: number
): HeroMasteryReport {
  const hero = getHero(heroId);
  const AVG_MATCH_MIN = 32;
  const bMatches = Math.max(oracleHero?.matches || 1, 1);

  const oracleWr = oracleHero ? (oracleHero.wins / bMatches) * 100 : 50;
  const oracleSpm = oracleHero
    ? oracleHero.total_net_worth / bMatches / AVG_MATCH_MIN
    : 1150;
  const oracleDpm = oracleHero
    ? oracleHero.total_player_damage / bMatches / AVG_MATCH_MIN
    : 950;
  const oracleDeathsPerMatch = oracleHero
    ? oracleHero.total_deaths / bMatches
    : 5.8;
  const oracleLhpm = oracleHero
    ? oracleHero.total_last_hits / bMatches / AVG_MATCH_MIN
    : 5.2;
  const oracleBossPerMatch = oracleHero
    ? oracleHero.total_boss_damage / bMatches
    : 8500;

  const pMatches = Math.max(playerHero.matches_played, 1);
  const pWr = (playerHero.wins / pMatches) * 100;
  const pSpm = playerHero.networth_per_min;
  const pDpm = playerHero.damage_per_min;
  const pDeathsPerMatch = playerHero.deaths / pMatches;
  const pLhpm = playerHero.last_hits_per_min;
  const pBossPerMatch = playerHero.total_boss_damage / pMatches;

  const metrics: HeroMetricComparison[] = [];

  // 1. Souls / min
  const spmDiff = ((pSpm - oracleSpm) / Math.max(oracleSpm, 1)) * 100;
  const spmLight: TrafficLight =
    spmDiff >= -3 ? "green" : spmDiff >= -14 ? "yellow" : "red";
  metrics.push({
    id: "souls",
    labelRu: "Фарм душ в минуту",
    labelEn: "Souls per Minute",
    playerVal: `${Math.round(pSpm)}`,
    oracleVal: `${Math.round(oracleSpm)}`,
    diffPct: Math.round(spmDiff),
    light: spmLight,
    adviceRu:
      spmLight === "green"
        ? `Твой темп фарма на ${hero.name} соответствует уровню Oracle+.`
        : `Отставание ${Math.abs(Math.round(spmDiff))}% по душам/мин на ${hero.name} — зачищай нейтральные кемпы и коробки при каждой смене линии после 8-й минуты.`,
    adviceEn:
      spmLight === "green"
        ? `Your soul farming pace on ${hero.name} matches Oracle+ benchmarks.`
        : `You trail Oracle+ ${hero.name} players by ${Math.abs(Math.round(spmDiff))}% in souls/min — weave neutral camps & boxes into every post-8m rotation.`,
  });

  // 2. Hero Damage / min
  const dpmDiff = ((pDpm - oracleDpm) / Math.max(oracleDpm, 1)) * 100;
  const dpmLight: TrafficLight =
    dpmDiff >= -4 ? "green" : dpmDiff >= -18 ? "yellow" : "red";
  metrics.push({
    id: "damage",
    labelRu: "Урон по героям / мин",
    labelEn: "Hero Damage / min",
    playerVal: `${Math.round(pDpm)}`,
    oracleVal: `${Math.round(oracleDpm)}`,
    diffPct: Math.round(dpmDiff),
    light: dpmLight,
    adviceRu:
      dpmLight === "green"
        ? `Отличная реализация боевого потенциала ${hero.name} в драках.`
        : `На ${hero.name} ты наносишь на ${Math.abs(Math.round(dpmDiff))}% меньше урона/мин, чем Oracle+. Активнее подключайся к дракам сразу после покупки ключевого слота (12–16 мин).`,
    adviceEn:
      dpmLight === "green"
        ? `Strong combat damage output on ${hero.name}.`
        : `Your hero damage/min on ${hero.name} is ${Math.abs(Math.round(dpmDiff))}% below Oracle+. Force skirmishes immediately on your core item power spikes.`,
  });

  // 3. Deaths / match (lower is better -> invert diffPct so positive = better)
  const deathBetterPct =
    ((oracleDeathsPerMatch - pDeathsPerMatch) /
      Math.max(oracleDeathsPerMatch, 1)) *
    100;
  const deathLight: TrafficLight =
    deathBetterPct >= -2 ? "green" : deathBetterPct >= -18 ? "yellow" : "red";
  metrics.push({
    id: "deaths",
    labelRu: "Смертей за матч",
    labelEn: "Deaths per Match",
    playerVal: pDeathsPerMatch.toFixed(1),
    oracleVal: oracleDeathsPerMatch.toFixed(1),
    diffPct: Math.round(deathBetterPct),
    light: deathLight,
    adviceRu:
      deathLight === "green"
        ? `Грамотная позиционка и выживаемость на ${hero.name}.`
        : `Лишние смерти (${pDeathsPerMatch.toFixed(1)} при норме ${oracleDeathsPerMatch.toFixed(1)} на ${hero.name}). Сохраняй эскейп/стамину и раньше бери защитный слот по пику врага.`,
    adviceEn:
      deathLight === "green"
        ? `Disciplined positioning and survivability on ${hero.name}.`
        : `Averaging ${pDeathsPerMatch.toFixed(1)} deaths vs ${oracleDeathsPerMatch.toFixed(1)} Oracle+ norm on ${hero.name}. Hold escape stamina and buy defensive counters earlier.`,
  });

  // 4. Last Hits / min
  const lhDiff = ((pLhpm - oracleLhpm) / Math.max(oracleLhpm, 1)) * 100;
  const lhLight: TrafficLight =
    lhDiff >= -4 ? "green" : lhDiff >= -18 ? "yellow" : "red";
  metrics.push({
    id: "lasthits",
    labelRu: "Добивание крипов / мин",
    labelEn: "Last Hits / min",
    playerVal: pLhpm.toFixed(1),
    oracleVal: oracleLhpm.toFixed(1),
    diffPct: Math.round(lhDiff),
    light: lhLight,
    adviceRu:
      lhLight === "green"
        ? `Уверенный контроль крипов и сфер душ на ${hero.name}.`
        : `Проседание по крипам (${pLhpm.toFixed(1)} vs ${oracleLhpm.toFixed(1)}/мин). На первых 8 минутах ставь приоритет на добивание и подтверждение душ, а не на пустой харасс.`,
    adviceEn:
      lhLight === "green"
        ? `Solid creep and soul orb control on ${hero.name}.`
        : `Trailing in last hits (${pLhpm.toFixed(1)} vs ${oracleLhpm.toFixed(1)}/min). Focus on securing orbs in the first 8 minutes over low-value poke.`,
  });

  // 5. Objective Damage / match
  const objDiff =
    ((pBossPerMatch - oracleBossPerMatch) / Math.max(oracleBossPerMatch, 1)) *
    100;
  const objLight: TrafficLight =
    objDiff >= -8 ? "green" : objDiff >= -28 ? "yellow" : "red";
  metrics.push({
    id: "objectives",
    labelRu: "Урон по объектам / матч",
    labelEn: "Objective Damage / Match",
    playerVal: Math.round(pBossPerMatch).toLocaleString("en-US"),
    oracleVal: Math.round(oracleBossPerMatch).toLocaleString("en-US"),
    diffPct: Math.round(objDiff),
    light: objLight,
    adviceRu:
      objLight === "green"
        ? `Ты отлично конвертируешь фраги на ${hero.name} в снос Guardian и Walker.`
        : `Урон по строениям ниже эталона на ${Math.abs(Math.round(objDiff))}% (${Math.round(pBossPerMatch).toLocaleString("en-US")} vs ${Math.round(oracleBossPerMatch).toLocaleString("en-US")}). Чтобы поднять винрейт, после каждого выигранного файта сразу пушь ближайший Walker / Mid-Boss!`,
    adviceEn:
      objLight === "green"
        ? `Great objective conversion on ${hero.name}.`
        : `Objective damage is ${Math.abs(Math.round(objDiff))}% below Oracle+ (${Math.round(pBossPerMatch).toLocaleString("en-US")} vs ${Math.round(oracleBossPerMatch).toLocaleString("en-US")}). Convert won fights directly into Walkers & Mid-Boss to boost winrate!`,
  });

  const greenCount = metrics.filter((m) => m.light === "green").length;
  const yellowCount = metrics.filter((m) => m.light === "yellow").length;
  const wrBonus = pWr >= 54 ? 6 : pWr >= 50 ? 2 : pWr < 47 ? -8 : -3;
  const score = Math.min(
    100,
    Math.max(
      20,
      Math.round(
        (greenCount * 100 +
          yellowCount * 65 +
          (metrics.length - greenCount - yellowCount) * 30) /
          metrics.length +
          wrBonus
      )
    )
  );

  const grade: HeroMasteryReport["grade"] =
    score >= 88
      ? "S"
      : score >= 75
        ? "A"
        : score >= 60
          ? "B"
          : score >= 45
            ? "C"
            : "D";

  const weaknesses = [...metrics]
    .filter((m) => m.light !== "green")
    .sort((a, b) => a.diffPct - b.diffPct);

  const strengths = [...metrics]
    .filter((m) => m.light === "green")
    .sort((a, b) => b.diffPct - a.diffPct);

  return {
    heroId,
    heroName: hero.name,
    matchesPlayed: playerHero.matches_played,
    winrate: pWr,
    oracleWinrate: oracleWr,
    grade,
    score,
    metrics,
    weaknesses,
    strengths,
  };
}
