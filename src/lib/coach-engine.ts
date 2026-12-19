import {
  getItemImageUrl,
  type HeroStatRow,
  type ItemStatRow,
  type MatchMetadataPlayer,
  type MatchMetadataResponse,
  type PlayerMatchSummary,
  type UpgradeItemAsset,
} from "./deadlock-api";
import { getHero } from "./heroes";

export type TrafficLight = "green" | "yellow" | "red";

export interface CoachingFinding {
  id: string;
  category: "farm" | "deaths" | "combat" | "objectives" | "items";
  light: TrafficLight;
  titleRu: string;
  titleEn: string;
  summaryRu: string;
  summaryEn: string;
  playerValue: string;
  benchmarkValue: string;
  impactScore: number; // higher = more critical mistake
  drillRu: string;
  drillEn: string;
  itemImage?: string;
  itemSlot?: string;
}

export interface PurchasedItemView {
  itemId: number;
  name: string;
  image: string;
  slot: string;
  minute: number;
  sold: boolean;
}

export interface LaningBreakdown {
  laneNumber: number;
  verdict: "won" | "even" | "lost";
  playerSouls9m: number;
  enemyAvgSouls9m: number;
  soulsDiff9m: number;
  playerLh9m: number;
  playerDenies9m: number;
  earlyDeaths: number;
  allyHeroes: number[];
  enemyHeroes: number[];
}

export interface CounterRecommendation {
  id: string;
  threatRu: string;
  threatEn: string;
  triggerEnemies: number[];
  bought: boolean;
  boughtItemName?: string;
  recommendedItems: Array<{
    name: string;
    image: string;
    slot: string;
  }>;
}

export interface MatchAnalysisResult {
  matchId: number;
  durationSec: number;
  won: boolean;
  heroId: number;
  heroName: string;
  overallScore: number; // 0..100
  mainMistake: CoachingFinding | null;
  findings: CoachingFinding[];
  purchasedItems: PurchasedItemView[];
  laning: LaningBreakdown | null;
  counterAdvice: CounterRecommendation[];
  timeline: Array<{
    minute: number;
    netWorth: number;
    playerDamage: number;
    deaths: number;
    lastHits: number;
  }>;
  deaths: Array<{
    minute: number;
    gameTimeSec: number;
    timeToKill: number;
    x: number;
    y: number;
  }>;
  metrics: {
    soulsPerMin: number;
    benchSoulsPerMin: number;
    deaths: number;
    benchDeaths: number;
    earlyDeaths: number;
    damagePerMin: number;
    benchDamagePerMin: number;
    bossDamage: number;
    benchBossDamage: number;
    lastHitsPerMin: number;
    benchLastHitsPerMin: number;
    accuracyPct: number;
    denies: number;
    kda: string;
  };
}

