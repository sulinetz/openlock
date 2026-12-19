const API_BASE = "https://api.deadlock-api.com";

export interface HeroStatRow {
  hero_id: number;
  wins: number;
  losses: number;
  matches: number;
  total_kills: number;
  total_deaths: number;
  total_assists: number;
  total_net_worth: number;
  total_last_hits: number;
  total_denies: number;
  total_player_damage: number;
  total_player_damage_taken: number;
  total_boss_damage: number;
  total_creep_damage: number;
  total_neutral_damage: number;
  total_shots_hit: number;
  total_shots_missed: number;
}

export interface ItemStatRow {
  item_id: number;
  wins: number;
  losses: number;
  matches: number;
  players: number;
  avg_buy_time_s: number;
  avg_sell_time_s: number;
  avg_buy_time_relative: number;
  sold: number;
}

export interface HeroBuildEntry {
  hero_build: {
    hero_id: number;
    hero_build_id: number;
    author_account_id: number;
    last_updated_timestamp: number;
    name: string;
    description?: string;
    details?: {
      mod_categories?: Array<{
        name: string;
        description?: string;
        mods?: Array<{ ability_id: number; annotation?: string }>;
      }>;
    };
  };
  num_favorites?: number;
  num_ignores?: number;
  num_reports?: number;
  num_weekly_favorites?: number;
}

export interface PlayerMatchSummary {
  account_id: number;
  match_id: number;
  hero_id: number;
  hero_level: number;
  start_time: number;
  game_mode: number;
  match_mode: number;
  player_team: number;
  player_kills: number;
  player_deaths: number;
  player_assists: number;
  denies: number;
  net_worth: number;
  last_hits: number;
  match_duration_s: number;
  match_result: number; // 0 = team 0 won, 1 = team 1 won
}

export interface PlayerHeroStatRow {
  account_id: number;
  hero_id: number;
  matches_played: number;
  last_played: number;
  time_played: number;
  wins: number;
  ending_level: number;
  kills: number;
  deaths: number;
  assists: number;
  total_player_damage: number;
  total_player_damage_taken: number;
  total_boss_damage: number;
  total_creep_damage: number;
  total_neutral_damage: number;
  denies_per_match: number;
  kills_per_min: number;
  deaths_per_min: number;
  assists_per_min: number;
  networth_per_min: number;
  last_hits_per_min: number;
  damage_per_min: number;
}

export interface MatchDeathDetail {
  game_time_s: number;
  time_to_kill_s: number;
  killer_player_slot: number;
  death_pos: { x: number; y: number; z: number };
  killer_pos?: { x: number; y: number; z: number };
  death_duration_s: number;
}

export interface MatchPlayerStatSnapshot {
  time_stamp_s: number;
  net_worth: number;
  kills: number;
  deaths: number;
  assists: number;
  creep_kills: number;
  neutral_kills: number;
  possible_creeps: number;
  player_damage: number;
  boss_damage: number;
  creep_damage: number;
  denies: number;
  player_healing: number;
  player_damage_taken: number;
  shots_hit: number;
  shots_missed: number;
  hero_bullets_hit: number;
  hero_bullets_hit_crit: number;
  gold_death_loss: number;
  gold_denied: number;
}

export interface MatchItemPurchase {
  game_time_s: number;
  item_id: number;
  upgrade_id: number;
  sold_time_s: number;
  flags: number;
}

export interface MatchMetadataPlayer {
  account_id: number;
  player_slot: number;
  team: number;
  hero_id: number;
  kills: number;
  deaths: number;
  assists: number;
  net_worth: number;
  last_hits: number;
  denies: number;
  level: number;
  assigned_lane?: number;
  death_details?: MatchDeathDetail[];
  items?: MatchItemPurchase[];
  stats?: MatchPlayerStatSnapshot[];
}

export interface MatchMetadataResponse {
  match_info: {
    match_id?: number;
    duration_s: number;
    winning_team: number;
    start_time?: number;
    average_badge_team0?: number;
    average_badge_team1?: number;
    players: MatchMetadataPlayer[];
  };
}

