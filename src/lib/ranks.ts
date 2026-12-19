export interface RankTierInfo {
  tier: number;
  name: string;
  color: string;
  image: string;
}

export const RANK_TIERS: Record<number, RankTierInfo> = {
  0: {
    tier: 0,
    name: "Obscurus",
    color: "#78716c",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank00_lg.webp",
  },
  1: {
    tier: 1,
    name: "Initiate",
    color: "#a16207",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank01_lg.webp",
  },
  2: {
    tier: 2,
    name: "Seeker",
    color: "#be185d",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank02_lg.webp",
  },
  3: {
    tier: 3,
    name: "Acolyte",
    color: "#60a5fa",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank03_lg.webp",
  },
  4: {
    tier: 4,
    name: "Sentinel",
    color: "#84cc16",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank04_lg.webp",
  },
  5: {
    tier: 5,
    name: "Mystic",
    color: "#eab308",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank05_lg.webp",
  },
  6: {
    tier: 6,
    name: "Ritualist",
    color: "#ef4444",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank06_lg.webp",
  },
  7: {
    tier: 7,
    name: "Emissary",
    color: "#c084fc",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank07_lg.webp",
  },
  8: {
    tier: 8,
    name: "Oracle",
    color: "#f97316",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank08_lg.webp",
  },
  9: {
    tier: 9,
    name: "Phantom",
    color: "#cbd5e1",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank09_lg.webp",
  },
  10: {
    tier: 10,
    name: "Ascendant",
    color: "#fbbf24",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank10_lg.webp",
  },
  11: {
    tier: 11,
    name: "Eternus",
    color: "#34d399",
    image: "https://assets-bucket.deadlock-api.com/assets-api-res/images/ranks/rank11_lg.webp",
  },
};

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI"];

export interface ParsedBadge {
  badge: number;
  tier: number;
  subrank: number;
  label: string;
  color: string;
  image: string;
}

export function parseRankBadge(badge?: number | null): ParsedBadge | null {
  if (badge === undefined || badge === null || badge <= 0) return null;
  const tier = Math.min(11, Math.max(0, Math.floor(badge / 10)));
  const subrank = Math.min(6, Math.max(1, badge % 10 || 1));
  const info = RANK_TIERS[tier] ?? RANK_TIERS[0];
  const subImg =
    tier > 0
      ? `https://api.deadlock-api.com/v1/assets/ranks/${tier}/${subrank}/image?format=webp`
      : info.image;
  return {
    badge,
    tier,
    subrank,
    label: tier > 0 ? `${info.name} ${ROMAN[subrank] || subrank}` : info.name,
    color: info.color,
    image: subImg,
  };
}