export function analyzeMatch(
  metadata: MatchMetadataResponse,
  accountId: number,
  oracleBenchmarks: HeroStatRow[],
  heroItemStats: ItemStatRow[] = [],
  itemCatalog: Record<number, UpgradeItemAsset> = {}
): MatchAnalysisResult | null {
  const { match_info } = metadata;
  const player: MatchMetadataPlayer | undefined =
    match_info.players.find((p) => p.account_id === accountId) ??
    match_info.players[0];
  if (!player) return null;

  const durationSec = Math.max(match_info.duration_s || 1800, 60);
  const durationMin = durationSec / 60;
  const won = player.team === match_info.winning_team;
  const hero = getHero(player.hero_id);

  // Oracle+ benchmark for this hero (assuming avg Deadlock match ~32 min for per-min rates)
  const bench = oracleBenchmarks.find((b) => b.hero_id === player.hero_id);
  const benchMatches = Math.max(bench?.matches || 1, 1);
  const AVG_MATCH_MIN = 32;

  const benchSoulsPerMin = bench
    ? bench.total_net_worth / benchMatches / AVG_MATCH_MIN
    : 1150;
  const benchDeaths = bench ? bench.total_deaths / benchMatches : 5.8;
  const benchDamagePerMin = bench
    ? bench.total_player_damage / benchMatches / AVG_MATCH_MIN
    : 950;
  const benchBossDamage = bench ? bench.total_boss_damage / benchMatches : 8500;
  const benchLastHitsPerMin = bench
    ? bench.total_last_hits / benchMatches / AVG_MATCH_MIN
    : 5.2;

  const lastSnap =
    player.stats && player.stats.length > 0
      ? player.stats[player.stats.length - 1]
      : undefined;

  const soulsPerMin = player.net_worth / durationMin;
  const lastHitsPerMin = player.last_hits / durationMin;
  const totalPlayerDamage = lastSnap?.player_damage ?? player.kills * 2800;
  const damagePerMin = totalPlayerDamage / durationMin;
  const bossDamage = lastSnap?.boss_damage ?? 0;
  const shotsHit = lastSnap?.shots_hit ?? 0;
  const shotsMissed = lastSnap?.shots_missed ?? 0;
  const accuracyPct =
    shotsHit + shotsMissed > 0
      ? Math.round((shotsHit / (shotsHit + shotsMissed)) * 100)
      : 0;

  const deathsList = (player.death_details ?? []).map((d) => ({
    minute: Math.round((d.game_time_s / 60) * 10) / 10,
    gameTimeSec: d.game_time_s,
    timeToKill: Math.round((d.time_to_kill_s || 0) * 10) / 10,
    x: d.death_pos?.x ?? 0,
    y: d.death_pos?.y ?? 0,
  }));
  const earlyDeaths = deathsList.filter((d) => d.gameTimeSec <= 600).length;

  const findings: CoachingFinding[] = [];

  // 1. Economy & Farm
  const farmRatio = soulsPerMin / Math.max(benchSoulsPerMin, 1);
  const farmLight: TrafficLight =
    farmRatio >= 0.92 ? "green" : farmRatio >= 0.78 ? "yellow" : "red";
  findings.push({
    id: "farm",
    category: "farm",
    light: farmLight,
    titleRu:
      farmLight === "green"
        ? "Сильный темп фарма душ"
        : farmLight === "yellow"
          ? "Фарм немного ниже уровня Oracle+"
          : "Сильное проседание по душам",
    titleEn:
      farmLight === "green"
        ? "Strong soul farming pace"
        : farmLight === "yellow"
          ? "Soul pace slightly below Oracle+"
          : "Severe soul economy deficit",
    summaryRu:
      farmLight === "green"
        ? `Вы держите ${Math.round(soulsPerMin)} душ/мин — на уровне сильных игроков на ${hero.name}.`
        : `Вы набирали ${Math.round(soulsPerMin)} душ/мин при эталоне ${Math.round(benchSoulsPerMin)} душ/мин. Потеряно ~${Math.round((benchSoulsPerMin - soulsPerMin) * durationMin)} душ за матч.`,
    summaryEn:
      farmLight === "green"
        ? `You averaged ${Math.round(soulsPerMin)} souls/min — matching strong ${hero.name} players.`
        : `You averaged ${Math.round(soulsPerMin)} souls/min vs ${Math.round(benchSoulsPerMin)} Oracle+ benchmark (~${Math.round((benchSoulsPerMin - soulsPerMin) * durationMin)} souls left on the map).`,
    playerValue: `${Math.round(soulsPerMin)} / мин`,
    benchmarkValue: `${Math.round(benchSoulsPerMin)} / мин`,
    impactScore: farmLight === "red" ? 92 : farmLight === "yellow" ? 55 : 10,
    drillRu:
      "В следующих 3 матчах забирайте нейтральные лагеря и ящики между волнами крипов после 8:00, цель — 1000+ душ/мин.",
    drillEn:
      "In your next 3 matches, clear neutral camps & boxes between lane waves after 8:00 aiming for 1000+ souls/min.",
  });

  // 2. Survivability & Early Deaths
  const deathExcess = player.deaths - benchDeaths;
  const deathLight: TrafficLight =
    player.deaths <= benchDeaths * 1.05 && earlyDeaths <= 1
      ? "green"
      : player.deaths <= benchDeaths * 1.35 && earlyDeaths <= 2
        ? "yellow"
        : "red";
  findings.push({
    id: "deaths",
    category: "deaths",
    light: deathLight,
    titleRu:
      earlyDeaths >= 3
        ? `Слишком много ранних смертей (${earlyDeaths} до 10-й мин)`
        : deathLight === "red"
          ? `Избыточное число смертей (${player.deaths})`
          : deathLight === "yellow"
            ? "Есть лишние смерти в мидгейме"
            : "Грамотная выживаемость",
    titleEn:
      earlyDeaths >= 3
        ? `Too many early laning deaths (${earlyDeaths} before 10m)`
        : deathLight === "red"
          ? `High death count (${player.deaths} deaths)`
          : deathLight === "yellow"
            ? "Avoidable mid-game deaths"
            : "Disciplined survivability",
    summaryRu:
      deathLight === "green"
        ? `Всего ${player.deaths} смертей (${earlyDeaths} до 10-й мин) — отличный контроль позиционки.`
        : `${player.deaths} смертей при норме ${benchDeaths.toFixed(1)} на ${hero.name} (из них ${earlyDeaths} до 10:00). Каждая смерть отдаёт темп и души врагу.`,
    summaryEn:
      deathLight === "green"
        ? `Only ${player.deaths} deaths (${earlyDeaths} before 10m) — solid positioning discipline.`
        : `${player.deaths} deaths vs ${benchDeaths.toFixed(1)} Oracle+ average on ${hero.name} (${earlyDeaths} before 10:00).`,
    playerValue: `${player.deaths} (${earlyDeaths} <10m)`,
    benchmarkValue: `${benchDeaths.toFixed(1)}`,
    impactScore:
      earlyDeaths >= 3
        ? 98
        : deathLight === "red"
          ? 88 + Math.min(deathExcess * 3, 10)
          : deathLight === "yellow"
            ? 50
            : 5,
    drillRu:
      "Играйте от укрытия на лайне и не пушьте без вижена после 10:00. Цель: ≤1 смерть до 10-й минуты.",
    drillEn:
      "Play around lane cover and avoid pushing past river without enemy info. Goal: ≤1 death before 10:00.",
  });

  // 3. Combat & Damage
  const dmgRatio = damagePerMin / Math.max(benchDamagePerMin, 1);
  const combatLight: TrafficLight =
    dmgRatio >= 0.9 ? "green" : dmgRatio >= 0.72 ? "yellow" : "red";
  findings.push({
    id: "combat",
    category: "combat",
    light: combatLight,
    titleRu:
      combatLight === "green"
        ? "Высокий импакт в драках"
        : combatLight === "yellow"
          ? "Урон по героям ниже эталона"
          : "Низкое участие и урон в файтах",
    titleEn:
      combatLight === "green"
        ? "High teamfight impact"
        : combatLight === "yellow"
          ? "Hero damage slightly below benchmark"
          : "Low combat impact and hero damage",
    summaryRu:
      combatLight === "green"
        ? `Вы нанесли ${Math.round(damagePerMin)} урона/мин по героям (точность ${accuracyPct}%).`
        : `${Math.round(damagePerMin)} урона/мин при эталоне ${Math.round(benchDamagePerMin)} урона/мин на ${hero.name}. Вы редко реализуете пики силы в файтах.`,
    summaryEn:
      combatLight === "green"
        ? `You dealt ${Math.round(damagePerMin)} hero dmg/min (${accuracyPct}% shot accuracy).`
        : `${Math.round(damagePerMin)} dmg/min vs ${Math.round(benchDamagePerMin)} Oracle+ average on ${hero.name}.`,
    playerValue: `${Math.round(damagePerMin)} / мин`,
    benchmarkValue: `${Math.round(benchDamagePerMin)} / мин`,
    impactScore: combatLight === "red" ? 80 : combatLight === "yellow" ? 45 : 8,
    drillRu:
      "После покупки ключевого слота (12–16 мин) инициируйте или подключайтесь к драке за объект, а не уходите в пассивный фарм.",
    drillEn:
      "Right after hitting your 12–16m item power spike, rotate to force an objective fight instead of passive farming.",
  });

  // 4. Objectives Pressure
  const objRatio = bossDamage / Math.max(benchBossDamage, 1);
  const objLight: TrafficLight =
    objRatio >= 0.75 ? "green" : objRatio >= 0.45 ? "yellow" : "red";
  findings.push({
    id: "objectives",
    category: "objectives",
    light: objLight,
    titleRu:
      objLight === "green"
        ? "Хорошее давление на строения"
        : objLight === "yellow"
          ? "Умеренный урон по объектам"
          : "Слабый пуш Гардианов и Волкеров",
    titleEn:
      objLight === "green"
        ? "Strong objective pressure"
        : objLight === "yellow"
          ? "Moderate objective damage"
          : "Low pressure on Guardians & Walkers",
    summaryRu:
      objLight === "green"
        ? `Нанесено ${Math.round(bossDamage).toLocaleString("ru-RU")} урона по строениям — вы конвертируете киллы в башни.`
        : `Всего ${Math.round(bossDamage).toLocaleString("ru-RU")} урона по объектам при среднем ${Math.round(benchBossDamage).toLocaleString("ru-RU")} у Oracle+.`,
    summaryEn:
      objLight === "green"
        ? `Dealt ${Math.round(bossDamage).toLocaleString("en-US")} objective damage — converting picks into towers.`
        : `Only ${Math.round(bossDamage).toLocaleString("en-US")} objective damage vs ${Math.round(benchBossDamage).toLocaleString("en-US")} Oracle+ average.`,
    playerValue: `${Math.round(bossDamage).toLocaleString("en-US")}`,
    benchmarkValue: `${Math.round(benchBossDamage).toLocaleString("en-US")}`,
    impactScore: objLight === "red" ? 74 : objLight === "yellow" ? 40 : 6,
    drillRu:
      "После каждого выигранного файта или килла на линии бейте Guardian/Walker минимум 1 волну крипов до отступления.",
    drillEn:
      "After every won fight or lane kill, push at least 1 wave into the Guardian/Walker before resetting.",
  });

  // 5. Item Timings (if item stats available)
  if (player.items && player.items.length > 0 && heroItemStats.length > 0) {
    const itemStatMap = new Map(heroItemStats.map((i) => [i.item_id, i]));
    let worstDelaySec = 0;
    let worstItemId = 0;
    let playerBuyTime = 0;
    let benchBuyTime = 0;

    for (const purchase of player.items) {
      const ref = itemStatMap.get(purchase.item_id);
      if (ref && ref.matches >= 1500 && ref.avg_buy_time_s > 300) {
        const delay = purchase.game_time_s - ref.avg_buy_time_s;
        if (delay > worstDelaySec) {
          worstDelaySec = delay;
          worstItemId = purchase.item_id;
          playerBuyTime = purchase.game_time_s;
          benchBuyTime = ref.avg_buy_time_s;
        }
      }
    }

    if (worstItemId > 0) {
      const delayMin = Math.round(worstDelaySec / 60);
      const itemMeta = itemCatalog[worstItemId];
      const itemName = itemMeta?.name || `Item #${worstItemId}`;
      const itemLight: TrafficLight =
        delayMin <= 3 ? "green" : delayMin <= 7 ? "yellow" : "red";
      findings.push({
        id: "items",
        category: "items",
        light: itemLight,
        titleRu:
          itemLight === "green"
            ? "Своевременные тайминги закупки"
            : `${itemName}: куплен на ${delayMin} мин позже`,
        titleEn:
          itemLight === "green"
            ? "On-time item spikes"
            : `${itemName}: bought ${delayMin} min late`,
        summaryRu:
          itemLight === "green"
            ? "Ключевые предметы куплены вовремя относительно игроков Oracle+."
            : `${itemName} куплен на ${Math.round(playerBuyTime / 60)}-й мин (эталон Oracle+: ${Math.round(benchBuyTime / 60)}-я мин). Поздний слот тормозит ваш пик силы.`,
        summaryEn:
          itemLight === "green"
            ? "Core items were purchased on schedule compared to Oracle+ players."
            : `${itemName} bought at ${Math.round(playerBuyTime / 60)}m vs ${Math.round(benchBuyTime / 60)}m Oracle+ average.`,
        playerValue: `${Math.round(playerBuyTime / 60)} мин`,
        benchmarkValue: `${Math.round(benchBuyTime / 60)} мин`,
        impactScore: itemLight === "red" ? 85 : itemLight === "yellow" ? 48 : 5,
        drillRu:
          "Не тратьте души на лишние промежуточные слоты — добирайте первый ключевой предмет строго по таймингу.",
        drillEn:
          "Avoid over-buying filler items — prioritize hitting your first core spike on time.",
        itemImage: getItemImageUrl(itemMeta),
        itemSlot: itemMeta?.item_slot_type || "upgrade",
      });
    }
  }

  const sortedByImpact = [...findings].sort(
    (a, b) => b.impactScore - a.impactScore
  );
  const mainMistake =
    sortedByImpact.find((f) => f.light !== "green") ?? null;

  const greenCount = findings.filter((f) => f.light === "green").length;
  const yellowCount = findings.filter((f) => f.light === "yellow").length;
  const overallScore = Math.round(
    ((greenCount * 100 + yellowCount * 62 + (findings.length - greenCount - yellowCount) * 28) /
      Math.max(findings.length, 1))
  );

  const timeline = (player.stats ?? []).map((s) => ({
    minute: Math.round(s.time_stamp_s / 60),
    netWorth: s.net_worth,
    playerDamage: s.player_damage,
    deaths: s.deaths,
    lastHits: s.creep_kills,
  }));

  const kda = (
    (player.kills + player.assists) /
    Math.max(player.deaths, 1)
  ).toFixed(2);

  const purchasedItems: PurchasedItemView[] = (player.items ?? [])
    .filter((p) => Boolean(itemCatalog[p.item_id]))
    .sort((a, b) => a.game_time_s - b.game_time_s)
    .map((p) => {
      const meta = itemCatalog[p.item_id];
      return {
        itemId: p.item_id,
        name: meta.name,
        image: getItemImageUrl(meta),
        slot: meta.item_slot_type || "upgrade",
        minute: Math.round(p.game_time_s / 60),
        sold: (p.sold_time_s ?? 0) > 0,
      };
    });

  // Laning 0-9m breakdown
  let laning: LaningBreakdown | null = null;
  if (player.assigned_lane) {
    const laneAllies = match_info.players.filter(
      (p) =>
        p.team === player.team &&
        p.assigned_lane === player.assigned_lane &&
        p.account_id !== player.account_id
    );
    const laneEnemies = match_info.players.filter(
      (p) =>
        p.team !== player.team && p.assigned_lane === player.assigned_lane
    );

    const getSnap9m = (p: MatchMetadataPlayer) => {
      const snaps = (p.stats ?? []).filter((s) => s.time_stamp_s <= 600);
      return snaps.length > 0 ? snaps[snaps.length - 1] : p.stats?.[0];
    };

    const pSnap = getSnap9m(player);
    const pSouls9m = pSnap?.net_worth ?? 0;
    const eSnaps = laneEnemies.map(getSnap9m).filter(Boolean);
    const enemyAvgSouls9m =
      eSnaps.length > 0
        ? Math.round(
            eSnaps.reduce((acc, s) => acc + (s?.net_worth ?? 0), 0) /
              eSnaps.length
          )
        : 0;
    const diff = pSouls9m - enemyAvgSouls9m;
    const verdict: "won" | "even" | "lost" =
      enemyAvgSouls9m === 0
        ? "even"
        : diff >= 650
          ? "won"
          : diff <= -650
            ? "lost"
            : "even";

    if (laneEnemies.length > 0) {
      laning = {
        laneNumber: player.assigned_lane,
        verdict,
        playerSouls9m: pSouls9m,
        enemyAvgSouls9m,
        soulsDiff9m: diff,
        playerLh9m: pSnap?.creep_kills ?? 0,
        playerDenies9m: pSnap?.denies ?? 0,
        earlyDeaths,
        allyHeroes: laneAllies.map((a) => a.hero_id),
        enemyHeroes: laneEnemies.map((e) => e.hero_id),
      };
    }
  }

  // Smart Counter-Item Advisor based on enemy team composition
  const enemyHeroesAll = match_info.players
    .filter((p) => p.team !== player.team)
    .map((p) => p.hero_id);
  const allCatalogList = Object.values(itemCatalog);
  const findCatalogItems = (names: string[]) =>
    names
      .map((n) =>
        allCatalogList.find((it) => it.name.toLowerCase() === n.toLowerCase())
      )
      .filter((it): it is UpgradeItemAsset => Boolean(it))
      .map((it) => ({
        name: it.name,
        image: getItemImageUrl(it),
        slot: it.item_slot_type || "upgrade",
      }));

  const boughtNamesLower = new Set(
    purchasedItems.map((p) => p.name.toLowerCase())
  );

  const THREAT_RULES = [
    {
      id: "antiheal",
      heroes: [6, 1, 4, 19, 18, 66, 12, 20], // Abrams, Infernus, Geist, Shiv, Mo&Krill, Victor, Kelvin, Ivy
      minTriggers: 2,
      threatRu: "Сильный отхил и сустейн у врагов (нужен Anti-Heal)",
      threatEn: "Heavy enemy healing & sustain (Anti-Heal needed)",
      items: ["Healbane", "Toxic Bullets", "Decay"],
    },
    {
      id: "anticc",
      heroes: [15, 11, 18, 31, 25, 12, 2, 14], // Bebop, Dynamo, Mo&Krill, Lash, Warden, Kelvin, Seven, Holliday
      minTriggers: 2,
      threatRu: "Много контроля, хуков и ультимейтов по области",
      threatEn: "Heavy crowd control, hooks & lockdown",
      items: ["Debuff Reducer", "Debuff Remover", "Reactive Barrier", "Unstoppable"],
    },
    {
      id: "bullet-def",
      heroes: [13, 7, 58, 85, 1, 52, 8], // Haze, Wraith, Vyper, Vipera, Infernus, Mirage, McGinnis
      minTriggers: 2,
      threatRu: "Высокий физический / пулевой ДПС врагов",
      threatEn: "High enemy bullet / gun DPS",
      items: ["Bullet Armor", "Improved Bullet Armor", "Return Fire", "Metal Skin"],
    },
    {
      id: "spirit-def",
      heroes: [3, 17, 50, 31, 27, 4, 2, 88], // Vindicta, Grey Talon, Pocket, Lash, Yamato, Geist, Seven, Sol
      minTriggers: 2,
      threatRu: "Сильный магический (Spirit) прокаст врагов",
      threatEn: "High enemy Spirit burst damage",
      items: ["Spirit Armor", "Improved Spirit Armor", "Enchanter's Barrier"],
    },
  ];

  const counterAdvice: CounterRecommendation[] = [];
  for (const rule of THREAT_RULES) {
    const triggers = enemyHeroesAll.filter((h) => rule.heroes.includes(h));
    if (triggers.length >= rule.minTriggers) {
      const matchedBought = rule.items.find((n) =>
        boughtNamesLower.has(n.toLowerCase())
      );
      const recItems = findCatalogItems(rule.items);
      if (recItems.length > 0) {
        counterAdvice.push({
          id: rule.id,
          threatRu: rule.threatRu,
          threatEn: rule.threatEn,
          triggerEnemies: Array.from(new Set(triggers)),
          bought: Boolean(matchedBought),
          boughtItemName: matchedBought,
          recommendedItems: recItems,
        });
      }
    }
  }

  return {
    matchId: match_info.match_id ?? 0,
    durationSec,
    won,
    heroId: player.hero_id,
    heroName: hero.name,
    overallScore,
    mainMistake,
    findings,
    purchasedItems,
    laning,
    counterAdvice,
    timeline,
    deaths: deathsList,
    metrics: {
      soulsPerMin: Math.round(soulsPerMin),
      benchSoulsPerMin: Math.round(benchSoulsPerMin),
      deaths: player.deaths,
      benchDeaths: Math.round(benchDeaths * 10) / 10,
      earlyDeaths,
      damagePerMin: Math.round(damagePerMin),
      benchDamagePerMin: Math.round(benchDamagePerMin),
      bossDamage: Math.round(bossDamage),
      benchBossDamage: Math.round(benchBossDamage),
      lastHitsPerMin: Math.round(lastHitsPerMin * 10) / 10,
      benchLastHitsPerMin: Math.round(benchLastHitsPerMin * 10) / 10,
      accuracyPct,
      denies: player.denies,
      kda,
    },
  };
}

