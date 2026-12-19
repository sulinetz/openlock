"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, Crosshair, Loader2, MapPin, Skull } from "lucide-react";
import { useApp } from "@/lib/app-context";
import type { DeathPatternsPayload } from "@/app/api/deaths/[accountId]/route";
import { getHero } from "@/lib/heroes";
import { getHeroCounterplay } from "@/lib/hero-counterplay";
import { HeroAvatar } from "./HeroAvatar";
import { DeadlockMinimap } from "./DeadlockMinimap";

export function DeathPatternsCard() {
  const { lang, t, activeAccountId } = useApp();
  const [data, setData] = useState<DeathPatternsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [phaseFilter, setPhaseFilter] = useState<"all" | "early" | "mid" | "late">("all");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/deaths/${activeAccountId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled) setData(d);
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
      <div className="card p-6 flex items-center gap-2.5 text-sm text-stone-400">
        <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
        <span>
          {t(
            "Собираем общий паттерн твоих смертей за последние 10 игр...",
            "Aggregating your death patterns across the last 10 matches..."
          )}
        </span>
      </div>
    );
  }

  if (!data || data.totalDeaths === 0) return null;

  const filteredPoints = data.points.filter(
    (p) => phaseFilter === "all" || p.phase === phaseFilter
  );

  return (
    <section className="card p-6 space-y-6 border-red-500/30">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-400">
            <Skull className="h-4 w-4" />
            {t(
              `Паттерн смертей за последние ${data.matchesScanned} игр`,
              `Death Pattern Audit (Last ${data.matchesScanned} Games)`
            )}
          </div>
          <h2 className="text-xl font-bold text-stone-100 mt-0.5">
            {t("Где, когда и от кого ты умираешь чаще всего", "Where, When & Who Kills You Most")}
          </h2>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="rounded-lg bg-[#12100e] border border-[#2c261f] px-3 py-1.5">
            <span className="text-stone-400">{t("Всего: ", "Total: ")}</span>
            <b className="text-stone-100">{data.totalDeaths}</b>
            <span className="text-stone-500"> ({data.avgDeathsPerMatch}/матч)</span>
          </div>
          <div className="rounded-lg bg-[#12100e] border border-[#2c261f] px-3 py-1.5">
            <span className="text-stone-400">{t("Ср. TTK: ", "Avg TTK: ")}</span>
            <b className="text-amber-300">{data.avgTtkSec}s</b>
          </div>
        </div>
      </div>

      {/* #1 Root-Cause Diagnosis */}
      <div className="rounded-xl bg-gradient-to-r from-red-500/15 via-[#1c1613] to-[#161310] border border-red-500/35 p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase text-red-400">
          <AlertTriangle className="h-4 w-4" />
          {t("Главный паттерн твоих смертей", "Primary Death Pattern")}
        </div>
        <div className="text-base font-bold text-stone-100">
          {lang === "ru"
            ? data.primaryPattern.titleRu
            : data.primaryPattern.titleEn}
        </div>
        <p className="text-xs text-stone-300 leading-relaxed">
          {lang === "ru"
            ? data.primaryPattern.detailRu
            : data.primaryPattern.detailEn}
        </p>
        <div className="rounded-lg bg-black/30 border border-white/10 p-3 flex items-start gap-2 text-xs text-amber-200">
          <Crosshair className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <b>{t("Работа над ошибками: ", "How to fix: ")}</b>
            {lang === "ru"
              ? data.primaryPattern.fixRu
              : data.primaryPattern.fixEn}
          </span>
        </div>
      </div>

      {/* Main Grid: Aggregated 10-Game Heatmap + Phase/Zone Stats & Top Killers */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Normalized 10-Game Death Heatmap */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-red-400" />
              {t(
                "Тепловая карта смертей (низ = твоя база, верх = база врага)",
                "10-Game Death Map (bottom = your base, top = enemy base)"
              )}
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["all", `${t("Все", "All")} (${data.totalDeaths})`],
                ["early", `0–10m (${data.phases.early.count})`],
                ["mid", `10–22m (${data.phases.mid.count})`],
                ["late", `22m+ (${data.phases.late.count})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setPhaseFilter(key)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                  phaseFilter === key
                    ? "bg-amber-500 text-stone-950 border-amber-500"
                    : "bg-[#12100e] text-stone-300 border-[#322c23] hover:border-stone-500"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <DeadlockMinimap
            className="w-full h-72"
            showHeroIcons={false}
            markers={filteredPoints.map((p) => ({
              id: p.id,
              x: p.x,
              y: p.y,
              color:
                p.phase === "early"
                  ? "#ef4444"
                  : p.phase === "mid"
                    ? "#f59e0b"
                    : "#a855f7",
              size: p.phase === "early" ? 3.0 : 2.5,
              opacity: 0.85,
              title: `Match #${p.matchId} @ ${p.minute}m (TTK: ${p.ttk}s)`,
            }))}
          />

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-stone-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              0–10m ({data.phases.early.pct}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              10–22m ({data.phases.mid.pct}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-purple-500" />
              22m+ ({data.phases.late.pct}%)
            </span>
          </div>
        </div>

        {/* Right: Territory Breakdown + Top Killer Heroes */}
        <div className="space-y-5">
          {/* Territory Breakdown */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-300">
              {t("Где на карте ты умираешь", "Death Territory Breakdown")}
            </h3>
            {[
              {
                label: t("На половине врага (оверэкстенд)", "Enemy Half (Overextending)"),
                pct: data.zones.enemyHalf.pct,
                count: data.zones.enemyHalf.count,
                bar: "bg-red-500",
              },
              {
                label: t("Центр / Река / Урна", "Mid / River / Urn"),
                pct: data.zones.midRiver.pct,
                count: data.zones.midRiver.count,
                bar: "bg-amber-400",
              },
              {
                label: t("На своей половине / защита базы", "Own Half / Base Defense"),
                pct: data.zones.ownHalf.pct,
                count: data.zones.ownHalf.count,
                bar: "bg-sky-400",
              },
            ].map((z) => (
              <div key={z.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-300">{z.label}</span>
                  <span className="font-mono text-stone-200">
                    <b>{z.pct}%</b>{" "}
                    <span className="text-stone-500">({z.count})</span>
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#12100e] overflow-hidden border border-[#2c261f]">
                  <div
                    className={`h-full rounded-full ${z.bar}`}
                    style={{ width: `${Math.max(z.pct, 4)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Top Killer Heroes + Instant Counterplay Tip */}
          {data.topKillers.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-300">
                {t(
                  "Кто убивает тебя чаще всего (и как контрить)",
                  "Heroes Killing You Most (& How to Counter)"
                )}
              </h3>
              <div className="space-y-2">
                {data.topKillers.slice(0, 4).map((k) => {
                  const hero = getHero(k.heroId);
                  const guide = getHeroCounterplay(k.heroId);
                  return (
                    <Link
                      key={k.heroId}
                      href={`/builds/${k.heroId}`}
                      className="block rounded-xl bg-[#12100e] border border-[#2a241d] hover:border-amber-500/40 p-3 space-y-1 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <HeroAvatar heroId={k.heroId} size="sm" />
                          <span className="font-bold text-xs text-stone-100">
                            {hero.name}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-red-400">
                          {k.kills} {t("смертей", "deaths")}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-400 leading-relaxed">
                        {lang === "ru" ? guide.shortTipRu : guide.shortTipEn}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
