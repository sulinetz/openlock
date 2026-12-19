import {
  fetchHeroAbilities,
  fetchHeroBuilds,
  fetchHeroCounters,
  fetchHeroStats,
  fetchItemStats,
  fetchUpgradeItems,
  getItemImageUrl,
  type UpgradeItemAsset,
} from "@/lib/deadlock-api";
import { getHeroCounterplay } from "@/lib/hero-counterplay";
import {
  HeroBuildDetailView,
  type ResolvedItemBadge,
} from "@/components/HeroBuildDetailView";

export default async function HeroBuildDetailPage({
  params,
}: {
  params: Promise<{ heroId: string }>;
}) {
  const { heroId: raw } = await params;
  const heroId = Number(raw);

  const [builds, itemStats, allStats, itemCatalog, allCounters, rawAbilities] =
    await Promise.all([
      fetchHeroBuilds(heroId, 6),
      fetchItemStats(heroId, 80),
      fetchHeroStats(80).catch(() => []),
      fetchUpgradeItems(),
      fetchHeroCounters(80),
      fetchHeroAbilities(heroId),
    ]);

  const allItemsList = Object.values(itemCatalog);
  const resolveCounterItems = (names: string[]): ResolvedItemBadge[] =>
    names
      .map((n) =>
        allItemsList.find((it) => it.name.toLowerCase() === n.toLowerCase())
      )
      .filter((it): it is UpgradeItemAsset => Boolean(it))
      .map((it) => ({
        id: it.id,
        name: it.name,
        image: getItemImageUrl(it),
        slot: (it.item_slot_type || "upgrade").toLowerCase(),
      }));

  const bench = allStats.find((s) => s.hero_id === heroId);
  const wr = bench
    ? ((bench.wins / Math.max(bench.matches, 1)) * 100).toFixed(1)
    : "—";
  const avgSouls = bench
    ? Math.round(bench.total_net_worth / Math.max(bench.matches, 1))
    : 0;
  const avgDeaths = bench
    ? (bench.total_deaths / Math.max(bench.matches, 1)).toFixed(1)
    : "—";

  const abilities = rawAbilities.slice(0, 4).map((a) => ({
    id: a.id,
    name: a.name,
    isUltimate: a.ability_type === "ultimate",
    image: a.image_webp || a.image || "",
    desc: (a.description?.quip || a.description?.desc || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  }));

  const heroGuide = getHeroCounterplay(heroId);
  const heroCounterItems = resolveCounterItems(heroGuide.counterItems);

  const heroMatchups = allCounters
    .filter((c) => c.hero_id === heroId && c.matches_played >= 400)
    .map((c) => {
      const enemyGuide = getHeroCounterplay(c.enemy_hero_id);
      return {
        enemyId: c.enemy_hero_id,
        wr: (c.wins / Math.max(c.matches_played, 1)) * 100,
        matches: c.matches_played,
        counterItems: resolveCounterItems(enemyGuide.counterItems),
      };
    });

  const strongestAgainst = [...heroMatchups]
    .sort((a, b) => b.wr - a.wr)
    .slice(0, 5);
  const counteredBy = [...heroMatchups]
    .sort((a, b) => a.wr - b.wr)
    .slice(0, 5);

  const formattedBuilds = builds.map((entry) => {
    const b = entry.hero_build;
    const buildItems: ResolvedItemBadge[] = (b.details?.mod_categories ?? [])
      .flatMap((c) => c.mods ?? [])
      .map((m) => itemCatalog[m.ability_id])
      .filter((it): it is UpgradeItemAsset => Boolean(it))
      .slice(0, 10)
      .map((it) => ({
        id: it.id,
        name: it.name,
        image: getItemImageUrl(it),
        slot: (it.item_slot_type || "upgrade").toLowerCase(),
      }));

    return {
      buildId: b.hero_build_id,
      name: b.name || `Build #${b.hero_build_id}`,
      description: b.description || "",
      favorites: entry.num_favorites ?? 0,
      categoriesCount: b.details?.mod_categories?.length ?? 0,
      items: buildItems,
    };
  });

  const topItems = [...itemStats]
    .filter((i) => i.matches >= 1000 && i.avg_buy_time_s > 60)
    .sort((a, b) => a.avg_buy_time_s - b.avg_buy_time_s)
    .slice(0, 20)
    .map((item) => {
      const meta = itemCatalog[item.item_id];
      return {
        itemId: item.item_id,
        name: meta?.name || `Item #${item.item_id}`,
        image: getItemImageUrl(meta),
        slot: (meta?.item_slot_type || "upgrade").toLowerCase(),
        avgBuyTimeSec: item.avg_buy_time_s,
        winrate: (item.wins / Math.max(item.matches, 1)) * 100,
        matches: item.matches,
      };
    });

  return (
    <HeroBuildDetailView
      heroId={heroId}
      oracleBench={bench}
      wr={wr}
      avgSouls={avgSouls}
      avgDeaths={avgDeaths}
      abilities={abilities}
      heroCounterItems={heroCounterItems}
      strongestAgainst={strongestAgainst}
      counteredBy={counteredBy}
      builds={formattedBuilds}
      topItems={topItems}
    />
  );
}
