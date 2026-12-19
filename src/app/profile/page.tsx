"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Clock,
  Loader2,
  Sparkles,
  Swords,
  TrendingUp,
  Users,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import type {
  PlayerHeroStatRow,
  PlayerMatchSummary,
  PlayerRankResponse,
  SteamProfileInfo,
} from "@/lib/deadlock-api";
import { getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";
import { RankBadge } from "@/components/RankBadge";
import { ProfileAnalyticsCharts } from "@/components/ProfileAnalyticsCharts";
import { PatternBadges } from "@/components/PatternBadges";
import { detectBehaviorPatterns } from "@/lib/player-patterns";

interface PeerRow {
  accountId: number;
  personaName: string;
  avatar: string;
  wins: number;
  matches: number;
}

interface PlayerPayload {
  accountId: number;
  steamProfile?: SteamProfileInfo | null;
  rank?: PlayerRankResponse | null;
  topMates?: PeerRow[];
  topNemeses?: PeerRow[];
  matches: PlayerMatchSummary[];
  heroStats: PlayerHeroStatRow[];
}

function ProfileContent() {
  const { t, activeAccountId, setActiveAccountId } = useApp();
  const searchParams = useSearchParams();
  const paramAcc = searchParams.get("account");
  const accountId =
    paramAcc && /^\d+$/.test(paramAcc) ? Number(paramAcc) : activeAccountId;

  const [data, setData] = useState<PlayerPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (paramAcc && /^\d+$/.test(paramAcc)) {
      setActiveAccountId(Number(paramAcc));
    }
  }, [paramAcc, setActiveAccountId]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetch(`/api/player/${accountId}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch(() => {
        if (!cancelled)
          setError(
            t(
              "Не удалось загрузить историю матчей из deadlock-api.com",
              "Failed to load match history from deadlock-api.com"
            )
          );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [accountId, t]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 gap-3 text-stone-400">
        <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
        <span>{t("Загружаем матчи игрока...", "Loading player matches...")}</span>
      </div>
    );
  }

  if (error || !data) {
    return <div className="card p-6 text-red-400 text-sm">{error}</div>;
  }

  const wins = data.matches.filter(
    (m) => m.player_team === m.match_result
  ).length;
  const wr =
    data.matches.length > 0
      ? ((wins / data.matches.length) * 100).toFixed(1)
      : "0";
  const avgSpm =
    data.matches.length > 0
      ? Math.round(
          data.matches.reduce(
            (acc, m) => acc + m.net_worth / Math.max(m.match_duration_s / 60, 1),
            0
          ) / data.matches.length
        )
      : 0;
  const avgDeaths =
    data.matches.length > 0
      ? (
          data.matches.reduce((acc, m) => acc + m.player_deaths, 0) /
          data.matches.length
        ).toFixed(1)
      : "0";
  const patterns = detectBehaviorPatterns(data.matches, data.heroStats);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {data.steamProfile?.avatarfull || data.steamProfile?.avatarmedium ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={
                data.steamProfile.avatarfull || data.steamProfile.avatarmedium
              }
              alt={data.steamProfile.personaname || "Avatar"}
              className="h-14 w-14 rounded-2xl border border-amber-500/40 object-cover shadow-md shrink-0"
            />
          ) : null}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              {t("Профиль игрока · Безлимитный разбор", "Player Profile · Unlimited Analysis")}
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-stone-100">
                {data.steamProfile?.personaname || `Account #${data.accountId}`}
              </h1>
              <RankBadge badge={data.rank?.badge} size="md" />
            </div>
            <p className="text-xs text-stone-400 mt-1">
              ID: {data.accountId} ·{" "}
              {t(
                `Матчей: ${data.matches.length} · Прогресс по всем героям открыт бесплатно`,
                `Matches: ${data.matches.length} · Progress on all heroes unlocked for free`
              )}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/coach"
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold px-4 py-2 text-xs transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            {t("Цели от тренера", "Coach Goals")}
          </Link>
          <Link
            href="/style"
            className="inline-flex items-center gap-2 rounded-lg bg-[#24201a] hover:bg-[#2d271f] border border-[#3a3328] text-stone-100 font-semibold px-4 py-2 text-xs transition-colors"
          >
            <TrendingUp className="h-4 w-4 text-amber-400" />
            {t("Стиль игры", "Play Style")}
          </Link>
        </div>
      </div>

      {/* Porofessor-style Behavior Patterns */}
      {patterns.length > 0 && (
        <section className="card p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400">
              {t(
                "Паттерны поведения игрока (нажми на бейдж для подробностей)",
                "Player Behavior Patterns (click any badge for details)"
              )}
            </h2>
            <span className="text-[11px] text-stone-500">
              {patterns.length} {t("тегов", "tags")}
            </span>
          </div>
          <PatternBadges patterns={patterns} />
        </section>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="card p-4">
          <div className="text-xs text-stone-400">{t("Винрейт (посл. матчи)", "Recent Winrate")}</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{wr}%</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-stone-400">{t("Душ / мин", "Souls / min")}</div>
          <div className="text-2xl font-bold text-amber-300 mt-1">
            {avgSpm.toLocaleString("en-US")}
          </div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-stone-400">{t("Смертей / матч", "Deaths / match")}</div>
          <div className="text-2xl font-bold text-stone-100 mt-1">{avgDeaths}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-stone-400">{t("Героев в пуле", "Heroes Played")}</div>
          <div className="text-2xl font-bold text-stone-100 mt-1">
            {data.heroStats.length}
          </div>
        </div>
      </div>

      {/* Trend Charts, Match Duration WR & Tilt Detector */}
      <ProfileAnalyticsCharts matches={data.matches} />

      {/* All Heroes Progress (Free!) */}
      {data.heroStats.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-stone-100">
            {t("Твои герои (все открыты бесплатно)", "Your Heroes (All Unlocked Free)")}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.heroStats.slice(0, 9).map((h) => {
              const hero = getHero(h.hero_id);
              const heroWr = (h.wins / Math.max(h.matches_played, 1)) * 100;
              return (
                <div
                  key={h.hero_id}
                  className="card p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <HeroAvatar heroId={h.hero_id} size="md" />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-stone-100 truncate">
                        {hero.name}
                      </div>
                      <div className="text-xs text-stone-400">
                        {h.matches_played} {t("матчей", "matches")} ·{" "}
                        {Math.round(h.networth_per_min)} {t("душ/м", "spm")}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`font-bold text-sm ${
                        heroWr >= 52
                          ? "text-emerald-400"
                          : heroWr < 48
                            ? "text-red-400"
                            : "text-stone-200"
                      }`}
                    >
                      {heroWr.toFixed(0)}%
                    </div>
                    <div className="text-[11px] text-stone-500">WR</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Top Duo Teammates & Nemeses */}
      {((data.topMates && data.topMates.length > 0) ||
        (data.topNemeses && data.topNemeses.length > 0)) && (
        <section className="grid md:grid-cols-2 gap-4">
          {data.topMates && data.topMates.length > 0 && (
            <div className="card p-5 space-y-3">
              <h2 className="font-bold text-sm text-emerald-300 flex items-center gap-2">
                <Users className="h-4 w-4" />
                {t("Лучшие тиммейты (Совместные игры)", "Top Duo / Party Teammates")}
              </h2>
              <div className="space-y-2">
                {data.topMates.map((m) => {
                  const mWr = ((m.wins / Math.max(m.matches, 1)) * 100).toFixed(0);
                  return (
                    <Link
                      key={m.accountId}
                      href={`/profile?account=${m.accountId}`}
                      className="flex items-center justify-between rounded-lg bg-[#12100e] border border-[#2a241d] hover:border-emerald-500/40 px-3 py-2 text-xs transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {m.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={m.avatar}
                            alt={m.personaName}
                            className="h-7 w-7 rounded-md object-cover border border-white/10 shrink-0"
                          />
                        ) : null}
                        <span className="font-semibold text-stone-100 truncate">
                          {m.personaName}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-bold text-emerald-400">{mWr}% WR</span>
                        <span className="text-stone-500 ml-2">
                          ({m.wins}W / {m.matches}G)
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {data.topNemeses && data.topNemeses.length > 0 && (
            <div className="card p-5 space-y-3">
              <h2 className="font-bold text-sm text-red-400 flex items-center gap-2">
                <Swords className="h-4 w-4" />
                {t("Частые соперники (Заклятые враги)", "Frequent Opponents & Nemeses")}
              </h2>
              <div className="space-y-2">
                {data.topNemeses.map((e) => {
                  const eWr = ((e.wins / Math.max(e.matches, 1)) * 100).toFixed(0);
                  return (
                    <Link
                      key={e.accountId}
                      href={`/profile?account=${e.accountId}`}
                      className="flex items-center justify-between rounded-lg bg-[#12100e] border border-[#2a241d] hover:border-red-500/40 px-3 py-2 text-xs transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {e.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={e.avatar}
                            alt={e.personaName}
                            className="h-7 w-7 rounded-md object-cover border border-white/10 shrink-0"
                          />
                        ) : null}
                        <span className="font-semibold text-stone-100 truncate">
                          {e.personaName}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`font-bold ${
                            Number(eWr) >= 50 ? "text-emerald-400" : "text-red-400"
                          }`}
                        >
                          {eWr}% WR
                        </span>
                        <span className="text-stone-500 ml-2">
                          ({e.wins}W / {e.matches}G)
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Match History */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-stone-100 flex items-center gap-2">
          <Activity className="h-5 w-5 text-amber-400" />
          {t("Последние матчи — нажми для разбора", "Recent Matches — Click to Analyze")}
        </h2>

        {data.matches.length === 0 ? (
          <div className="card p-6 text-sm text-stone-400">
            {t(
              "В базе deadlock-api.com пока нет сохранённых матчей для этого аккаунта. Установите наш бесплатный локальный аплоадер, чтобы матчи появлялись через минуту после игры.",
              "No stored matches found for this account yet. Use our free local uploader to ingest matches right after you play."
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {data.matches.map((m) => {
              const won = m.player_team === m.match_result;
              const hero = getHero(m.hero_id);
              const mins = Math.round(m.match_duration_s / 60);
              const spm = Math.round(m.net_worth / Math.max(mins, 1));
              return (
                <Link
                  key={m.match_id}
                  href={`/match/${m.match_id}?account=${data.accountId}`}
                  className="card card-hover p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-1.5 h-11 rounded-full ${
                        won ? "bg-emerald-400" : "bg-red-500"
                      }`}
                    />
                    <HeroAvatar heroId={m.hero_id} size="md" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-stone-100">
                          {hero.name}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                            won
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-red-500/15 text-red-300"
                          }`}
                        >
                          {won ? t("Победа", "WIN") : t("Поражение", "LOSS")}
                        </span>
                      </div>
                      <div className="text-xs text-stone-400 flex items-center gap-3 mt-1">
                        <span className="font-mono">#{m.match_id}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {mins}m
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 text-sm">
                    <div className="text-center">
                      <div className="font-mono font-bold text-stone-100">
                        {m.player_kills} / {m.player_deaths} / {m.player_assists}
                      </div>
                      <div className="text-[11px] text-stone-500">K / D / A</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-amber-300">
                        {m.net_worth.toLocaleString("en-US")}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {spm} / min
                      </div>
                    </div>
                    <div className="text-center hidden md:block">
                      <div className="font-semibold text-stone-200">
                        {m.last_hits} ({m.denies})
                      </div>
                      <div className="text-[11px] text-stone-500">LH (Den)</div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                      {t("Разбор", "Review")}
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24 text-stone-400">
          Loading...
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
