"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Crosshair,
  LogIn,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import { DEMO_ACCOUNT_ID, normalizeSteamAccountId } from "@/lib/deadlock-api";
import { FEATURED_HERO_IDS, getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";

export default function HomePage() {
  const { t, setActiveAccountId } = useApp();
  const router = useRouter();
  const [steamInput, setSteamInput] = useState("");
  const [error, setError] = useState("");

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

  const openDemo = () => {
    setActiveAccountId(DEMO_ACCOUNT_ID);
    router.push(`/profile?account=${DEMO_ACCOUNT_ID}`);
  };

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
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

      {/* 3-Step Flow */}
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

      {/* Featured Hero Builds (No Login Needed) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-100">
              {t("Билды героев (Oracle+)", "Hero Builds (Oracle+)")}
            </h2>
            <p className="text-sm text-stone-400">
              {t(
                "Доступны без входа — актуальные данные напрямую из deadlock-api.com",
                "Open without login — live data directly from deadlock-api.com"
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

      {/* Why OpenLock is 100% Free */}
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
    </div>
  );
}
