"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Award,
  Check,
  Copy,
  Crosshair,
  Film,
  Flame,
  Loader2,
  Play,
  Zap,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import type {
  HighlightKind,
  PersonalHighlightMoment,
  PersonalRecordMatch,
} from "@/app/api/highlights/[accountId]/route";
import { getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";
import { PlayerSearchBox } from "@/components/PlayerSearchBox";

interface PersonalHighlightsPayload {
  accountId: number;
  playerName: string;
  playerAvatar: string;
  scannedMatches: number;
  moments: PersonalHighlightMoment[];
  records: PersonalRecordMatch[];
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

const KIND_BADGE: Record<
  HighlightKind,
  { cls: string; icon: typeof Flame }
> = {
  multikill: {
    cls: "bg-red-500/20 text-red-300 border-red-500/40",
    icon: Flame,
  },
  first_blood: {
    cls: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    icon: Award,
  },
  fast_burst: {
    cls: "bg-purple-500/20 text-purple-300 border-purple-500/40",
    icon: Zap,
  },
  long_range: {
    cls: "bg-sky-500/20 text-sky-300 border-sky-500/40",
    icon: Crosshair,
  },
};

export default function PersonalHighlightsPage() {
  const { lang, t, activeAccountId, setActiveAccountId } = useApp();
  const [data, setData] = useState<PersonalHighlightsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | HighlightKind>("all");
  const [copiedId, setCopiedId] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/highlights/${activeAccountId}`)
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

  const copyTimestamp = (m: PersonalHighlightMoment) => {
    const text = `Deadlock Match #${m.matchId} @ ${formatClock(m.timeSec)}`;
    setCopiedId(m.id);
    setTimeout(() => setCopiedId(""), 1800);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  };

  const mapExtent = 10500;
  const toPct = (v: number) =>
    Math.min(92, Math.max(8, ((v + mapExtent) / (mapExtent * 2)) * 100));

  const moments = (data?.moments ?? []).filter(
    (m) => filter === "all" || m.kind === filter
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          {data?.playerAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.playerAvatar}
              alt={data.playerName}
              className="h-14 w-14 rounded-2xl border border-amber-500/40 object-cover shadow-md shrink-0"
            />
          ) : null}
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <Film className="h-3.5 w-3.5" />
              {t("Твои личные хайлайты и мульти-киллы", "Your Personal Highlights & Multi-Kills")}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
              {data?.playerName || `Account #${activeAccountId}`}
            </h1>
            <p className="text-xs sm:text-sm text-stone-400 mt-0.5">
              {t(
                "Автоматический поиск твоих дабл/трипл-киллов, First Blood, ваншотов и дальних фрагов с точным таймкодом и просмотром в 2D-реплее.",
                "Automatically scans your own matches for multi-kills, First Bloods, fast bursts, and long-range picks with exact timestamps."
              )}
            </p>
          </div>
        </div>

        <div className="w-full lg:w-72">
          <PlayerSearchBox
            compact
            onSelect={(id) => setActiveAccountId(id)}
          />
        </div>
      </div>

      {loading ? (
        <div className="card p-12 flex flex-col items-center justify-center gap-3 text-stone-400 text-sm">
          <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
          <span>
            {t(
              "Сканируем метаданные твоих последних матчей и ищем крутые моменты...",
              "Scanning your recent match telemetry for multi-kills and highlight plays..."
            )}
          </span>
        </div>
      ) : (
        <>
          {/* Personal Record Games Strip */}
          {data?.records && data.records.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-bold text-stone-100">
                {t("Твои рекордные матчи (посл. 40 игр)", "Your Best Record Matches (Last 40 Games)")}
              </h2>
              <div className="grid md:grid-cols-3 gap-3">
                {data.records.map((rec) => {
                  const hero = getHero(rec.heroId);
                  return (
                    <Link
                      key={`${rec.badgeEn}-${rec.matchId}`}
                      href={`/match/${rec.matchId}?account=${activeAccountId}`}
                      className="card card-hover p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <HeroAvatar heroId={rec.heroId} size="md" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-amber-400 uppercase truncate">
                            {lang === "ru" ? rec.badgeRu : rec.badgeEn}
                          </div>
                          <div className="font-bold text-sm text-stone-100 truncate">
                            {hero.name} · {rec.valueLabel}
                          </div>
                          <div className="text-xs text-stone-400 font-mono">
                            {rec.kills}/{rec.deaths}/{rec.assists} · #{rec.matchId}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", t("Все моменты", "All Moments")],
                  ["multikill", t("Мульти-киллы", "Multi-Kills")],
                  ["fast_burst", t("Быстрый ваншот", "Fast Bursts")],
                  ["first_blood", "First Blood"],
                  ["long_range", t("Дальние фраги", "Long-Range")],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    filter === key
                      ? "bg-amber-500 text-stone-950 border-amber-500"
                      : "bg-[#161310] text-stone-300 border-[#322c23] hover:border-stone-500"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-xs text-stone-400">
              {t(
                `Просканировано матчей с полным реплеем: ${data?.scannedMatches ?? 0} · Найдено моментов: ${moments.length}`,
                `Scanned full-telemetry matches: ${data?.scannedMatches ?? 0} · Moments found: ${moments.length}`
              )}
            </span>
          </div>

          {/* Highlight Moments Grid */}
          {moments.length === 0 ? (
            <div className="card p-6 text-sm text-stone-400">
              {t(
                "В выбранной категории пока нет найденных моментов. Попробуй вкладку «Все моменты» или запусти бесплатный Tray-аплоадер после следующей игры!",
                "No highlight moments found in this filter yet. Try 'All Moments' or run the free Tray Uploader after your next match!"
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {moments.map((m) => {
                const badge = KIND_BADGE[m.kind];
                const Icon = badge.icon;
                const myHero = getHero(m.myHeroId);
                const jumpSec = Math.max(0, m.timeSec - 8);
                const vx = toPct(m.x);
                const vy = 100 - toPct(m.y);
                const kx = m.kx !== null ? toPct(m.kx) : null;
                const ky = m.ky !== null ? 100 - toPct(m.ky) : null;

                return (
                  <div
                    key={m.id}
                    className="card p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${badge.cls}`}
                          >
                            <Icon className="h-3 w-3" />
                            {lang === "ru" ? m.titleRu : m.titleEn}
                          </span>
                          <span className="font-mono text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded">
                            ⏱ {formatClock(m.timeSec)}
                          </span>
                        </div>

                        {/* My Hero -> Victims */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <HeroAvatar heroId={m.myHeroId} size="sm" />
                          <span className="font-bold text-sm text-stone-100">
                            {myHero.name}
                          </span>
                          <span className="text-xs text-stone-500">→</span>
                          {m.victimHeroIds.map((vh, i) => (
                            <HeroAvatar
                              key={`${m.id}-${vh}-${i}`}
                              heroId={vh}
                              size="sm"
                            />
                          ))}
                        </div>

                        <p className="text-xs text-stone-300 leading-relaxed">
                          {lang === "ru" ? m.subtitleRu : m.subtitleEn}
                        </p>
                      </div>

                      {/* Mini 2D Tactical Snapshot of the Play */}
                      <div
                        className="w-24 h-24 shrink-0 rounded-xl bg-[#12100e] border border-[#2c261f] overflow-hidden"
                        title="Место момента на карте"
                      >
                        <svg viewBox="0 0 100 100" className="w-full h-full">
                          {[18, 40, 60, 82].map((lx) => (
                            <line
                              key={lx}
                              x1={lx}
                              y1="10"
                              x2={lx}
                              y2="90"
                              stroke="#26211a"
                              strokeWidth="2"
                            />
                          ))}
                          <line
                            x1="8"
                            y1="50"
                            x2="92"
                            y2="50"
                            stroke="#332c23"
                            strokeDasharray="3 3"
                            strokeWidth="1.2"
                          />
                          {kx !== null && ky !== null && (
                            <>
                              <line
                                x1={kx}
                                y1={ky}
                                x2={vx}
                                y2={vy}
                                stroke="#f59e0b"
                                strokeWidth="2"
                              />
                              <circle cx={kx} cy={ky} r="4.5" fill="#34d399" />
                            </>
                          )}
                          <circle
                            cx={vx}
                            cy={vy}
                            r="5.5"
                            fill="#ef4444"
                            stroke="#12100e"
                            strokeWidth="1.5"
                          />
                        </svg>
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#2a241d]">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/replay?match=${m.matchId}&t=${jumpSec}&play=1`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-3 py-1.5 text-xs transition-colors"
                        >
                          <Play className="h-3.5 w-3.5" />
                          {t("Смотреть в 2D-реплее", "Watch in 2D Replay")}
                        </Link>
                        <button
                          onClick={() => copyTimestamp(m)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#12100e] hover:bg-white/5 border border-[#322c23] px-2.5 py-1.5 text-xs text-stone-300"
                          title={t(
                            "Скопировать ID матча и таймкод для просмотра в клиенте Deadlock",
                            "Copy Match ID & timestamp for Deadlock client"
                          )}
                        >
                          {copiedId === m.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 text-stone-400" />
                          )}
                          <span className="font-mono">#{m.matchId}</span>
                        </button>
                      </div>

                      <Link
                        href={`/match/${m.matchId}?account=${activeAccountId}`}
                        className="text-xs font-semibold text-stone-400 hover:text-amber-300"
                      >
                        {t("Разбор матча →", "Match Review →")}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