export interface CoachGoal {
  id: string;
  metric: "souls" | "deaths" | "kda" | "lastHits";
  titleRu: string;
  titleEn: string;
  targetRu: string;
  targetEn: string;
  currentAvg: number;
  targetValue: number;
  passedMatches: number;
  totalMatches: number;
  drillRu: string;
  drillEn: string;
}

export function buildCoachGoals(
  matches: PlayerMatchSummary[],
  oracleBenchmarks: HeroStatRow[]
): CoachGoal[] {
  const recent = matches.slice(0, 10);
  if (recent.length === 0) return [];

  const benchMap = new Map(oracleBenchmarks.map((b) => [b.hero_id, b]));
  let totalSoulsPerMin = 0;
  let totalDeaths = 0;
  let totalLastHitsPerMin = 0;
  let deathsPassed = 0;
  let soulsPassed = 0;
  let lhPassed = 0;

  for (const m of recent) {
    const mins = Math.max(m.match_duration_s / 60, 1);
    const spm = m.net_worth / mins;
    const lhpm = m.last_hits / mins;
    const b = benchMap.get(m.hero_id);
    const bMatches = Math.max(b?.matches || 1, 1);
    const bDeaths = b ? b.total_deaths / bMatches : 6;
    const bSpm = b ? b.total_net_worth / bMatches / 32 : 1100;

    totalSoulsPerMin += spm;
    totalDeaths += m.player_deaths;
    totalLastHitsPerMin += lhpm;

    if (m.player_deaths <= Math.ceil(bDeaths)) deathsPassed++;
    if (spm >= bSpm * 0.9) soulsPassed++;
    if (lhpm >= 5.0) lhPassed++;
  }

  const avgSpm = Math.round(totalSoulsPerMin / recent.length);
  const avgDeaths = Math.round((totalDeaths / recent.length) * 10) / 10;
  const avgLhpm = Math.round((totalLastHitsPerMin / recent.length) * 10) / 10;

  const goals: CoachGoal[] = [
    {
      id: "goal-deaths",
      metric: "deaths",
      titleRu: "Сократить количество смертей",
      titleEn: "Reduce average deaths per match",
      targetRu: "Не более 5 смертей в матче",
      targetEn: "5 or fewer deaths per match",
      currentAvg: avgDeaths,
      targetValue: 5,
      passedMatches: deathsPassed,
      totalMatches: recent.length,
      drillRu:
        "Перед каждым выходом за реку проверяйте миникарту: если ≥3 врагов не видно — отступайте к своей башне.",
      drillEn:
        "Check the minimap before crossing river: if 3+ enemies are missing, fall back to tower safety.",
    },
    {
      id: "goal-souls",
      metric: "souls",
      titleRu: "Ускорить набор душ (Oracle+ темп)",
      titleEn: "Hit Oracle+ soul farming pace",
      targetRu: "1 050+ душ/мин в среднем",
      targetEn: "1,050+ souls/min average",
      currentAvg: avgSpm,
      targetValue: 1050,
      passedMatches: soulsPassed,
      totalMatches: recent.length,
      drillRu:
        "Не простаивайте на базе и в пустых драках: каждая ротация между линиями должна включать 1–2 нейтральных лагеря.",
      drillEn:
        "Never idle between lanes: weave 1–2 neutral camps and breakable boxes into every rotation.",
    },
    {
      id: "goal-lasthits",
      metric: "lastHits",
      titleRu: "Улучшить добивание крипов",
      titleEn: "Sharpen lane last-hitting",
      targetRu: "5.5+ добиваний в минуту",
      targetEn: "5.5+ last hits per minute",
      currentAvg: avgLhpm,
      targetValue: 5.5,
      passedMatches: lhPassed,
      totalMatches: recent.length,
      drillRu:
        "Фокусируйтесь на подтверждении душ (orbs) на лайне в первые 8 минут — это даёт до +35% раннего нетворса.",
      drillEn:
        "Prioritize confirming soul orbs during the first 8 minutes — it accounts for up to 35% of early net worth.",
    },
  ];

  // Prioritize weakest goals first
  return goals.sort(
    (a, b) => a.passedMatches / a.totalMatches - b.passedMatches / b.totalMatches
  );
}
