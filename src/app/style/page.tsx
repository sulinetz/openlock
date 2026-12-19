"use client";

import { useEffect, useState } from "react";
import { Compass, Loader2 } from "lucide-react";
import { useApp } from "@/lib/app-context";
import type { PlayerHeroStatRow, PlayerMatchSummary } from "@/lib/deadlock-api";
import { getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";
import { detectBehaviorPatterns } from "@/lib/player-patterns";
import { PatternBadges } from "@/components/PatternBadges";
import { DeathPatternsCard } from "@/components/DeathPatternsCard";

export default function PlayStylePage() {
  const { lang, t, activeAccountId } = useApp();
  const [matches, setMatches] = useState<PlayerMatchSummary[]>([]);
  const [heroStats, setHeroStats] = useState<PlayerHeroStatRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/player/${activeAccountId}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) {
          setMatches(d.matches || []);
          setHeroStats(d.heroStats || []);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeAccountId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 gap-3 text-stone-400">
        <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
        <span>{t("Считаем стиль игры...", "Calculating play style...")}</span>
      </div>
    );
  }

  const avgSpm =
    matches.length > 0
      ? matches.reduce(
          (a, m) => a + m.net_worth / Math.max(m.match_duration_s / 60, 1),
          0
        ) / matches.length
      : 0;
  const avgDeaths =
    matches.length > 0
      ? matches.reduce((a, m) => a + m.player_deaths, 0) / matches.length
      : 0;
  const avgKa =
    matches.length > 0
      ? matches.reduce((a, m) => a + m.player_kills + m.player_assists, 0) /
        matches.length
      : 0;
  const avgLhpm =
    matches.length > 0
      ? matches.reduce(
          (a, m) => a + m.last_hits / Math.max(m.match_duration_s / 60, 1),
          0
        ) / matches.length
      : 0;

  const pillars = [
    {
      label: t("Фарм и экономика", "Farming & Economy"),
      score: Math.min(100, Math.round((avgSpm / 1200) * 100)),
      detail: `${Math.round(avgSpm)} ${t("душ/мин", "souls/min")}`,
    },
    {
      label: t("Выживаемость", "Survivability"),
      score: Math.min(100, Math.max(15, Math.round((1 - avgDeaths / 12) * 100))),
      detail: `${avgDeaths.toFixed(1)} ${t("смертей/матч", "deaths/match")}`,
    },
    {
      label: t("Участие в драках", "Teamfight Impact"),
      score: Math.min(100, Math.round((avgKa / 18) * 100)),
      detail: `${avgKa.toFixed(1)} K+A / ${t("матч", "match")}`,
    },
    {
      label: t("Лайнинг (добивания)", "Laning (Last Hits)"),
      score: Math.min(100, Math.round((avgLhpm / 6.5) * 100)),
      detail: `${avgLhpm.toFixed(1)} LH / ${t("мин", "min")}`,
    },
  ];

  const patterns = detectBehaviorPatterns(matches, heroStats);

  return (
    <div className="space-y-8 pb-12">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <Compass className="h-3.5 w-3.5" />
          Account #{activeAccountId}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
          {t("Стиль игры и прогресс по всем героям", "Play Style & All-Hero Progress")}
        </h1>
        <p className="text-sm text-stone-400 mt-1">
          {t(
            "Агрегация по последним матчам vs Oracle+. Все герои открыты бесплатно.",
            "Aggregated across your recent matches vs Oracle+. Every hero unlocked for free."
          )}
        </p>
      </div>

      {/* Porofessor Behavior Patterns Detailed Breakdown */}
      {patterns.length > 0 && (
        <section className="card p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-stone-100">
              {t("Твои игровые паттерны поведения", "Detected Playstyle & Behavior Patterns")}
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              {t(
                "Зелёные — сильные стороны, жёлтые — особенности стиля, красные — вредные привычки, которые тормозят рост ранга.",
                "Green = strengths, amber = playstyle traits, red = habits costing you wins."
              )}
            </p>
          </div>
          <PatternBadges patterns={patterns} />
          <div className="grid md:grid-cols-2 gap-3 pt-2">
            {patterns.map((p) => (
              <div
                key={`detail-${p.id}`}
                className={`rounded-xl bg-[#12100e] border p-3.5 space-y-1 text-xs ${
                  p.tone === "good"
                    ? "border-emerald-500/25"
                    : p.tone === "bad"
                      ? "border-red-500/30"
                      : "border-amber-500/25"
                }`}
              >
                <div className="font-bold text-stone-100">
                  {lang === "ru" ? p.labelRu : p.labelEn}
                </div>
                <p className="text-stone-400">
                  {lang === "ru" ? p.detailRu : p.detailEn}
                </p>
                {p.fixRu && (
                  <p className="text-amber-300 pt-0.5">
                    <b>{t("Совет: ", "Fix: ")}</b>
                    {lang === "ru" ? p.fixRu : p.fixEn}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 10-Game Aggregated Death Pattern Audit & Heatmap */}
      <DeathPatternsCard />

      {/* 4 Pillars */}
      <div className="grid sm:grid-cols-2 gap-4">
        {pillars.map((p) => (
          <div key={p.label} className="card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-stone-100 text-sm">{p.label}</span>
              <span className="text-xs font-mono text-amber-300">{p.detail}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#12100e] overflow-hidden border border-[#2c261f]">
              <div
                className={`h-full rounded-full ${
                  p.score >= 75
                    ? "bg-emerald-400"
                    : p.score >= 50
                      ? "bg-amber-400"
                      : "bg-red-500"
                }`}
                style={{ width: `${p.score}%` }}
              />
            </div>
            <div className="text-right text-xs text-stone-400">{p.score}/100</div>
          </div>
        ))}
      </div>

      {/* Full Hero Pool Table */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-stone-100">
          {t("Прогресс по всем героям", "Progress Across All Heroes")}
        </h2>
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#322c23] text-xs uppercase text-stone-400">
                <th className="py-3 px-4">{t("Герой", "Hero")}</th>
                <th className="py-3 px-4">{t("Матчей", "Matches")}</th>
                <th className="py-3 px-4">{t("Винрейт", "Winrate")}</th>
                <th className="py-3 px-4">{t("Душ/мин", "Souls/min")}</th>
                <th className="py-3 px-4">{t("Урон/мин", "Dmg/min")}</th>
                <th className="py-3 px-4">{t("Смертей/мин", "Deaths/min")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28231c]">
              {heroStats.map((h) => {
                const hero = getHero(h.hero_id);
                const wr = (h.wins / Math.max(h.matches_played, 1)) * 100;
                return (
                  <tr key={h.hero_id} className="hover:bg-white/[0.03]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <HeroAvatar heroId={h.hero_id} size="sm" />
                        <span className="font-semibold text-stone-100">
                          {hero.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-stone-300">
                      {h.matches_played}
                    </td>
                    <td
                      className={`py-3 px-4 font-bold ${
                        wr >= 52
                          ? "text-emerald-400"
                          : wr < 48
                            ? "text-red-400"
                            : "text-stone-200"
                      }`}
                    >
                      {wr.toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-amber-300 font-medium">
                      {Math.round(h.networth_per_min)}
                    </td>
                    <td className="py-3 px-4 text-stone-300">
                      {Math.round(h.damage_per_min)}
                    </td>
                    <td className="py-3 px-4 text-stone-300">
                      {h.deaths_per_min.toFixed(2)}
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
