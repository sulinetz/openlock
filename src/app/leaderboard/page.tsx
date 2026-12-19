"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Loader2, Trophy } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { getAllHeroes } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";

interface LeaderboardEntry {
  rank: number;
  account_name: string;
  possible_account_ids?: number[];
  top_hero_ids?: number[];
}

const REGIONS = [
  { id: "Europe", label: "Europe" },
  { id: "NAmerica", label: "North America" },
  { id: "Asia", label: "Asia" },
  { id: "SAmerica", label: "South America" },
  { id: "Oceania", label: "Oceania" },
];

export default function LeaderboardPage() {
  const { t } = useApp();
  const heroes = useMemo(() => getAllHeroes(), []);
  const [region, setRegion] = useState("Europe");
  const [heroId, setHeroId] = useState<string>("");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const qs = heroId
      ? `region=${region}&hero=${heroId}`
      : `region=${region}`;
    fetch(`/api/leaderboard?${qs}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setEntries(Array.isArray(d.entries) ? d.entries : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [region, heroId]);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <Trophy className="h-3.5 w-3.5" />
          Global & Hero Leaderboards
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
          {t("Лидерборд Deadlock · Учись у Топ-1", "Deadlock Leaderboard · Study Top-1 Players")}
        </h1>
        <p className="text-sm text-stone-400 mt-1">
          {t(
            "Выбери регион и своего героя — открой профиль лучшего игрока мира на этом герое, его матчи и тайминги закупки.",
            "Filter by region and hero to inspect the #1 players' match histories, item timings, and 2D replays."
          )}
        </p>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {REGIONS.map((r) => (
            <button
              key={r.id}
              onClick={() => setRegion(r.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                region === r.id
                  ? "bg-amber-500 text-stone-950 border-amber-500"
                  : "bg-[#12100e] text-stone-300 border-[#322c23] hover:border-stone-500"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <select
          value={heroId}
          onChange={(e) => setHeroId(e.target.value)}
          className="rounded-lg bg-[#12100e] border border-[#322c23] px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
        >
          <option value="">
            {t("Все герои (Общий топ)", "All Heroes (Overall Top)")}
          </option>
          {heroes.map((h) => (
            <option key={h.id} value={String(h.id)}>
              {h.name}
            </option>
          ))}
        </select>
      </div>

      {/* Leaderboard Table */}
      <div className="card overflow-x-auto">
        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-stone-400 text-sm">
            <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
            {t("Загружаем топ игроков...", "Loading leaderboard...")}
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#322c23] text-xs uppercase text-stone-400">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">{t("Игрок", "Player")}</th>
                <th className="py-3 px-4">{t("Топ-герои", "Top Heroes")}</th>
                <th className="py-3 px-4 text-right">{t("Профиль", "Profile")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28231c]">
              {entries.map((e) => {
                const accId = e.possible_account_ids?.[0];
                return (
                  <tr key={`${e.rank}-${e.account_name}`} className="hover:bg-white/[0.03]">
                    <td className="py-3 px-4 font-black text-amber-400">
                      #{e.rank}
                    </td>
                    <td className="py-3 px-4 font-semibold text-stone-100">
                      {e.account_name}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        {(e.top_hero_ids ?? []).slice(0, 3).map((hid) => (
                          <HeroAvatar key={hid} heroId={hid} size="sm" />
                        ))}
                        {(!e.top_hero_ids || e.top_hero_ids.length === 0) &&
                          heroId && (
                            <HeroAvatar heroId={Number(heroId)} size="sm" />
                          )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {accId ? (
                        <Link
                          href={`/profile?account=${accId}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300"
                        >
                          {t("Матчи и билды", "Matches")}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <span className="text-xs text-stone-500">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
