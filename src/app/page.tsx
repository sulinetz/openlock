"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Crosshair,
  Film,
  Loader2,
  LogIn,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import {
  DEMO_ACCOUNT_ID,
  normalizeSteamAccountId,
  type PlayerMatchSummary,
} from "@/lib/deadlock-api";
import type { CoachGoal } from "@/lib/coach-engine";
import { FEATURED_HERO_IDS, getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";

interface DashboardSummary {
  matches: PlayerMatchSummary[];
  goals: CoachGoal[];
}

export default function HomePage() {
  const { lang, t, session, setActiveAccountId } = useApp();
  const router = useRouter();
  const [steamInput, setSteamInput] = useState("");
  const [matchInput, setMatchInput] = useState("");
  const [error, setError] = useState("");
  const [dash, setDash] = useState<DashboardSummary | null>(null);
  const [dashLoading, setDashLoading] = useState(false);

  useEffect(() => {
    if (!session?.accountId) {
      setDash(null);
      return;
    }
    let cancelled = false;
    setDashLoading(true);
    fetch(`/api/player/${session.accountId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d) {
          setDash({
            matches: Array.isArray(d.matches) ? d.matches : [],
            goals: Array.isArray(d.goals) ? d.goals : [],
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setDashLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [session?.accountId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const id = normalizeSteamAccountId(steamInput);
    if (!id) {
      setError(
        t(
          "Введите числовой Steam64 ID или Account ID (например, 29436163)",
          "Enter a numeric Steam64 ID or Account ID (e.g. 29436163)"
        )
      );
      return;
    }
    setError("");
    setActiveAccountId(id);
    router.push(`/profile?account=${id}`);
  };

  const handleMatchLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = matchInput.trim().replace(/^#/, "");
    const m = cleaned.match(/(\d{6,})/);
    if (!m) return;
    router.push(`/match/${m[1]}`);
  };

  const openDemo = () => {
    setActiveAccountId(DEMO_ACCOUNT_ID);
    router.push(`/profile?account=${DEMO_ACCOUNT_ID}`);
  };

  // Compute authenticated dashboard stats
  const recentMatches = dash?.matches ?? [];
  const wins = recentMatches.filter(
    (m) => m.player_team === m.match_result
  ).length;
  const wr =
    recentMatches.length > 0
      ? ((wins / recentMatches.length) * 100).toFixed(1)
      : "—";
  const avgSpm =
    recentMatches.length > 0
      ? Math.round(
          recentMatches.reduce(
            (acc, m) => acc + m.net_worth / Math.max(m.match_duration_s / 60, 1),
            0
          ) / recentMatches.length
        )
      : 0;
  const avgDeaths =
    recentMatches.length > 0
      ? (
          recentMatches.reduce((acc, m) => acc + m.player_deaths, 0) /
          recentMatches.length
        ).toFixed(1)
      : "—";
  const topGoal = dash?.goals?.[0] ?? null;

  return (
    <div className="space-y-10 pb-12">
      {/* Authenticated Personal Dashboard vs Guest Hero */}
      {session ? (
        <section className="space-y-5">
          <div className="card p-6 sm:p-8 relative overflow-hidden">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                {session.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={session.avatar}
                    alt={session.personaName || "Steam avatar"}
                    className="h-16 w-16 rounded-2xl border-2 border-amber-500/50 object-cover shadow-lg"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-stone-950 font-black text-2xl flex items-center justify-center shadow-lg">
                    {(session.personaName || "OL").slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {t("Steam подключён · Безлимитный доступ", "Steam Connected · Unlimited Access")}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1.5">
                    {session.personaName || `Player #${session.accountId}`}
                  </h1>
                  <p className="text-xs text-stone-400 font-mono">
                    Account ID: {session.accountId}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Link
                  href={`/profile?account=${session.accountId}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-4 py-2.5 text-xs sm:text-sm transition-colors"
                >
                  <Activity className="h-4 w-4" />
                  {t("Мои матчи", "My Matches")}
                </Link>
                <Link
                  href="/coach"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#24201a] hover:bg-[#2d271f] border border-[#3a3328] text-stone-100 font-semibold px-4 py-2.5 text-xs sm:text-sm transition-colors"
                >
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  {t("Тренер", "Coach")}
                </Link>
                <Link
                  href="/style"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#24201a] hover:bg-[#2d271f] border border-[#3a3328] text-stone-100 font-semibold px-4 py-2.5 text-xs sm:text-sm transition-colors"
                >
                  <Compass className="h-4 w-4 text-amber-400" />
                  {t("Стиль игры", "Play Style")}
                </Link>
              </div>
            </div>

            {/* Live Personal KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              <div className="rounded-xl bg-[#12100e] border border-[#2c261f] p-4">
                <div className="text-xs text-stone-400">
                  {t("Винрейт (посл. игры)", "Recent Winrate")}
                </div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  {dashLoading ? "..." : wr === "—" ? "—" : `${wr}%`}
                </div>
              </div>
              <div className="rounded-xl bg-[#12100e] border border-[#2c261f] p-4">
                <div className="text-xs text-stone-400">
                  {t("Душ / мин", "Souls / min")}
                </div>
                <div className="text-2xl font-bold text-amber-300 mt-1">
                  {dashLoading ? "..." : avgSpm ? avgSpm.toLocaleString("en-US") : "—"}
                </div>
              </div>
              <div className="rounded-xl bg-[#12100e] border border-[#2c261f] p-4">
                <div className="text-xs text-stone-400">
                  {t("Смертей / матч", "Deaths / match")}
                </div>
                <div className="text-2xl font-bold text-stone-100 mt-1">
                  {dashLoading ? "..." : avgDeaths}
                </div>
              </div>
              <div className="rounded-xl bg-[#12100e] border border-[#2c261f] p-4">
                <div className="text-xs text-stone-400">
                  {t("Загружено матчей", "Loaded Matches")}
                </div>
                <div className="text-2xl font-bold text-stone-100 mt-1">
                  {dashLoading ? "..." : recentMatches.length}
                </div>
              </div>
            </div>

            {/* Active Coach Priority Goal */}
            {topGoal && (
              <Link
                href="/coach"
                className="mt-4 rounded-xl bg-amber-500/10 border border-amber-500/30 hover:border-amber-500/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Target className="h-5 w-5 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-amber-300 uppercase">
                      {t("Главная цель от тренера", "Top Coach Focus")}
                    </div>
                    <div className="text-sm font-semibold text-stone-100">
                      {lang === "ru" ? topGoal.titleRu : topGoal.titleEn} —{" "}
                      <span className="text-stone-300 font-normal">
                        {lang === "ru" ? topGoal.targetRu : topGoal.targetEn}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-amber-400 inline-flex items-center gap-1 shrink-0">
                  {topGoal.passedMatches}/{topGoal.totalMatches}{" "}
                  {t("выполнено", "passed")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            )}
          </div>

          {/* Last 3 Matches Quick List */}
          {dashLoading ? (
            <div className="card p-6 flex items-center gap-2 text-sm text-stone-400">
              <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
              {t("Загружаем последние матчи...", "Loading recent matches...")}
            </div>
          ) : recentMatches.length > 0 ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-stone-100">
                  {t("Последние матчи", "Your Recent Matches")}
                </h2>
                <Link
                  href={`/profile?account=${session.accountId}`}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
                >
                  {t("Все матчи", "All matches")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid md:grid-cols-3 gap-3">
                {recentMatches.slice(0, 3).map((m) => {
                  const won = m.player_team === m.match_result;
                  const hero = getHero(m.hero_id);
                  const mins = Math.round(m.match_duration_s / 60);
                  return (
                    <Link
                      key={m.match_id}
                      href={`/match/${m.match_id}?account=${session.accountId}`}
                      className="card card-hover p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <HeroAvatar heroId={m.hero_id} size="md" />
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-stone-100 truncate">
                            {hero.name}
                          </div>
                          <div className="text-xs text-stone-400 flex items-center gap-2">
                            <span
                              className={
                                won ? "text-emerald-400 font-semibold" : "text-red-400 font-semibold"
                              }
                            >
                              {won ? t("Победа", "WIN") : t("Поражение", "LOSS")}
                            </span>
                            <span className="inline-flex items-center gap-0.5">
                              <Clock className="h-3 w-3" />
                              {mins}m
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono text-xs font-bold text-stone-200">
                          {m.player_kills}/{m.player_deaths}/{m.player_assists}
                        </div>
                        <div className="text-[11px] text-amber-400 font-semibold mt-0.5">
                          {t("Разбор →", "Review →")}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Compact Bar: Inspect Any Match by ID or Link */}
          <form
            onSubmit={handleMatchLookup}
            className="card p-4 flex flex-col sm:flex-row sm:items-center gap-3"
          >
            <div className="flex items-center gap-2 text-xs text-stone-300 shrink-0">
              <Film className="h-4 w-4 text-amber-400" />
              <span>{t("Разобрать отдельную игру по Match ID:", "Inspect a specific match by ID:")}</span>
            </div>
            <div className="flex gap-2 flex-1">
              <input
                type="text"
                value={matchInput}
                onChange={(e) => setMatchInput(e.target.value)}
                placeholder="108621309"
                className="flex-1 rounded-lg bg-[#12100e] border border-[#322c23] px-3 py-1.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#24201a] hover:bg-amber-500 hover:text-stone-950 border border-[#3a3328] text-stone-200 font-semibold px-3.5 py-1.5 text-xs transition-colors"
              >
                {t("Открыть матч", "Open Match")}
              </button>
            </div>
          </form>
        </section>
      ) : (
        /* Guest Hero Section */
        <section className="card p-6 sm:p-10 relative overflow-hidden">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-300 mb-5">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t(
              "100% бесплатно навсегда · Без Pro-подписок · Open Source",
              "100% Free Forever · No Pro Paywalls · Open Source"
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-stone-100 max-w-3xl leading-tight">
            {t(
              "Узнай, почему проиграл матч в Deadlock",
              "Find out why you lost your Deadlock match"
            )}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-stone-300 max-w-2xl leading-relaxed">
            {t(
              "Персональный тренер по Deadlock: разбирает каждый матч за секунды, сравнивает с игроками Oracle+, строит 2D-карту смертей и превращает ошибки в короткие тренировки. Полностью бесплатно и без дневных лимитов.",
              "Your personal Deadlock coach: reviews every match in seconds, compares you against Oracle+ players, plots a 2D death map, and turns mistakes into short drills. Completely free with zero daily limits."
            )}
          </p>

          {/* Primary Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="/api/auth/steam"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-5 py-3 text-sm transition-colors shadow-lg shadow-amber-500/20"
            >
              <LogIn className="h-4 w-4" />
              {t("Войти через Steam", "Sign in with Steam")}
            </a>
            <button
              onClick={openDemo}
              className="inline-flex items-center gap-2 rounded-xl bg-[#24201a] hover:bg-[#2d271f] border border-[#3a3328] text-stone-100 font-semibold px-5 py-3 text-sm transition-colors"
            >
              <Sparkles className="h-4 w-4 text-amber-400" />
              {t("Открыть живой Демо-профиль", "Try Live Demo Profile")}
            </button>
          </div>

          {/* Direct Steam ID Lookup */}
          <form onSubmit={handleSearch} className="mt-6 max-w-xl">
            <label className="block text-xs text-stone-400 mb-1.5">
              {t(
                "Или посмотрите любой профиль без входа (Steam64 ID или Account ID):",
                "Or inspect any player without signing in (Steam64 ID or Account ID):"
              )}
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={steamInput}
                  onChange={(e) => setSteamInput(e.target.value)}
                  placeholder="29436163 / 76561197989701891"
                  className="w-full rounded-xl bg-[#12100e] border border-[#322c23] pl-10 pr-4 py-2.5 text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-stone-100 hover:bg-white text-stone-950 font-semibold px-4 py-2.5 text-sm transition-colors"
              >
                {t("Разобрать", "Analyze")}
              </button>
            </div>
            {error && <p className="text-xs text-red-400 mt-1.5">{error}</p>}
          </form>
        </section>
      )}

      {/* 3-Step Flow (shown for guests) */}
      {!session && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-stone-100">
            {t("Как это работает", "How it works")}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                step: "1",
                icon: Search,
                title: t("Выбери матч", "Pick a match"),
                desc: t(
                  "Войди через Steam или введи Account ID. Матчи подтягиваются из deadlock-api.com или мгновенно через наш бесплатный локальный аплоадер.",
                  "Sign in with Steam or paste an Account ID. Matches load via deadlock-api.com or instantly via our free local uploader."
                ),
              },
              {
                step: "2",
                icon: Zap,
                title: t("Сравнение с Oracle+", "Oracle+ Benchmarks"),
                desc: t(
                  "Движок сравнивает твои души/мин, смерти до 10-й минуты, урон по героям и объектам и тайминги предметов с сильными игроками на том же герое.",
                  "Our engine benchmarks your souls/min, early deaths, hero & boss damage, and item timings against Oracle+ players on the same hero."
                ),
              },
              {
                step: "3",
                icon: Crosshair,
                title: t("Светофор и Тренировка", "Traffic Light & Drills"),
                desc: t(
                  "Получи главную ошибку матча, 2D-карту смертей и конкретные цели от тренера, которые отслеживаются автоматически.",
                  "See the #1 mistake of the match, a 2D death map, and concrete coach goals tracked automatically across your games."
                ),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400 font-bold text-sm">
                      {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-stone-500" />
                  </div>
                  <h3 className="font-semibold text-stone-100">{item.title}</h3>
                  <p className="text-sm text-stone-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Hero Builds */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-100">
              {t("Билды героев (Oracle+)", "Hero Builds (Oracle+)")}
            </h2>
            <p className="text-sm text-stone-400">
              {t(
                "Актуальные сборки, контрпики и тайминги напрямую из deadlock-api.com",
                "Live builds, counters, and timings directly from deadlock-api.com"
              )}
            </p>
          </div>
          <Link
            href="/builds"
            className="inline-flex items-center gap-1 text-sm font-semibold text-amber-400 hover:text-amber-300"
          >
            {t("Все 44 героя", "All 44 heroes")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {FEATURED_HERO_IDS.map((hid) => {
            const hero = getHero(hid);
            return (
              <Link
                key={hid}
                href={`/builds/${hid}`}
                className="card card-hover p-4 flex flex-col items-center text-center gap-2.5"
              >
                <HeroAvatar heroId={hid} size="lg" />
                <div>
                  <div className="font-semibold text-sm text-stone-100">
                    {hero.name}
                  </div>
                  <div className="text-xs text-stone-400">{hero.role}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why OpenLock is 100% Free (for guests) */}
      {!session && (
        <section className="card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-stone-100 mb-4">
            {t("Всё открыто бесплатно — 0 ₽ навсегда", "Everything unlocked — $0 forever")}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
            {[
              t("Безлимитный разбор матчей в день", "Unlimited daily match analyses"),
              t("Прогресс по ВСЕМ героям, а не одному", "Progress tracking on ALL heroes"),
              t("2D-карта смертей и таймлайн душ", "2D death map & souls timeline"),
              t("Персональный тренер и drills", "Personal coach goals & drills"),
              t("Бесплатный open-source аплоадер матчей", "Free open-source local match uploader"),
              t("Открытый код — можно развернуть у себя", "Open source — self-host anywhere"),
            ].map((feat) => (
              <div
                key={feat}
                className="flex items-center gap-2.5 rounded-lg bg-[#12100e] border border-[#2a251e] px-3.5 py-2.5 text-stone-200"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
