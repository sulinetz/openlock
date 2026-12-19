"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Sparkles, Target } from "lucide-react";
import { useApp } from "@/lib/app-context";
import type { CoachGoal } from "@/lib/coach-engine";
import type { HeroStatRow, PlayerHeroStatRow } from "@/lib/deadlock-api";
import { evaluateHeroMastery } from "@/lib/hero-coach";
import { getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";
import { DeathPatternsCard } from "@/components/DeathPatternsCard";

export default function CoachPage() {
  const { lang, t, activeAccountId } = useApp();
  const [goals, setGoals] = useState<CoachGoal[]>([]);
  const [heroStats, setHeroStats] = useState<PlayerHeroStatRow[]>([]);
  const [benchmarks, setBenchmarks] = useState<HeroStatRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/player/${activeAccountId}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) {
          if (Array.isArray(d.goals)) setGoals(d.goals);
          if (Array.isArray(d.heroStats)) setHeroStats(d.heroStats);
          if (Array.isArray(d.oracleBenchmarks))
            setBenchmarks(d.oracleBenchmarks);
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
        <span>{t("Тренер анализирует последние 10 матчей...", "Coach is reviewing your last 10 matches...")}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" />
            {t("Персональный тренер · Account #", "Personal Coach · Account #")}
            {activeAccountId}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
            {t("Твои активные цели", "Your Active Goals")}
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            {t(
              "Автоматически выбраны на основе самых частых проседаний в последних 10 матчах против эталонов Oracle+.",
              "Automatically selected from your most frequent gaps across the last 10 matches vs Oracle+ benchmarks."
            )}
          </p>
        </div>
        <Link
          href="/drills"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400 hover:text-amber-300"
        >
          {t("Перейти к тренировкам", "Open Training Drills")}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {goals.length === 0 ? (
        <div className="card p-6 text-sm text-stone-400">
          {t(
            "Недостаточно матчей для построения целей. Проверь другой Steam Account ID.",
            "Not enough stored matches to build goals yet. Try another Steam Account ID."
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {goals.map((g, idx) => {
            const pct = Math.round(
              (g.passedMatches / Math.max(g.totalMatches, 1)) * 100
            );
            const isPrimary = idx < 2;
            return (
              <div
                key={g.id}
                className={`card p-6 space-y-4 ${
                  isPrimary ? "border-amber-500/40" : ""
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                      <Target className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-bold text-stone-100">
                          {lang === "ru" ? g.titleRu : g.titleEn}
                        </h2>
                        {isPrimary && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                            {t("Приоритет", "Priority")} #{idx + 1}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-400 mt-0.5">
                        {t("Цель: ", "Target: ")}
                        <span className="text-stone-200 font-medium">
                          {lang === "ru" ? g.targetRu : g.targetEn}
                        </span>
                        {" · "}
                        {t("Сейчас в среднем: ", "Current avg: ")}
                        <span className="text-amber-300 font-semibold">
                          {g.currentAvg}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-stone-100">
                      {g.passedMatches}/{g.totalMatches}
                    </div>
                    <div className="text-[11px] text-stone-500">
                      {t("матчей выполнено", "matches passed")}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-2.5 w-full rounded-full bg-[#12100e] overflow-hidden border border-[#2c261f]">
                  <div
                    className={`h-full rounded-full transition-all ${
                      pct >= 70
                        ? "bg-emerald-400"
                        : pct >= 40
                          ? "bg-amber-400"
                          : "bg-red-500"
                    }`}
                    style={{ width: `${Math.max(pct, 6)}%` }}
                  />
                </div>

                <div className="rounded-xl bg-[#12100e] border border-[#2a241d] p-4 flex items-start gap-2.5 text-xs text-stone-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{lang === "ru" ? g.drillRu : g.drillEn}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 10-Game Aggregated Death Pattern Audit & Heatmap */}
      <DeathPatternsCard />

      {/* Per-Hero Personal Coach Grid */}
      {heroStats.length > 0 && (
        <section className="space-y-3 pt-4">
          <div>
            <h2 className="text-xl font-bold text-stone-100">
              {t(
                "Персональный тренер по каждому твоему герою",
                "Hero-Specific Personal Coach"
              )}
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              {t(
                "Нажми на героя, чтобы увидеть конкретные точки роста (фарм, урон, выживаемость, пуш) относительно игроков Oracle+",
                "Click any hero to see your exact growth areas vs Oracle+ players"
              )}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {heroStats.slice(0, 12).map((hs) => {
              const hero = getHero(hs.hero_id);
              const bench = benchmarks.find((b) => b.hero_id === hs.hero_id);
              const rep = evaluateHeroMastery(hs, bench, hs.hero_id);
              return (
                <Link
                  key={hs.hero_id}
                  href={`/coach/${hs.hero_id}`}
                  className="card card-hover p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <HeroAvatar heroId={hs.hero_id} size="md" />
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-stone-100 truncate">
                          {hero.name}
                        </div>
                        <div className="text-xs text-stone-400">
                          {hs.matches_played} {t("игр", "games")} ·{" "}
                          {rep.winrate.toFixed(0)}% WR
                        </div>
                      </div>
                    </div>
                    <span className="h-9 w-9 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-300 font-black text-sm flex items-center justify-center shrink-0">
                      {rep.grade}
                    </span>
                  </div>
                  <div className="text-xs text-stone-300 line-clamp-2 border-t border-[#2a241d] pt-2.5">
                    {rep.weaknesses[0]
                      ? lang === "ru"
                        ? rep.weaknesses[0].adviceRu
                        : rep.weaknesses[0].adviceEn
                      : t(
                          "Все показатели на уровне Oracle+!",
                          "All metrics match Oracle+!"
                        )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
