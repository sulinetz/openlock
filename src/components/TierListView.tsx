"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Loader2, Search } from "lucide-react";
import type { HeroStatRow } from "@/lib/deadlock-api";
import { getHero } from "@/lib/heroes";
import { RANK_TIERS } from "@/lib/ranks";
import { useApp } from "@/lib/app-context";
import { HeroAvatar } from "./HeroAvatar";

type TierLetter = "S" | "A" | "B" | "C" | "D";

function getTier(wr: number): TierLetter {
  if (wr >= 53) return "S";
  if (wr >= 51) return "A";
  if (wr >= 49) return "B";
  if (wr >= 47) return "C";
  return "D";
}

const TIER_COLORS: Record<TierLetter, string> = {
  S: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  A: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  B: "bg-sky-500/20 text-sky-300 border-sky-500/40",
  C: "bg-stone-500/20 text-stone-300 border-stone-500/40",
  D: "bg-red-500/20 text-red-300 border-red-500/40",
};

interface RankFilterOption {
  id: string;
  labelRu: string;
  labelEn: string;
  tier?: number;
  min?: number;
  max?: number;
}

const RANK_FILTERS: RankFilterOption[] = [
  { id: "all", labelRu: "Все ранги", labelEn: "All Ranks" },
  { id: "t1", labelRu: "Initiate", labelEn: "Initiate", tier: 1, min: 10, max: 19 },
  { id: "t2", labelRu: "Seeker", labelEn: "Seeker", tier: 2, min: 20, max: 29 },
  { id: "t3", labelRu: "Acolyte", labelEn: "Acolyte", tier: 3, min: 30, max: 39 },
  { id: "t4", labelRu: "Sentinel", labelEn: "Sentinel", tier: 4, min: 40, max: 49 },
  { id: "t5", labelRu: "Mystic", labelEn: "Mystic", tier: 5, min: 50, max: 59 },
  { id: "t6", labelRu: "Ritualist", labelEn: "Ritualist", tier: 6, min: 60, max: 69 },
  { id: "t7", labelRu: "Emissary", labelEn: "Emissary", tier: 7, min: 70, max: 79 },
  { id: "oracle_plus", labelRu: "Oracle+", labelEn: "Oracle+", tier: 8, min: 80 },
  { id: "phantom_plus", labelRu: "Phantom+", labelEn: "Phantom+", tier: 9, min: 90 },
  { id: "ascendant_plus", labelRu: "Ascendant+", labelEn: "Ascendant+", tier: 10, min: 100 },
  { id: "eternus", labelRu: "Eternus", labelEn: "Eternus", tier: 11, min: 110 },
];

