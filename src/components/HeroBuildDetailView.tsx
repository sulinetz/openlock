"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Crosshair,
  Heart,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  TrendingUp,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import type { HeroStatRow, PlayerHeroStatRow } from "@/lib/deadlock-api";
import { evaluateHeroMastery } from "@/lib/hero-coach";
import { getHero } from "@/lib/heroes";
import { getHeroCounterplay } from "@/lib/hero-counterplay";
import { HeroAvatar } from "./HeroAvatar";
import { ItemIcon } from "./ItemIcon";
import { CopyBuildIdButton } from "./CopyBuildIdButton";

export interface ResolvedItemBadge {
  id?: number;
  name: string;
  image: string;
  slot: string;
}

export interface HeroBuildViewProps {
  heroId: number;
  oracleBench?: HeroStatRow;
  wr: string;
  avgSouls: number;
  avgDeaths: string;
  abilities: Array<{
    id: number;
    name: string;
    isUltimate: boolean;
    image: string;
    desc: string;
  }>;
  heroCounterItems: ResolvedItemBadge[];
  strongestAgainst: Array<{
    enemyId: number;
    wr: number;
    matches: number;
    counterItems: ResolvedItemBadge[];
  }>;
  counteredBy: Array<{
    enemyId: number;
    wr: number;
    matches: number;
    counterItems: ResolvedItemBadge[];
  }>;
  builds: Array<{
    buildId: number;
    name: string;
    description: string;
    favorites: number;
    categoriesCount: number;
    items: ResolvedItemBadge[];
  }>;
  topItems: Array<{
    itemId: number;
    name: string;
    image: string;
    slot: string;
    avgBuyTimeSec: number;
    winrate: number;
    matches: number;
  }>;
}

const SLOT_STYLE: Record<string, string> = {
  weapon: "bg-orange-500/15 text-orange-300 border-orange-500/35",
  vitality: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
  spirit: "bg-purple-500/15 text-purple-300 border-purple-500/35",
};

