import Link from "next/link";
import { ArrowLeft, Clock, Heart, TrendingUp } from "lucide-react";
import {
  fetchHeroBuilds,
  fetchHeroStats,
  fetchItemStats,
} from "@/lib/deadlock-api";
import { getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";
import { CopyBuildIdButton } from "@/components/CopyBuildIdButton";

export default async function HeroBuildDetailPage({
  params,
}: {
  params: Promise<{ heroId: string }>;
}) {
  const { heroId: raw } = await params;
  const heroId = Number(raw);
  const hero = getHero(heroId);

  const [builds, itemStats, allStats] = await Promise.all([
    fetchHeroBuilds(heroId, 6),
    fetchItemStats(heroId, 80),
    fetchHeroStats(80).catch(() => []),
  ]);

  const bench = allStats.find((s) => s.hero_id === heroId);
  const wr = bench ? ((bench.wins / Math.max(bench.matches, 1)) * 100).toFixed(1) : "—";
  const avgSouls = bench ? Math.round(bench.total_net_worth / Math.max(bench.matches, 1)) : 0;
  const avgDeaths = bench ? (bench.total_deaths / Math.max(bench.matches, 1)).toFixed(1) : "—";

  const topItems = [...itemStats]
    .filter((i) => i.matches >= 1000 && i.avg_buy_time_s > 60)
    .sort((a, b) => a.avg_buy_time_s - b.avg_buy_time_s)
    .slice(0, 18);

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
              return (
                <div
                  key={b.hero_build_id}
                  className="card p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-bold text-stone-100 text-base">
                        {b.name || `Build #${b.hero_build_id}`}
                      </h3>
                      <CopyBuildIdButton buildId={b.hero_build_id} />
                    </div>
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

      {/* Oracle+ Item Purchase Timings */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-stone-100">
            Тайминги закупки предметов (Oracle+) / Item Purchase Timings
          </h2>
          <p className="text-sm text-stone-400">
            Среднее время покупки и винрейт популярных слотов на {hero.name}
          </p>
        </div>
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#322c23] text-xs uppercase text-stone-400">
                <th className="py-3 px-4">Item ID</th>
                <th className="py-3 px-4">Avg Buy Time</th>
                <th className="py-3 px-4">Winrate</th>
                <th className="py-3 px-4">Matches</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28231c]">
              {topItems.map((item) => {
                const itemWr = (item.wins / Math.max(item.matches, 1)) * 100;
                const mins = Math.floor(item.avg_buy_time_s / 60);
                const secs = Math.round(item.avg_buy_time_s % 60)
                  .toString()
                  .padStart(2, "0");
                return (
                  <tr key={item.item_id} className="hover:bg-white/[0.03]">
                    <td className="py-3 px-4 font-mono text-stone-200">
                      #{item.item_id}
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