export function TierListView({
  allRanks,
  oraclePlus,
}: {
  allRanks: HeroStatRow[];
  oraclePlus: HeroStatRow[];
}) {
  const { lang, t } = useApp();
  const [selectedId, setSelectedId] = useState<string>("oracle_plus");
  const [cache, setCache] = useState<Record<string, HeroStatRow[]>>({
    all: allRanks,
    oracle_plus: oraclePlus,
  });
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"wr" | "matches" | "souls" | "dmg">("wr");

  const activeFilter =
    RANK_FILTERS.find((f) => f.id === selectedId) ?? RANK_FILTERS[8];

  useEffect(() => {
    if (cache[selectedId]) return;
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams();
    if (activeFilter.min !== undefined)
      params.set("min", String(activeFilter.min));
    if (activeFilter.max !== undefined)
      params.set("max", String(activeFilter.max));

    fetch(`/api/tier-list?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && Array.isArray(d.rows)) {
          setCache((prev) => ({ ...prev, [selectedId]: d.rows }));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId, activeFilter, cache]);

  const currentData = cache[selectedId] ?? oraclePlus;

  const rows = useMemo(() => {
    const minMatchesThreshold = selectedId === "eternus" ? 50 : 200;
    return currentData
      .filter((r) => r.matches >= minMatchesThreshold)
      .map((r) => {
        const hero = getHero(r.hero_id);
        const wr = (r.wins / Math.max(r.matches, 1)) * 100;
        const avgKills = r.total_kills / r.matches;
        const avgDeaths = r.total_deaths / r.matches;
        const avgAssists = r.total_assists / r.matches;
        const avgSouls = Math.round(r.total_net_worth / r.matches);
        const avgDmg = Math.round(r.total_player_damage / r.matches);
        return {
          ...r,
          hero,
          wr,
          tier: getTier(wr),
          kda: `${avgKills.toFixed(1)} / ${avgDeaths.toFixed(1)} / ${avgAssists.toFixed(1)}`,
          avgSouls,
          avgDmg,
        };
      })
      .filter((r) =>
        r.hero.name.toLowerCase().includes(query.trim().toLowerCase())
      )
      .sort((a, b) => {
        if (sortBy === "matches") return b.matches - a.matches;
        if (sortBy === "souls") return b.avgSouls - a.avgSouls;
        if (sortBy === "dmg") return b.avgDmg - a.avgDmg;
        return b.wr - a.wr;
      });
  }, [currentData, selectedId, query, sortBy]);

  const totalMatches = useMemo(
    () => Math.round(rows.reduce((acc, r) => acc + r.matches, 0) / 12),
    [rows]
  );

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-100">
            {t("Тир-лист героев Deadlock", "Deadlock Hero Tier List")}
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            {t(
              `Ранг: ${activeFilter.labelRu} · ~${totalMatches.toLocaleString("ru-RU")} матчей (deadlock-api.com)`,
              `Rank: ${activeFilter.labelEn} · ~${totalMatches.toLocaleString("en-US")} matches (deadlock-api.com)`
            )}
          </p>
        </div>

        <div className="relative">
          <Search className="h-3.5 w-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Поиск героя...", "Filter hero...")}
            className="rounded-lg bg-[#161310] border border-[#322c23] pl-8 pr-3 py-2 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Official Deadlock Rank Selector Strip */}
      <div className="card p-3.5 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-stone-400">
          <span>
            {t(
              "Выбери ранг, чтобы увидеть мету именно на своём уровне:",
              "Pick a rank tier to inspect the exact meta at that MMR:"
            )}
          </span>
          {loading && (
            <span className="inline-flex items-center gap-1.5 text-amber-400 font-semibold">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {t("Загрузка...", "Loading...")}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {RANK_FILTERS.map((f) => {
            const active = f.id === selectedId;
            const rankMeta = f.tier ? RANK_TIERS[f.tier] : null;
            return (
              <button
                key={f.id}
                onClick={() => setSelectedId(f.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-all ${
                  active
                    ? "bg-amber-500/20 border-amber-500 text-amber-200 shadow-sm"
                    : "bg-[#12100e] border-[#2c261f] text-stone-300 hover:border-stone-500"
                }`}
              >
                {rankMeta && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={rankMeta.image}
                    alt={rankMeta.name}
                    className="h-4 w-4 object-contain shrink-0"
                  />
                )}
                <span>{lang === "ru" ? f.labelRu : f.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#322c23] text-xs uppercase text-stone-400">
              <th className="py-3 px-4">{t("Тир", "Tier")}</th>
              <th className="py-3 px-4">{t("Герой", "Hero")}</th>
              <th className="py-3 px-4">
                <button
                  onClick={() => setSortBy("wr")}
                  className="inline-flex items-center gap-1 hover:text-white"
                >
                  {t("Винрейт", "Winrate")}
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="py-3 px-4">
                <button
                  onClick={() => setSortBy("matches")}
                  className="inline-flex items-center gap-1 hover:text-white"
                >
                  {t("Матчей", "Matches")}
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="py-3 px-4">K / D / A</th>
              <th className="py-3 px-4">
                <button
                  onClick={() => setSortBy("souls")}
                  className="inline-flex items-center gap-1 hover:text-white"
                >
                  {t("Ср. души", "Avg Souls")}
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="py-3 px-4">
                <button
                  onClick={() => setSortBy("dmg")}
                  className="inline-flex items-center gap-1 hover:text-white"
                >
                  {t("Ср. урон", "Avg Damage")}
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#28231c]">
            {rows.map((r) => (
              <tr
                key={r.hero_id}
                className="hover:bg-white/[0.03] transition-colors"
              >
                <td className="py-3 px-4">
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-md border font-bold text-xs ${
                      TIER_COLORS[r.tier]
                    }`}
                  >
                    {r.tier}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <Link
                    href={`/builds/${r.hero_id}`}
                    className="flex items-center gap-3 group"
                  >
                    <HeroAvatar heroId={r.hero_id} size="sm" />
                    <div>
                      <div className="font-semibold text-stone-100 group-hover:text-amber-300 transition-colors">
                        {r.hero.name}
                      </div>
                      <div className="text-xs text-stone-500">{r.hero.role}</div>
                    </div>
                  </Link>
                </td>
                <td className="py-3 px-4 font-semibold">
                  <span
                    className={
                      r.wr >= 52
                        ? "text-emerald-400"
                        : r.wr < 48
                          ? "text-red-400"
                          : "text-stone-200"
                    }
                  >
                    {r.wr.toFixed(1)}%
                  </span>
                </td>
                <td className="py-3 px-4 text-stone-300">
                  {r.matches.toLocaleString("en-US")}
                </td>
                <td className="py-3 px-4 text-stone-300 font-mono text-xs">
                  {r.kda}
                </td>
                <td className="py-3 px-4 text-amber-300 font-medium">
                  {r.avgSouls.toLocaleString("en-US")}
                </td>
                <td className="py-3 px-4 text-stone-300">
                  {r.avgDmg.toLocaleString("en-US")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
