"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Crosshair,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import type {
  HeroStatRow,
  PlayerHeroStatRow,
  PlayerMatchSummary,
  SteamProfileInfo,
} from "@/lib/deadlock-api";
import { evaluateHeroMastery } from "@/lib/hero-coach";
import { getHero } from "@/lib/heroes";
import { getHeroCounterplay } from "@/lib/hero-counterplay";
import { HeroAvatar } from "@/components/HeroAvatar";

interface PlayerApiPayload {
  accountId: number;
  steamProfile?: SteamProfileInfo | null;
  matches: PlayerMatchSummary[];
  heroStats: PlayerHeroStatRow[];
  oracleBenchmarks: HeroStatRow[];
}

const GRADE_STYLE: Record<string, string> = {
  S: "bg-amber-500/20 text-amber-300 border-amber-500/50",
  A: "bg-emerald-500/20 text-emerald-300 border-emerald-500/50",
  B: "bg-sky-500/20 text-sky-300 border-sky-500/50",
  C: "bg-stone-500/20 text-stone-300 border-stone-500/50",
  D: "bg-red-500/20 text-red-300 border-red-500/50",
};

export default function HeroSpecificCoachPage() {
  const { lang, t, activeAccountId } = useApp();
  const params = useParams<{ heroId: string }>();
  const heroId = Number(params.heroId);
  const hero = getHero(heroId);
  const counterGuide = getHeroCounterplay(heroId);

  const [payload, setPayload] = useState<PlayerApiPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/player/${activeAccountId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled) setPayload(d);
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
      <div className="flex items-center justify-center py-24 gap-2.5 text-stone-400">
        <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
        <span>
          {t(
            `Анализируем твою игру на ${hero.name} vs Oracle+...`,
            `Benchmarking your ${hero.name} stats vs Oracle+...`
          )}
        </span>
      </div>
    );
  }

  const playerName =
    payload?.steamProfile?.personaname || `Player #${activeAccountId}`;
  const playerHero = payload?.heroStats?.find((h) => h.hero_id === heroId);
  const oracleHero = payload?.oracleBenchmarks?.find(
    (b) => b.hero_id === heroId
  );
  const heroMatches = (payload?.matches ?? []).filter(
    (m) => m.hero_id === heroId
  );

  const report = playerHero
    ? evaluateHeroMastery(playerHero, oracleHero, heroId)
    : null;

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/builds/${heroId}`}
          className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-amber-300"
        >
          <ArrowLeft className="h-4 w-4" />
          {t(`К билдам и контрпикам ${hero.name}`, `Back to ${hero.name} Builds`)}
        </Link>
        <Link
          href="/coach"
          className="text-xs font-semibold text-amber-400 hover:text-amber-300"
        >
          {t("Все цели тренера →", "All Coach Goals →")}
        </Link>
      </div>

      {/* Hero Coach Header */}
      <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <HeroAvatar heroId={heroId} size="lg" />
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              {t("Персональный тренер по герою", "Hero-Specific Personal Coach")}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
              {playerName} · {hero.name}
            </h1>
            <p className="text-xs text-stone-400 mt-1">
              {report
                ? t(
                    `Сыграно матчей на герое: ${report.matchesPlayed} · Твой винрейт: ${report.winrate.toFixed(1)}% (Oracle+: ${report.oracleWinrate.toFixed(1)}%)`,
                    `Matches on hero: ${report.matchesPlayed} · Your WR: ${report.winrate.toFixed(1)}% (Oracle+: ${report.oracleWinrate.toFixed(1)}%)`
                  )
                : t(
                    "Пока нет сохранённых рейтинговых матчей на этом герое",
                    "No stored matches on this hero yet"
                  )}
            </p>
          </div>
        </div>

        {report && (
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-stone-400">
                {t("Мастерство vs Oracle+", "Mastery vs Oracle+")}
              </div>
              <div className="text-2xl font-black text-stone-100">
                {report.score}
                <span className="text-xs font-normal text-stone-500">/100</span>
              </div>
            </div>
            <div
              className={`h-14 w-14 rounded-2xl border-2 flex items-center justify-center text-2xl font-black ${
                GRADE_STYLE[report.grade]
              }`}
            >
              {report.grade}
            </div>
          </div>
        )}
      </div>

      {!report ? (
        <div className="card p-6 space-y-3">
          <h2 className="font-bold text-stone-100">
            {t(
              `У тебя пока 0 записанных игр на ${hero.name}`,
              `You have 0 recorded games on ${hero.name} so far`
            )}
          </h2>
          <p className="text-sm text-stone-400 leading-relaxed">
            {t(
              "Сыграй 1–2 матча на этом герое (и запусти наш бесплатный Tray-аплоадер), чтобы тренер сравнил твой фарм, урон, выживаемость и пуш с эталонами игроков Oracle+!",
              "Play 1–2 matches on this hero to unlock full metric-by-metric Oracle+ coaching!"
            )}
          </p>
          <Link
            href={`/builds/${heroId}`}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-4 py-2.5 text-xs"
          >
            <BookOpen className="h-4 w-4" />
            {t(`Изучить билд на ${hero.name}`, `View ${hero.name} Build`)}
          </Link>
        </div>
      ) : (
        <>
          {/* What Specifically YOU Need to Improve */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-100 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
              {t(
                `Что улучшить конкретно тебе на ${hero.name}`,
                `What You Specifically Should Improve on ${hero.name}`
              )}
            </h2>

            {report.weaknesses.length === 0 ? (
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/35 p-5 flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
                <div className="text-sm text-stone-200">
                  {t(
                    `Все 5 ключевых метрик на ${hero.name} уже соответствуют или превосходят эталон ранга Oracle+! Продолжай играть этим героем для подъёма MMR.`,
                    `All 5 core metrics on ${hero.name} already match or beat Oracle+ benchmarks!`
                  )}
                </div>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {report.weaknesses.slice(0, 2).map((w, idx) => (
                  <div
                    key={w.id}
                    className={`rounded-2xl p-5 border space-y-2.5 ${
                      w.light === "red"
                        ? "bg-red-500/10 border-red-500/35"
                        : "bg-amber-500/10 border-amber-500/35"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                        {t(`Точка роста #${idx + 1}`, `Focus Area #${idx + 1}`)}
                      </span>
                      <span className="text-xs font-mono text-stone-300">
                        {t("Ты", "You")}: <b>{w.playerVal}</b> · Oracle+:{" "}
                        <b>{w.oracleVal}</b>
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-stone-100">
                      {lang === "ru" ? w.labelRu : w.labelEn} (
                      {w.diffPct > 0 ? `+${w.diffPct}%` : `${w.diffPct}%`})
                    </h3>
                    <p className="text-xs text-stone-200 leading-relaxed">
                      {lang === "ru" ? w.adviceRu : w.adviceEn}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* All 5 Metrics Traffic-Light Table */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-100">
              {t(
                `Все метрики твоей игры на ${hero.name} vs Oracle+`,
                `Full ${hero.name} Metric Comparison vs Oracle+`
              )}
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {report.metrics.map((m) => {
                const dot =
                  m.light === "green"
                    ? "bg-emerald-400"
                    : m.light === "yellow"
                      ? "bg-amber-400"
                      : "bg-red-500";
                const border =
                  m.light === "green"
                    ? "border-emerald-500/30"
                    : m.light === "yellow"
                      ? "border-amber-500/30"
                      : "border-red-500/35";
                return (
                  <div
                    key={m.id}
                    className={`card p-4 border ${border} flex flex-col justify-between gap-3`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 font-bold text-xs text-stone-100">
                          <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
                          {lang === "ru" ? m.labelRu : m.labelEn}
                        </span>
                        <span
                          className={`text-xs font-mono font-bold ${
                            m.diffPct >= 0 ? "text-emerald-400" : "text-amber-300"
                          }`}
                        >
                          {m.diffPct >= 0 ? `+${m.diffPct}%` : `${m.diffPct}%`}
                        </span>
                      </div>
                      <p className="text-xs text-stone-400 leading-relaxed">
                        {lang === "ru" ? m.adviceRu : m.adviceEn}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2.5 border-t border-[#2a241d]">
                      <span>
                        {t("Ты: ", "You: ")}
                        <b className="text-stone-100">{m.playerVal}</b>
                      </span>
                      <span>
                        Oracle+:{" "}
                        <b className="text-amber-300">{m.oracleVal}</b>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Hero-Specific Drills */}
          <section className="card p-5 space-y-3">
            <h2 className="font-bold text-sm text-amber-300 flex items-center gap-2">
              <Crosshair className="h-4 w-4" />
              {t(
                `Чеклист на следующий матч за ${hero.name} (знай свои уязвимости)`,
                `Next-Match Checklist for ${hero.name}`
              )}
            </h2>
            <p className="text-xs text-stone-300 leading-relaxed">
              {t(
                "Как сильные игроки будут контрить тебя на этом герое — учитывай это заранее при выборе позиции и защитных слотов:",
                "How strong opponents will try to counter you on this hero — plan your positioning and items ahead:"
              )}
            </p>
            <ul className="space-y-1.5 text-xs text-stone-300 list-disc pl-5">
              {(lang === "ru" ? counterGuide.tipsRu : counterGuide.tipsEn).map(
                (tip, i) => (
                  <li key={i}>{tip}</li>
                )
              )}
            </ul>
          </section>

          {/* Recent Matches on This Hero */}
          {heroMatches.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-stone-100">
                {t(
                  `Твои последние матчи на ${hero.name}`,
                  `Your Recent Matches on ${hero.name}`
                )}
              </h2>
              <div className="space-y-2">
                {heroMatches.slice(0, 8).map((m) => {
                  const won = m.player_team === m.match_result;
                  const mins = Math.round(m.match_duration_s / 60);
                  const spm = Math.round(m.net_worth / Math.max(mins, 1));
                  return (
                    <Link
                      key={m.match_id}
                      href={`/match/${m.match_id}?account=${activeAccountId}`}
                      className="card card-hover p-4 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <HeroAvatar heroId={heroId} size="sm" />
                        <div>
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded ${
                              won
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-red-500/15 text-red-300"
                            }`}
                          >
                            {won ? t("Победа", "WIN") : t("Поражение", "LOSS")}
                          </span>
                          <span className="text-xs font-mono text-stone-400 ml-2.5">
                            #{m.match_id}
                          </span>
                          <span className="text-xs text-stone-500 ml-2 inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {mins}m
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-5 text-xs">
                        <span className="font-mono font-bold text-stone-100">
                          {m.player_kills}/{m.player_deaths}/{m.player_assists}
                        </span>
                        <span className="text-amber-300 font-semibold">
                          {spm} {t("душ/м", "spm")}
                        </span>
                        <span className="text-amber-400 font-semibold inline-flex items-center gap-1">
                          {t("Разбор", "Review")}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
