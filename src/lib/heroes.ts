import heroAssetsRaw from "./hero-assets.generated.json";

export interface HeroInfo {
  id: number;
  name: string;
  slug: string;
  role: "Carry" | "Assassin" | "Bruiser" | "Mage" | "Support" | "Tank";
  color: string;
  cardImage: string;
  smallImage: string;
  minimapImage: string;
}

interface GeneratedHeroAsset {
  id: number;
  name: string;
  card: string;
  small: string;
  minimap: string;
}

const GENERATED_ASSETS = heroAssetsRaw as Record<string, GeneratedHeroAsset>;

const HERO_META: Record<
  number,
  { role: HeroInfo["role"]; color: string; fallbackName: string }
> = {
  1: { role: "Carry", color: "#ea580c", fallbackName: "Infernus" },
  2: { role: "Mage", color: "#eab308", fallbackName: "Seven" },
  3: { role: "Assassin", color: "#6366f1", fallbackName: "Vindicta" },
  4: { role: "Mage", color: "#10b981", fallbackName: "Lady Geist" },
  6: { role: "Tank", color: "#2563eb", fallbackName: "Abrams" },
  7: { role: "Carry", color: "#a855f7", fallbackName: "Wraith" },
  8: { role: "Support", color: "#f59e0b", fallbackName: "McGinnis" },
  10: { role: "Assassin", color: "#ec4899", fallbackName: "Paradox" },
  11: { role: "Support", color: "#3b82f6", fallbackName: "Dynamo" },
  12: { role: "Support", color: "#06b6d4", fallbackName: "Kelvin" },
  13: { role: "Carry", color: "#f97316", fallbackName: "Haze" },
  14: { role: "Assassin", color: "#d97706", fallbackName: "Holliday" },
  15: { role: "Bruiser", color: "#ef4444", fallbackName: "Bebop" },
  16: { role: "Assassin", color: "#8b5cf6", fallbackName: "Calico" },
  17: { role: "Mage", color: "#14b8a6", fallbackName: "Grey Talon" },
  18: { role: "Tank", color: "#b45309", fallbackName: "Mo & Krill" },
  19: { role: "Bruiser", color: "#dc2626", fallbackName: "Shiv" },
  20: { role: "Support", color: "#22c55e", fallbackName: "Ivy" },
  25: { role: "Bruiser", color: "#0284c7", fallbackName: "Warden" },
  27: { role: "Assassin", color: "#e11d48", fallbackName: "Yamato" },
  31: { role: "Assassin", color: "#0ea5e9", fallbackName: "Lash" },
  35: { role: "Support", color: "#84cc16", fallbackName: "Viscous" },
  50: { role: "Mage", color: "#7c3aed", fallbackName: "Pocket" },
  52: { role: "Carry", color: "#d97706", fallbackName: "Mirage" },
  58: { role: "Carry", color: "#16a34a", fallbackName: "Vyper" },
  60: { role: "Mage", color: "#c084fc", fallbackName: "Sinclair" },
  63: { role: "Assassin", color: "#f43f5e", fallbackName: "Mina" },
  64: { role: "Assassin", color: "#9333ea", fallbackName: "Drifter" },
  65: { role: "Carry", color: "#ca8a04", fallbackName: "Venator" },
  66: { role: "Tank", color: "#4f46e5", fallbackName: "Victor" },
  67: { role: "Support", color: "#ec4899", fallbackName: "Paige" },
  69: { role: "Mage", color: "#0891b2", fallbackName: "The Doorman" },
  72: { role: "Bruiser", color: "#e11d48", fallbackName: "Billy" },
  76: { role: "Mage", color: "#64748b", fallbackName: "Graves" },
  77: { role: "Carry", color: "#f59e0b", fallbackName: "Apollo" },
  78: { role: "Support", color: "#38bdf8", fallbackName: "Rem" },
  79: { role: "Bruiser", color: "#94a3b8", fallbackName: "Silver" },
  80: { role: "Mage", color: "#818cf8", fallbackName: "Celeste" },
  81: { role: "Bruiser", color: "#0d9488", fallbackName: "Fathom" },
  84: { role: "Assassin", color: "#6d28d9", fallbackName: "Raven" },
  85: { role: "Carry", color: "#22c55e", fallbackName: "Vipera" },
  86: { role: "Assassin", color: "#fb923c", fallbackName: "Kestrel" },
  87: { role: "Support", color: "#475569", fallbackName: "Omen" },
  88: { role: "Mage", color: "#fbbf24", fallbackName: "Sol" },
};

export const HEROES: Record<number, HeroInfo> = Object.fromEntries(
  Object.keys({ ...HERO_META, ...GENERATED_ASSETS }).map((key) => {
    const id = Number(key);
    const asset = GENERATED_ASSETS[String(id)];
    const meta = HERO_META[id];
    const name = asset?.name || meta?.fallbackName || `Hero #${id}`;
    return [
      id,
      {
        id,
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        role: meta?.role || "Carry",
        color: meta?.color || "#d97706",
        cardImage: asset?.card || "",
        smallImage: asset?.small || asset?.card || "",
        minimapImage: asset?.minimap || asset?.small || "",
      },
    ];
  })
);

export function getHero(heroId: number): HeroInfo {
  return (
    HEROES[heroId] ?? {
      id: heroId,
      name: `Hero #${heroId}`,
      slug: `hero-${heroId}`,
      role: "Carry",
      color: "#d97706",
      cardImage: "",
      smallImage: "",
      minimapImage: "",
    }
  );
}

export function getAllHeroes(): HeroInfo[] {
  return Object.values(HEROES).sort((a, b) => a.name.localeCompare(b.name));
}

export const FEATURED_HERO_IDS = [13, 15, 31, 19, 1, 2]; // Haze, Bebop, Lash, Shiv, Infernus, Seven