export function HeroBuildDetailView({
  heroId,
  oracleBench,
  wr,
  avgSouls,
  avgDeaths,
  abilities,
  heroCounterItems,
  strongestAgainst,
  counteredBy,
  builds,
  topItems,
}: HeroBuildViewProps) {
  const { lang, t, activeAccountId } = useApp();
  const hero = getHero(heroId);
  const guide = getHeroCounterplay(heroId);
  const tips = lang === "ru" ? guide.tipsRu : guide.tipsEn;

  const [myHeroStat, setMyHeroStat] = useState<PlayerHeroStatRow | null>(null);
  const [myPlayerName, setMyPlayerName] = useState<string>("");
  const [myLoading, setMyLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    setMyLoading(true);
    fetch(`/api/player/${activeAccountId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d) return;
        setMyPlayerName(
          d.steamProfile?.personaname || `Player #${activeAccountId}`
        );
        const found = Array.isArray(d.heroStats)
          ? d.heroStats.find((h: PlayerHeroStatRow) => h.hero_id === heroId)
          : null;
        setMyHeroStat(found ?? null);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setMyLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeAccountId, heroId]);

  const mastery = myHeroStat
    ? evaluateHeroMastery(myHeroStat, oracleBench, heroId)
    : null;

  return (
    <div className="space-y-8 pb-12">
      <Link
        href="/builds"
        className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-amber-300"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("Все 44 героя", "All 44 heroes")}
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
            <div className="text-xs text-stone-400">{t("Винрейт", "Winrate")}</div>
            <div className="text-lg font-bold text-emerald-400">{wr}%</div>
          </div>
          <div className="rounded-lg bg-[#12100e] border border-[#2c261f] px-4 py-2.5">
            <div className="text-xs text-stone-400">{t("Ср. души", "Avg Souls")}</div>
            <div className="text-lg font-bold text-amber-300">
              {avgSouls.toLocaleString("en-US")}
            </div>
          </div>
          <div className="rounded-lg bg-[#12100e] border border-[#2c261f] px-4 py-2.5">
            <div className="text-xs text-stone-400">{t("Ср. смерти", "Avg Deaths")}</div>
            <div className="text-lg font-bold text-stone-100">{avgDeaths}</div>
          </div>
        </div>
      </div>

      {/* YOUR PERSONAL STATS & COACH ADVICE ON THIS HERO */}
      {!myLoading && (
        <section className="card p-5 sm:p-6 border-emerald-500/30 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" />
                {t(
                  `Твоя статистика на ${hero.name} (${myPlayerName})`,
                  `Your Personal Stats on ${hero.name} (${myPlayerName})`
                )}
              </div>
              <h2 className="text-lg font-bold text-stone-100 mt-0.5">
                {mastery
                  ? t(
                      `Сыграно ${mastery.matchesPlayed} матчей · Мастерство ${mastery.grade} (${mastery.score}/100)`,
                      `${mastery.matchesPlayed} Matches Played · Mastery Grade ${mastery.grade} (${mastery.score}/100)`
                    )
                  : t(
                      `У тебя пока 0 матчей на ${hero.name}`,
                      `No recorded matches on ${hero.name} yet`
                    )}
              </h2>
            </div>

            <Link
              href={`/coach/${heroId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-4 py-2.5 text-xs sm:text-sm transition-colors shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              {t(
                `Персональный тренер по ${hero.name}`,
                `Open ${hero.name} Personal Coach`
              )}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {mastery ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="rounded-xl bg-[#12100e] border border-[#2c261f] p-3">
                  <div className="text-[11px] text-stone-400">
                    {t("Твой винрейт", "Your Winrate")}
                  </div>
                  <div
                    className={`text-lg font-bold mt-0.5 ${
                      mastery.winrate >= 50
                        ? "text-emerald-400"
                        : "text-red-400"
                    }`}
                  >
                    {mastery.winrate.toFixed(1)}%
                  </div>
                </div>
                {mastery.metrics.slice(0, 3).map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl bg-[#12100e] border border-[#2c261f] p-3"
                  >
                    <div className="text-[11px] text-stone-400 truncate">
                      {lang === "ru" ? m.labelRu : m.labelEn}
                    </div>
                    <div className="text-lg font-bold text-stone-100 mt-0.5">
                      {m.playerVal}{" "}
                      <span
                        className={`text-xs font-mono ${
                          m.light === "green"
                            ? "text-emerald-400"
                            : m.light === "yellow"
                              ? "text-amber-300"
                              : "text-red-400"
                        }`}
                      >
                        ({m.diffPct >= 0 ? `+${m.diffPct}%` : `${m.diffPct}%`})
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {mastery.weaknesses.length > 0 ? (
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="text-stone-200 leading-relaxed">
                    <span className="font-bold text-amber-300">
                      {t("Что улучшить конкретно тебе: ", "What you should improve: ")}
                    </span>
                    {lang === "ru"
                      ? mastery.weaknesses[0].adviceRu
                      : mastery.weaknesses[0].adviceEn}
                  </div>
                  <Link
                    href={`/coach/${heroId}`}
                    className="text-amber-400 hover:text-amber-300 font-semibold shrink-0"
                  >
                    {t("Подробный разбор →", "Full audit →")}
                  </Link>
                </div>
              ) : (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 flex items-center gap-2.5 text-xs text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>
                    {t(
                      `Отличная статистика! Твои показатели на ${hero.name} уже держатся на уровне игроков Oracle+.`,
                      `Great stats! Your metrics on ${hero.name} already match Oracle+ players.`
                    )}
                  </span>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-stone-400">
              {t(
                "Сыграй пару рейтинговых матчей на этом герое — здесь сразу появятся твой винрейт, сравнение фарма/урона/смертей с Oracle+ и персональные советы тренера.",
                "Play a couple of matches on this hero to see your personal winrate, Oracle+ comparison, and tailored coaching tips right here."
              )}
            </p>
          )}
        </section>
      )}

      {/* Hero Abilities (1-4) */}
      {abilities.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-stone-100">
            {t(`Способности ${hero.name}`, `${hero.name} Abilities`)}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {abilities.map((ab, idx) => (
              <div
                key={ab.id}
                className="card p-4 space-y-2 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    {ab.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={ab.image}
                        alt={ab.name}
                        className="h-9 w-9 rounded-lg bg-[#12100e] border border-white/15 p-1 object-contain shrink-0"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase text-amber-400">
                        {ab.isUltimate
                          ? t("Ультимейт (4)", "Ultimate (4)")
                          : `${t("Скилл", "Ability")} ${idx + 1}`}
                      </div>
                      <div className="font-bold text-sm text-stone-100 truncate">
                        {ab.name}
                      </div>
                    </div>
                  </div>
                  {ab.desc && (
                    <p className="text-xs text-stone-400 line-clamp-3 leading-relaxed">
                      {ab.desc}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* HOW TO PLAY AGAINST THIS HERO */}
      <section className="rounded-2xl bg-gradient-to-br from-amber-500/12 via-[#1b1713] to-[#15120f] border border-amber-500/35 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
              <ShieldAlert className="h-4 w-4" />
              {t("Гайд по контр-игре", "Counterplay Guide")}
            </div>
            <h2 className="text-xl font-bold text-stone-100 mt-0.5">
              {t(
                `Как отыгрывать против ${hero.name}`,
                `How to Play Against ${hero.name}`
              )}
            </h2>
          </div>

          {/* Best Counter Items vs this Hero */}
          {heroCounterItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-stone-400 mr-1">
                {t("Что покупать против:", "Counter-Items:")}
              </span>
              {heroCounterItems.map((it) => (
                <div
                  key={it.name}
                  className="flex items-center gap-1.5 rounded-lg bg-[#12100e] border border-[#322c23] px-2.5 py-1.5"
                >
                  <ItemIcon
                    name={it.name}
                    image={it.image}
                    slot={it.slot}
                    size="sm"
                  />
                  <span className="text-xs font-semibold text-stone-100">
                    {it.name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          {tips.map((tip, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-[#12100e]/90 border border-[#2d271f] p-4 space-y-1.5"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Crosshair className="h-3.5 w-3.5" />
                {t(`Правило #${idx + 1}`, `Tip #${idx + 1}`)}
              </div>
              <p className="text-xs text-stone-200 leading-relaxed">{tip}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Matchups & Counters WITH Inline Counterplay Tips */}
      {(strongestAgainst.length > 0 || counteredBy.length > 0) && (
        <section className="grid lg:grid-cols-2 gap-4">
          {/* Hardest Counters (first, because players want to know how to survive counters!) */}
          <div className="card p-5 space-y-3">
            <div>
              <h2 className="font-bold text-sm text-red-400 flex items-center gap-2">
                <Shield className="h-4 w-4" />
                {t(
                  `Кто контрит ${hero.name} — и как против них выживать`,
                  `Hardest Counters to ${hero.name} — & How to Survive`
                )}
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                {t(
                  "Худшие матчапы на ранге Oracle+ с советами и предметами против каждого врага",
                  "Toughest Oracle+ matchups with direct counterplay advice & items"
                )}
              </p>
            </div>
            <div className="space-y-2.5">
              {counteredBy.map((m) => {
                const enemy = getHero(m.enemyId);
                const enemyGuide = getHeroCounterplay(m.enemyId);
                return (
                  <div
                    key={m.enemyId}
                    className="rounded-xl bg-[#12100e] border border-[#2a241d] hover:border-red-500/40 p-3.5 space-y-2 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/builds/${m.enemyId}`}
                        className="flex items-center gap-2.5 group"
                      >
                        <HeroAvatar heroId={m.enemyId} size="sm" />
                        <span className="font-bold text-xs sm:text-sm text-stone-100 group-hover:text-amber-300">
                          {enemy.name}
                        </span>
                      </Link>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          {m.counterItems.slice(0, 2).map((it) => (
                            <ItemIcon
                              key={it.name}
                              name={it.name}
                              image={it.image}
                              slot={it.slot}
                              size="sm"
                            />
                          ))}
                        </div>
                        <div className="text-right text-xs">
                          <span className="font-bold text-red-400">
                            {m.wr.toFixed(1)}% WR
                          </span>
                          <span className="text-stone-500 ml-1.5">
                            ({m.matches})
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed pl-1 border-l-2 border-red-500/40">
                      {lang === "ru"
                        ? enemyGuide.shortTipRu
                        : enemyGuide.shortTipEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Strong Against */}
          <div className="card p-5 space-y-3">
            <div>
              <h2 className="font-bold text-sm text-emerald-300 flex items-center gap-2">
                <Swords className="h-4 w-4" />
                {t(
                  `${hero.name} силён против — как дожимать преимущество`,
                  `${hero.name} is Strong Against — How to Punish Them`
                )}
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                {t(
                  "Удобные цели на ранге Oracle+ и их уязвимые места",
                  "Favorable Oracle+ targets and their key weaknesses to exploit"
                )}
              </p>
            </div>
            <div className="space-y-2.5">
              {strongestAgainst.map((m) => {
                const enemy = getHero(m.enemyId);
                const enemyGuide = getHeroCounterplay(m.enemyId);
                return (
                  <div
                    key={m.enemyId}
                    className="rounded-xl bg-[#12100e] border border-[#2a241d] hover:border-emerald-500/40 p-3.5 space-y-2 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/builds/${m.enemyId}`}
                        className="flex items-center gap-2.5 group"
                      >
                        <HeroAvatar heroId={m.enemyId} size="sm" />
                        <span className="font-bold text-xs sm:text-sm text-stone-100 group-hover:text-amber-300">
                          {enemy.name}
                        </span>
                      </Link>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          {m.counterItems.slice(0, 2).map((it) => (
                            <ItemIcon
                              key={it.name}
                              name={it.name}
                              image={it.image}
                              slot={it.slot}
                              size="sm"
                            />
                          ))}
                        </div>
                        <div className="text-right text-xs">
                          <span className="font-bold text-emerald-400">
                            {m.wr.toFixed(1)}% WR
                          </span>
                          <span className="text-stone-500 ml-1.5">
                            ({m.matches})
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed pl-1 border-l-2 border-emerald-500/40">
                      {lang === "ru"
                        ? enemyGuide.shortTipRu
                        : enemyGuide.shortTipEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Top In-Game Public Builds */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-stone-100">
          {t("Публичные билды в игре (ID для поиска)", "Top In-Game Public Builds")}
        </h2>
        {builds.length === 0 ? (
          <div className="card p-6 text-sm text-stone-400">
            {t(
              "Нет публичных билдов в базе для этого героя.",
              "No public builds found for this hero."
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {builds.map((b) => (
              <div
                key={b.buildId}
                className="card p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-bold text-stone-100 text-base">
                      {b.name}
                    </h3>
                    <CopyBuildIdButton buildId={b.buildId} />
                  </div>
                  {b.items.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {b.items.map((it, idx) => (
                        <ItemIcon
                          key={`${b.buildId}-${it.name}-${idx}`}
                          name={it.name}
                          image={it.image}
                          slot={it.slot}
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
                    {b.favorites.toLocaleString("en-US")}{" "}
                    {t("в избранном", "favorites")}
                  </span>
                  <span>
                    {t("Категорий", "Categories")}: {b.categoriesCount}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Oracle+ Item Purchase Order */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-stone-100">
            {t(
              `Порядок и тайминги закупки на ${hero.name} (Oracle+)`,
              `Oracle+ Item Purchase Order for ${hero.name}`
            )}
          </h2>
          <p className="text-sm text-stone-400">
            {t(
              "Реальные предметы, категория слота, среднее время покупки и винрейт",
              "Item name, slot category, average buy timestamp, and winrate"
            )}
          </p>
        </div>
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#322c23] text-xs uppercase text-stone-400">
                <th className="py-3 px-4">{t("Предмет", "Item")}</th>
                <th className="py-3 px-4">{t("Слот", "Slot")}</th>
                <th className="py-3 px-4">{t("Ср. тайминг", "Avg Buy Time")}</th>
                <th className="py-3 px-4">{t("Винрейт", "Winrate")}</th>
                <th className="py-3 px-4">{t("Матчей", "Matches")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28231c]">
              {topItems.map((item) => {
                const slotCls =
                  SLOT_STYLE[item.slot] ||
                  "bg-stone-500/15 text-stone-300 border-stone-500/30";
                const mins = Math.floor(item.avgBuyTimeSec / 60);
                const secs = Math.round(item.avgBuyTimeSec % 60)
                  .toString()
                  .padStart(2, "0");
                return (
                  <tr key={item.itemId} className="hover:bg-white/[0.03]">
                    <td className="py-3 px-4 font-semibold text-stone-100">
                      <div className="flex items-center gap-3">
                        <ItemIcon
                          name={item.name}
                          image={item.image}
                          slot={item.slot}
                          size="sm"
                        />
                        <span>{item.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded border ${slotCls}`}
                      >
                        {item.slot || "upgrade"}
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
                          item.winrate >= 52
                            ? "text-emerald-400"
                            : "text-stone-200"
                        }`}
                      >
                        <TrendingUp className="h-3.5 w-3.5" />
                        {item.winrate.toFixed(1)}%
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