export function normalizeSteamAccountId(input: string): number | null {
  const cleaned = input.trim();
  if (!/^\d+$/.test(cleaned)) return null;
  try {
    const big = BigInt(cleaned);
    const STEAM64_BASE = BigInt("76561197960265728");
    if (big > STEAM64_BASE) {
      const id32 = Number(big - STEAM64_BASE);
      return Number.isSafeInteger(id32) && id32 > 0 ? id32 : null;
    }
    const id = Number(big);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

export async function fetchHeroStats(minBadge?: number): Promise<HeroStatRow[]> {
  const qs = minBadge ? `?min_average_badge=${minBadge}` : "";
  const res = await fetch(`${API_BASE}/v1/analytics/hero-stats${qs}`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`hero-stats failed: ${res.status}`);
  return res.json();
}

export async function fetchItemStats(
  heroId: number,
  minBadge = 80
): Promise<ItemStatRow[]> {
  const res = await fetch(
    `${API_BASE}/v1/analytics/item-stats?hero_id=${heroId}&min_average_badge=${minBadge}`,
    { next: { revalidate: 3600 } }
  );
  if (!res.ok) return [];
  return res.json();
}

export async function fetchHeroBuilds(
  heroId: number,
  limit = 6
): Promise<HeroBuildEntry[]> {
  const res = await fetch(
    `${API_BASE}/v1/builds?hero_id=${heroId}&limit=${Math.max(limit * 5, 30)}&sort_by=favorites`,
    { next: { revalidate: 3600 } }
  );
  if (!res.ok) return [];
  const raw = (await res.json()) as HeroBuildEntry[];
  const seen = new Map<number, HeroBuildEntry>();
  for (const entry of raw) {
    const id = entry.hero_build?.hero_build_id;
    if (!id) continue;
    const prev = seen.get(id);
    if (
      !prev ||
      (entry.num_favorites ?? 0) > (prev.num_favorites ?? 0)
    ) {
      seen.set(id, entry);
    }
  }
  return Array.from(seen.values())
    .sort((a, b) => (b.num_favorites ?? 0) - (a.num_favorites ?? 0))
    .slice(0, limit);
}

export async function fetchPlayerMatchHistory(
  accountId: number
): Promise<PlayerMatchSummary[]> {
  const res = await fetch(
    `${API_BASE}/v1/players/${accountId}/match-history?only_stored_history=true`,
    { next: { revalidate: 120 } }
  );
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function fetchPlayerHeroStats(
  accountId: number
): Promise<PlayerHeroStatRow[]> {
  const res = await fetch(
    `${API_BASE}/v1/players/hero-stats?account_ids=${accountId}`,
    { next: { revalidate: 300 } }
  );
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function fetchMatchMetadata(
  matchId: number
): Promise<MatchMetadataResponse | null> {
  const res = await fetch(`${API_BASE}/v1/matches/${matchId}/metadata`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) return null;
  return res.json();
}

export interface UpgradeItemAsset {
  id: number;
  name: string;
  class_name: string;
  item_slot_type?: "weapon" | "vitality" | "spirit" | string;
  item_tier?: number;
  cost?: number;
  image?: string;
  image_webp?: string;
  shop_image?: string;
  shop_image_webp?: string;
}

export function getItemImageUrl(item?: UpgradeItemAsset): string {
  if (!item) return "";
  return (
    item.shop_image_webp ||
    item.image_webp ||
    item.shop_image ||
    item.image ||
    ""
  );
}

let cachedUpgradeItems: Record<number, UpgradeItemAsset> | null = null;
let cachedUpgradeItemsAt = 0;

export async function fetchUpgradeItems(): Promise<Record<number, UpgradeItemAsset>> {
  const now = Date.now();
  if (cachedUpgradeItems && now - cachedUpgradeItemsAt < 1000 * 60 * 60 * 6) {
    return cachedUpgradeItems;
  }
  try {
    const res = await fetch(`${API_BASE}/v1/assets/items/by-type/upgrade`, {
      cache: "no-store",
    });
    if (!res.ok) return cachedUpgradeItems ?? {};
    const list = (await res.json()) as UpgradeItemAsset[];
    const map: Record<number, UpgradeItemAsset> = {};
    for (const item of list) {
      if (item && typeof item.id === "number") {
        map[item.id] = item;
      }
    }
    cachedUpgradeItems = map;
    cachedUpgradeItemsAt = now;
    return map;
  } catch {
    return cachedUpgradeItems ?? {};
  }
}

export interface HeroCounterRow {
  hero_id: number;
  enemy_hero_id: number;
  wins: number;
  matches_played: number;
}

export async function fetchHeroCounters(minBadge = 80): Promise<HeroCounterRow[]> {
  try {
    const res = await fetch(
      `${API_BASE}/v1/analytics/hero-counter-stats?min_average_badge=${minBadge}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export interface RecentMatchRow {
  match_id: number;
  start_time: number;
  duration_s: number;
  average_badge?: number | null;
  players?: Array<{ account_id: number }>;
}

export async function fetchRecentlyFetchedMatches(): Promise<RecentMatchRow[]> {
  try {
    const res = await fetch(`${API_BASE}/v1/matches/recently-fetched`, {
      next: { revalidate: 120 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export interface SteamProfileInfo {
  account_id: number;
  personaname: string;
  avatar: string;
  avatarmedium: string;
  avatarfull: string;
  profileurl?: string;
}

export async function fetchSteamProfiles(
  accountIds: number[]
): Promise<Record<number, SteamProfileInfo>> {
  const unique = Array.from(new Set(accountIds.filter((id) => id > 0)));
  if (unique.length === 0) return {};

  const map: Record<number, SteamProfileInfo> = {};

  try {
    const res = await fetch(
      `${API_BASE}/v1/players/steam?account_ids=${unique.join(",")}`,
      { next: { revalidate: 3600 } }
    );
    if (res.ok) {
      const list = (await res.json()) as SteamProfileInfo[];
      if (Array.isArray(list)) {
        for (const p of list) {
          if (p && typeof p.account_id === "number") {
            map[p.account_id] = p;
          }
        }
      }
    }
  } catch {
    // Fallback below for single account lookup
  }

  // Direct keyless Steam Community XML fallback when looking up 1 account not cached in deadlock-api yet
  if (unique.length === 1 && !map[unique[0]]) {
    const accId = unique[0];
    try {
      const steam64 = (
        BigInt("76561197960265728") + BigInt(accId)
      ).toString();
      const xr = await fetch(
        `https://steamcommunity.com/profiles/${steam64}/?xml=1`,
        { next: { revalidate: 3600 } }
      );
      if (xr.ok) {
        const xml = await xr.text();
        const name =
          xml.match(/<steamID><!\[CDATA\[(.*?)\]\]><\/steamID>/)?.[1] || "";
        const avatarFull =
          xml.match(/<avatarFull><!\[CDATA\[(.*?)\]\]><\/avatarFull>/)?.[1] ||
          "";
        const avatarMedium =
          xml.match(
            /<avatarMedium><!\[CDATA\[(.*?)\]\]><\/avatarMedium>/
          )?.[1] || avatarFull;
        if (name) {
          map[accId] = {
            account_id: accId,
            personaname: name,
            avatar: avatarMedium,
            avatarmedium: avatarMedium,
            avatarfull: avatarFull || avatarMedium,
          };
        }
      }
    } catch {
      // Ignore XML fallback errors
    }
  }

  return map;
}

export async function searchSteamPlayers(
  query: string
): Promise<SteamProfileInfo[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  try {
    const res = await fetch(
      `${API_BASE}/v1/players/steam-search?search_query=${encodeURIComponent(q)}`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data.slice(0, 8) : [];
  } catch {
    return [];
  }
}

export interface PlayerRankResponse {
  badge: number;
  rank: number;
  subrank: number;
}

export async function fetchPlayerRank(
  accountId: number
): Promise<PlayerRankResponse | null> {
  try {
    const res = await fetch(`${API_BASE}/v1/players/${accountId}/rank`, {
      next: { revalidate: 600 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export interface MateStatRow {
  mate_id: number;
  wins: number;
  matches_played: number;
}

export async function fetchPlayerMateStats(
  accountId: number
): Promise<MateStatRow[]> {
  try {
    const res = await fetch(`${API_BASE}/v1/players/${accountId}/mate-stats`, {
      next: { revalidate: 600 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export interface EnemyStatRow {
  enemy_id: number;
  wins: number;
  matches_played: number;
}

export async function fetchPlayerEnemyStats(
  accountId: number
): Promise<EnemyStatRow[]> {
  try {
    const res = await fetch(`${API_BASE}/v1/players/${accountId}/enemy-stats`, {
      next: { revalidate: 600 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export interface HeroSynergyRow {
  hero_id1: number;
  hero_id2: number;
  wins: number;
  matches_played: number;
}

export async function fetchHeroSynergies(
  minBadge = 80
): Promise<HeroSynergyRow[]> {
  try {
    const res = await fetch(
      `${API_BASE}/v1/analytics/hero-synergy-stats?min_average_badge=${minBadge}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export interface ActiveMatchPlayer {
  account_id: number;
  team: number;
  hero_id: number;
  abandoned?: boolean | null;
}

export interface ActiveMatchRow {
  match_id: number;
  start_time: number;
  players: ActiveMatchPlayer[];
}

export async function fetchActiveMatches(): Promise<ActiveMatchRow[]> {
  try {
    const res = await fetch(`${API_BASE}/v1/matches/active`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export interface HeroAbilityAsset {
  id: number;
  name: string;
  class_name: string;
  ability_type?: "signature" | "ultimate" | "melee" | "innate" | string;
  image?: string;
  image_webp?: string;
  description?: {
    desc?: string;
    quip?: string;
  };
}

export async function fetchHeroAbilities(
  heroId: number
): Promise<HeroAbilityAsset[]> {
  try {
    const res = await fetch(
      `${API_BASE}/v1/assets/items/by-hero-id/${heroId}`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return [];
    const list = (await res.json()) as HeroAbilityAsset[];
    if (!Array.isArray(list)) return [];
    return list.filter(
      (a) => a.ability_type === "signature" || a.ability_type === "ultimate"
    );
  } catch {
    return [];
  }
}

// Well-known public Deadlock account with rich stored match history for 1-click Demo
export const DEMO_ACCOUNT_ID = 29436163;
