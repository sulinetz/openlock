import Link from "next/link";
import { ArrowLeft, Clock, Heart, Shield, Swords, TrendingUp } from "lucide-react";
import {
  fetchHeroBuilds,
  fetchHeroCounters,
  fetchHeroStats,
  fetchItemStats,
  fetchUpgradeItems,
  getItemImageUrl,
} from "@/lib/deadlock-api";
import { getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";
import { ItemIcon } from "@/components/ItemIcon";
import { CopyBuildIdButton } from "@/components/CopyBuildIdButton";

const SLOT_STYLE: Record<string, string> = {
  weapon: "bg-orange-500/15 text-orange-300 border-orange-500/35",
  vitality: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
  spirit: "bg-purple-500/15 text-purple-300 border-purple-500/35",
};

export default async function HeroBuildDetailPage({
  params,
}: {
  params: Promise<{ heroId: string }>;
}) {
  const { heroId: raw } = await params;
  const heroId = Number(raw);
  const hero = getHero(heroId);

  const [builds, itemStats, allStats, itemCatalog, allCounters] =
    await Promise.all([
      fetchHeroBuilds(heroId, 6),
      fetchItemStats(heroId, 80),
      fetchHeroStats(80).catch(() => []),
      fetchUpgradeItems(),
      fetchHeroCounters(80),
    ]);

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

  const topItems = [...itemStats]
    .filter((i) => i.matches >= 1000 && i.avg_buy_time_s > 60)
    .sort((a, b) => a.avg_buy_time_s - b.avg_buy_time_s)
    .slice(0, 20);

  // Matchups for this hero (min 400 matches)
  const heroMatchups = allCounters
    .filter((c) => c.hero_id === heroId && c.matches_played >= 400)
    .map((c) => ({
      enemyId: c.enemy_hero_id,
      enemy: getHero(c.enemy_hero_id),
      wr: (c.wins / Math.max(c.matches_played, 1)) * 100,
      matches: c.matches_played,
    }));

  const strongestAgainst = [...heroMatchups]
    .sort((a, b) => b.wr - a.wr)
    .slice(0, 5);
  const counteredBy = [...heroMatchups]
    .sort((a, b) => a.wr - b.wr)
    .slice(0, 5);

  return (
    <div className="space-y-8 pb-12">
      <Link
        href="/builds"
        className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-amber-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Все герои / All heroes
      </Link>

      {/* Hero Header */}
      <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <HeroAvatar heroId={heroId} size="lg" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-100">
              {hero.name}
            </h1>
            <p className="text-sm text-stone-400">
              {hero.role} · Oracle+ Benchmarks (deadlock-api.com)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="rounded-lg bg-[#12100e] border border-[#2c261f] px-4 py-2.5">
            <div className="text-xs text-stone-400">Winrate</div>
            <div className="text-lg font-bold text-emerald-400">{wr}%</div>
          </div>
          <div className="rounded-lg bg-[#12100e] border border-[#2c261f] px-4 py-2.5">
            <div className="text-xs text-stone-400">Avg Souls</div>
            <div className="text-lg font-bold text-amber-300">
              {avgSouls.toLocaleString("en-US")}
            </div>
          </div>
          <div className="rounded-lg bg-[#12100e] border border-[#2c261f] px-4 py-2.5">
            <div className="text-xs text-stone-400">Avg Deaths</div>
            <div className="text-lg font-bold text-stone-100">{avgDeaths}</div>
          </div>
        </div>
      </div>

      {/* Matchups & Counters */}
      {(strongestAgainst.length > 0 || counteredBy.length > 0) && (
        <section className="grid md:grid-cols-2 gap-4">
          <div className="card p-5 space-y-3">
            <h2 className="font-bold text-sm text-emerald-300 flex items-center gap-2">
              <Swords className="h-4 w-4" />
              Силён против / Strong Against (Oracle+)
            </h2>
            <div className="space-y-2">
              {strongestAgainst.map((m) => (
                <Link
                  key={m.enemyId}
                  href={`/builds/${m.enemyId}`}
                  className="flex items-center justify-between rounded-lg bg-[#12100e] border border-[#2a241d] hover:border-emerald-500/40 px-3 py-2 text-xs transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <HeroAvatar heroId={m.enemyId} size="sm" />
                    <span className="font-semibold text-stone-100">
                      {m.enemy.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-emerald-400">
                      {m.wr.toFixed(1)}%
                    </span>
                    <span className="text-stone-500 ml-2">
                      ({m.matches})
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="card p-5 space-y-3">
            <h2 className="font-bold text-sm text-red-400 flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Сложные матчапы / Hardest Counters (Oracle+)
            </h2>
            <div className="space-y-2">
              {counteredBy.map((m) => (
                <Link
                  key={m.enemyId}
                  href={`/builds/${m.enemyId}`}
                  className="flex items-center justify-between rounded-lg bg-[#12100e] border border-[#2a241d] hover:border-red-500/40 px-3 py-2 text-xs transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <HeroAvatar heroId={m.enemyId} size="sm" />
                    <span className="font-semibold text-stone-100">
                      {m.enemy.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-red-400">
                      {m.wr.toFixed(1)}%
                    </span>
                    <span className="text-stone-500 ml-2">
                      ({m.matches})
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Top In-Game Public Builds */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-stone-100">
          Публичные билды в игре / Top In-Game Builds
        </h2>
        {builds.length === 0 ? (
          <div className="card p-6 text-sm text-stone-400">
            Нет публичных билдов в базе для этого героя.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {builds.map((entry) => {
              const b = entry.hero_build;
              const buildItems = (b.details?.mod_categories ?? [])
                .flatMap((c) => c.mods ?? [])
                .map((m) => itemCatalog[m.ability_id])
                .filter(Boolean)
                .slice(0, 10);
              return (
                <div
                  key={b.hero_build_id}
                  className="card p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-bold text-stone-100 text-base">
                        {b.name || `Build #${b.hero_build_id}`}
                      </h3>
                      <CopyBuildIdButton buildId={b.hero_build_id} />
                    </div>
                    {buildItems.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {buildItems.map((it, idx) => (
                          <ItemIcon
                            key={`${b.hero_build_id}-${it.id}-${idx}`}
                            name={it.name}
                            image={getItemImageUrl(it)}
                            slot={it.item_slot_type}
                            size="sm"
                          />
                        ))}
                      </div>
                    )}
                    {b.description && (
                      <p className="text-xs text-stone-400 line-clamp-3 whitespace-pre-line">
                        {b.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-stone-400 pt-3 border-t border-[#2b251d]">
                    <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                      <Heart className="h-3.5 w-3.5" />
                      {(entry.num_favorites ?? 0).toLocaleString("en-US")} favorites
                    </span>
                    <span>
                      Categories: {b.details?.mod_categories?.length ?? 0}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Oracle+ Item Purchase Timings with Real Item Names */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-stone-100">
            Порядок и тайминги закупки (Oracle+) / Item Purchase Order
          </h2>
          <p className="text-sm text-stone-400">
            Названия предметов, категория, среднее время покупки и винрейт на {hero.name}
          </p>
        </div>
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#322c23] text-xs uppercase text-stone-400">
                <th className="py-3 px-4">Item</th>
                <th className="py-3 px-4">Slot</th>
                <th className="py-3 px-4">Avg Buy Time</th>
                <th className="py-3 px-4">Winrate</th>
                <th className="py-3 px-4">Matches</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28231c]">
              {topItems.map((item) => {
                const meta = itemCatalog[item.item_id];
                const slot = (meta?.item_slot_type || "").toLowerCase();
                const slotCls =
                  SLOT_STYLE[slot] ||
                  "bg-stone-500/15 text-stone-300 border-stone-500/30";
                const itemWr = (item.wins / Math.max(item.matches, 1)) * 100;
                const mins = Math.floor(item.avg_buy_time_s / 60);
                const secs = Math.round(item.avg_buy_time_s % 60)
                  .toString()
                  .padStart(2, "0");
                return (
                  <tr key={item.item_id} className="hover:bg-white/[0.03]">
                    <td className="py-3 px-4 font-semibold text-stone-100">
                      <div className="flex items-center gap-3">
                        <ItemIcon
                          name={meta?.name || `Item #${item.item_id}`}
                          image={getItemImageUrl(meta)}
                          slot={slot}
                          size="sm"
                        />
                        <span>{meta?.name || `Item #${item.item_id}`}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded border ${slotCls}`}
                      >
                        {slot || "upgrade"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-amber-300 font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {mins}:{secs}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          itemWr >= 52 ? "text-emerald-400" : "text-stone-200"
                        }`}
                      >
                        <TrendingUp className="h-3.5 w-3.5" />
                        {itemWr.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-stone-400">
                      {item.matches.toLocaleString("en-US")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
