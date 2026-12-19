export interface HeroInfo {
  id: number;
  name: string;
  slug: string;
  role: "Carry" | "Assassin" | "Bruiser" | "Mage" | "Support" | "Tank";
  color: string;
}

export const HEROES: Record<number, HeroInfo> = {
  1: { id: 1, name: "Infernus", slug: "infernus", role: "Carry", color: "#ea580c" },
  2: { id: 2, name: "Seven", slug: "seven", role: "Mage", color: "#eab308" },
  3: { id: 3, name: "Vindicta", slug: "vindicta", role: "Assassin", color: "#6366f1" },
  4: { id: 4, name: "Lady Geist", slug: "lady-geist", role: "Mage", color: "#10b981" },
  6: { id: 6, name: "Abrams", slug: "abrams", role: "Tank", color: "#2563eb" },
  7: { id: 7, name: "Wraith", slug: "wraith", role: "Carry", color: "#a855f7" },
  8: { id: 8, name: "McGinnis", slug: "mcginnis", role: "Support", color: "#f59e0b" },
  10: { id: 10, name: "Paradox", slug: "paradox", role: "Assassin", color: "#ec4899" },
  11: { id: 11, name: "Dynamo", slug: "dynamo", role: "Support", color: "#3b82f6" },
  12: { id: 12, name: "Kelvin", slug: "kelvin", role: "Support", color: "#06b6d4" },
  13: { id: 13, name: "Haze", slug: "haze", role: "Carry", color: "#f97316" },
  14: { id: 14, name: "Holliday", slug: "holliday", role: "Assassin", color: "#d97706" },
  15: { id: 15, name: "Bebop", slug: "bebop", role: "Bruiser", color: "#ef4444" },
  16: { id: 16, name: "Calico", slug: "calico", role: "Assassin", color: "#8b5cf6" },
  17: { id: 17, name: "Grey Talon", slug: "grey-talon", role: "Mage", color: "#14b8a6" },
  18: { id: 18, name: "Mo & Krill", slug: "mo-and-krill", role: "Tank", color: "#b45309" },
  19: { id: 19, name: "Shiv", slug: "shiv", role: "Bruiser", color: "#dc2626" },
  20: { id: 20, name: "Ivy", slug: "ivy", role: "Support", color: "#22c55e" },
  25: { id: 25, name: "Warden", slug: "warden", role: "Bruiser", color: "#0284c7" },
  27: { id: 27, name: "Yamato", slug: "yamato", role: "Assassin", color: "#e11d48" },
  31: { id: 31, name: "Lash", slug: "lash", role: "Assassin", color: "#0ea5e9" },
  35: { id: 35, name: "Viscous", slug: "viscous", role: "Support", color: "#84cc16" },
  50: { id: 50, name: "Pocket", slug: "pocket", role: "Mage", color: "#7c3aed" },
  52: { id: 52, name: "Mirage", slug: "mirage", role: "Carry", color: "#d97706" },
  58: { id: 58, name: "Vyper", slug: "vyper", role: "Carry", color: "#16a34a" },
  60: { id: 60, name: "Sinclair", slug: "sinclair", role: "Mage", color: "#c084fc" },
  63: { id: 63, name: "Mina", slug: "mina", role: "Assassin", color: "#f43f5e" },
  64: { id: 64, name: "Drifter", slug: "drifter", role: "Assassin", color: "#9333ea" },
  65: { id: 65, name: "Venator", slug: "venator", role: "Carry", color: "#ca8a04" },
  66: { id: 66, name: "Victor", slug: "victor", role: "Tank", color: "#4f46e5" },
  67: { id: 67, name: "Paige", slug: "paige", role: "Support", color: "#ec4899" },
  69: { id: 69, name: "The Doorman", slug: "doorman", role: "Mage", color: "#0891b2" },
  72: { id: 72, name: "Billy", slug: "billy", role: "Bruiser", color: "#e11d48" },
  76: { id: 76, name: "Graves", slug: "graves", role: "Mage", color: "#64748b" },
  77: { id: 77, name: "Apollo", slug: "apollo", role: "Carry", color: "#f59e0b" },
  78: { id: 78, name: "Rem", slug: "rem", role: "Support", color: "#38bdf8" },
  79: { id: 79, name: "Silver", slug: "silver", role: "Bruiser", color: "#94a3b8" },
  80: { id: 80, name: "Celeste", slug: "celeste", role: "Mage", color: "#818cf8" },
  81: { id: 81, name: "Fathom", slug: "fathom", role: "Bruiser", color: "#0d9488" },
  84: { id: 84, name: "Raven", slug: "raven", role: "Assassin", color: "#6d28d9" },
  85: { id: 85, name: "Vipera", slug: "vipera", role: "Carry", color: "#22c55e" },
  86: { id: 86, name: "Kestrel", slug: "kestrel", role: "Assassin", color: "#fb923c" },
  87: { id: 87, name: "Omen", slug: "omen", role: "Support", color: "#475569" },
  88: { id: 88, name: "Sol", slug: "sol", role: "Mage", color: "#fbbf24" },
};

export function getHero(heroId: number): HeroInfo {
  return (
    HEROES[heroId] ?? {
      id: heroId,
      name: `Hero #${heroId}`,
      slug: `hero-${heroId}`,
      role: "Carry",
      color: "#d97706",
    }
  );
}

export function getAllHeroes(): HeroInfo[] {
  return Object.values(HEROES).sort((a, b) => a.name.localeCompare(b.name));
}

export const FEATURED_HERO_IDS = [13, 15, 31, 19, 1, 2]; // Haze, Bebop, Lash, Shiv, Infernus, Seven
