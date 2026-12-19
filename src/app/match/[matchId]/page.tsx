"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Crosshair,
  Loader2,
  MapPin,
  PlayCircle,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Swords,
  TrendingUp,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import type { MatchAnalysisResult, TrafficLight } from "@/lib/coach-engine";
import { getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";
import { ItemIcon } from "@/components/ItemIcon";
import { RankBadge } from "@/components/RankBadge";

interface ScoreboardRow {
  account_id: number;
  personaName?: string | null;
  avatar?: string | null;
  hero_id: number;
  team: number;
  kills: number;
  deaths: number;
  assists: number;
  net_worth: number;
  last_hits: number;
  denies: number;
  level: number;
  player_damage: number;
  boss_damage: number;
}

interface MatchApiResponse {
  matchId: number;
  analyzedAccountId: number;
  analyzedPlayerName?: string | null;
  analyzedPlayerAvatar?: string | null;
  winningTeam: number;
  durationSec: number;
  averageBadgeTeam0?: number | null;
  averageBadgeTeam1?: number | null;
  analysis: MatchAnalysisResult;
  scoreboard: ScoreboardRow[];
}

const LIGHT_STYLES: Record<TrafficLight, { badge: string; dot: string; border: string }> = {
  green: {
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
    dot: "bg-emerald-400",
    border: "border-emerald-500/30",
  },
  yellow: {
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/35",
    dot: "bg-amber-400",
    border: "border-amber-500/30",
  },
  red: {
    badge: "bg-red-500/15 text-red-300 border-red-500/35",
    dot: "bg-red-500",
    border: "border-red-500/35",
  },
};

function MatchDetailContent() {
  const { lang, t, activeAccountId } = useApp();
  const params = useParams<{ matchId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const matchId = params.matchId;
  const accountId = Number(searchParams.get("account") || activeAccountId);

  const [data, setData] = useState<MatchApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  const shareMatch = () => {
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetch(`/api/match/${matchId}?account=${accountId}`)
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
              "Метаданные этого матча пока недоступны в deadlock-api.com.",
              "Metadata for this match is not available in deadlock-api.com yet."
            )
          );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [matchId, accountId, t]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-stone-400">
        <Loader2 className="h-7 w-7 animate-spin text-amber-400" />
        <p className="text-sm">
          {t(
            "Загружаем метаданные матча и сравниваем с Oracle+...",
            "Fetching match metadata & benchmarking against Oracle+..."
          )}
        </p>
      </div>
    );
  }

  if (error || !data || !data.analysis) {
    return (
      <div className="space-y-4">
        <Link
          href="/profile"
          className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-amber-300"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("Назад к матчам", "Back to matches")}
        </Link>
        <div className="card p-6 text-red-400 text-sm">{error}</div>
      </div>
    );
  }

  const { analysis, scoreboard } = data;
  const mins = Math.round(data.durationSec / 60);

  // Souls timeline SVG scaling
  const maxSouls = Math.max(
    ...analysis.timeline.map((p) => p.netWorth),
    1000
  );
  const maxMin = Math.max(...analysis.timeline.map((p) => p.minute), 10);

  // 2D Death Map normalization (Deadlock map coordinates approx -10500..10500)
  const mapExtent = 10500;
  const toMapPct = (v: number) =>
    Math.min(95, Math.max(5, ((v + mapExtent) / (mapExtent * 2)) * 100));

  return (
    <div className="space-y-8 pb-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/profile?account=${data.analyzedAccountId}`}
          className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-amber-300"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("Назад к матчам", "Back to matches")}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <RankBadge badge={data.averageBadgeTeam0} size="sm" />
          <RankBadge badge={data.averageBadgeTeam1} size="sm" />
          <Link
            href={`/replay?match=${data.matchId}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 px-3 py-1.5 text-xs font-semibold text-amber-300 transition-colors"
          >
            <PlayCircle className="h-3.5 w-3.5" />
            {t("2D-Реплей матча", "2D Replay Player")}
          </Link>
          <button
            onClick={shareMatch}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#24201a] hover:bg-[#2d271f] border border-[#3a3328] px-3 py-1.5 text-xs font-semibold text-stone-200 transition-colors"
          >
            {copiedLink ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Share2 className="h-3.5 w-3.5 text-amber-400" />
            )}
            {copiedLink
              ? t("Ссылка скопирована!", "Link copied!")
              : t("Поделиться (Discord/TG)", "Share (Discord/TG)")}
          </button>
          <span className="text-xs font-mono text-stone-500">
            #{data.matchId} · {mins}m
          </span>
        </div>
      </div>

      {/* Match Header + Overall Score */}
      <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <HeroAvatar heroId={analysis.heroId} size="lg" />
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-stone-100">
                {analysis.heroName}
              </h1>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${
                  analysis.won
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-red-500/20 text-red-300"
                }`}
              >
                {analysis.won ? t("Победа", "VICTORY") : t("Поражение", "DEFEAT")}
              </span>
            </div>
            <p className="text-sm text-stone-300 mt-1 flex items-center gap-2">
              {data.analyzedPlayerAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.analyzedPlayerAvatar}
                  alt={data.analyzedPlayerName || "Player"}
                  className="h-5 w-5 rounded object-cover"
                />
              ) : null}
              <span className="font-semibold text-stone-100">
                {data.analyzedPlayerName || `Account #${data.analyzedAccountId}`}
              </span>
              <span className="text-stone-400">
                · KDA {analysis.metrics.kda} · {analysis.metrics.soulsPerMin}{" "}
                {t("душ/мин", "souls/min")}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-stone-400">
              {t("Оценка матча", "Match Score")}
            </div>
            <div className="text-3xl font-black text-amber-400">
              {analysis.overallScore}
              <span className="text-sm font-normal text-stone-500">/100</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Mistake of the Match */}
      {analysis.mainMistake ? (
        <div className="rounded-2xl bg-gradient-to-br from-red-500/15 via-[#1d1714] to-[#171310] border border-red-500/40 p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-400">
            <AlertTriangle className="h-4 w-4" />
            {t("Главная ошибка матча", "Main Mistake of the Match")}
          </div>
          <div className="flex items-center gap-3.5">
            {analysis.mainMistake.itemImage && (
              <ItemIcon
                name={analysis.mainMistake.titleEn}
                image={analysis.mainMistake.itemImage}
                slot={analysis.mainMistake.itemSlot}
                size="lg"
              />
            )}
            <h2 className="text-xl font-bold text-stone-100">
              {lang === "ru"
                ? analysis.mainMistake.titleRu
                : analysis.mainMistake.titleEn}
            </h2>
          </div>
          <p className="text-sm text-stone-300 leading-relaxed">
            {lang === "ru"
              ? analysis.mainMistake.summaryRu
              : analysis.mainMistake.summaryEn}
          </p>
          <div className="rounded-xl bg-black/30 border border-white/10 p-4 flex items-start gap-3">
            <Crosshair className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-stone-200 leading-relaxed">
              <span className="font-bold text-amber-300">
                {t("Что исправить (Drill): ", "Actionable Drill: ")}
              </span>
              {lang === "ru"
                ? analysis.mainMistake.drillRu
                : analysis.mainMistake.drillEn}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/35 p-6 flex items-center gap-3">
          <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
          <div>
            <div className="font-bold text-emerald-300">
              {t("Отличный матч без критических ошибок!", "Clean match with no major mistakes!")}
            </div>
            <div className="text-xs text-stone-300 mt-0.5">
              {t(
                "Все ключевые метрики на уровне или выше игроков Oracle+.",
                "All core metrics match or exceed Oracle+ benchmarks."
              )}
            </div>
          </div>
        </div>
      )}

      {/* Purchased Items Strip */}
      {analysis.purchasedItems && analysis.purchasedItems.length > 0 && (
        <section className="card p-5 space-y-3">
          <h2 className="text-sm font-bold text-stone-100">
            {t("Порядок закупки в матче", "Match Item Purchase Order")}
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {analysis.purchasedItems.map((it, idx) => (
              <div
                key={`${it.itemId}-${idx}`}
                className={`flex items-center gap-2 rounded-lg bg-[#12100e] border border-[#2c261f] px-2.5 py-1.5 ${
                  it.sold ? "opacity-55" : ""
                }`}
              >
                <ItemIcon
                  name={it.name}
                  image={it.image}
                  slot={it.slot}
                  size="sm"
                />
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-stone-100">
                    {it.name}
                  </div>
                  <div className="text-[10px] text-amber-300 font-mono">
                    {it.minute}m {it.sold ? "· sold" : ""}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 1v1 / 2v2 Laning Breakdown + Smart Counter-Item Advisor */}
      {(analysis.laning || (analysis.counterAdvice && analysis.counterAdvice.length > 0)) && (
        <section className="grid lg:grid-cols-2 gap-4">
          {analysis.laning && (
            <div className="card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm text-stone-100 flex items-center gap-2">
                  <Swords className="h-4 w-4 text-amber-400" />
                  {t(
                    `Разбор лайнинга (Линия #${analysis.laning.laneNumber}, 0–9 мин)`,
                    `Laning Breakdown (Lane #${analysis.laning.laneNumber}, 0–9m)`
                  )}
                </h2>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded ${
                    analysis.laning.verdict === "won"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : analysis.laning.verdict === "lost"
                        ? "bg-red-500/20 text-red-300"
                        : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  {analysis.laning.verdict === "won"
                    ? t("ЛИНИЯ ВЫИГРАНА", "LANE WON")
                    : analysis.laning.verdict === "lost"
                      ? t("ЛИНИЯ ПРОИГРАНА", "LANE LOST")
                      : t("РОВНАЯ ЛИНИЯ", "EVEN LANE")}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[#12100e] border border-[#2c261f] p-3.5">
                <div className="flex items-center gap-2">
                  <HeroAvatar heroId={analysis.heroId} size="sm" />
                  {analysis.laning.allyHeroes.map((hid) => (
                    <HeroAvatar key={hid} heroId={hid} size="sm" />
                  ))}
                </div>
                <span className="text-xs font-black text-stone-500 px-2">VS</span>
                <div className="flex items-center gap-2">
                  {analysis.laning.enemyHeroes.map((hid) => (
                    <HeroAvatar key={hid} heroId={hid} size="sm" />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="rounded-lg bg-[#12100e] border border-[#2c261f] p-2.5">
                  <div className="text-stone-400">{t("Души к 9:00", "Souls @ 9m")}</div>
                  <div className="font-bold text-stone-100 mt-0.5">
                    {analysis.laning.playerSouls9m.toLocaleString("en-US")}
                  </div>
                  <div
                    className={`text-[10px] font-mono ${
                      analysis.laning.soulsDiff9m >= 0
                        ? "text-emerald-400"
                        : "text-red-400"
                    }`}
                  >
                    {analysis.laning.soulsDiff9m >= 0 ? "+" : ""}
                    {analysis.laning.soulsDiff9m} vs opp
                  </div>
                </div>
                <div className="rounded-lg bg-[#12100e] border border-[#2c261f] p-2.5">
                  <div className="text-stone-400">{t("Крипы / Денаи", "LH / Denies")}</div>
                  <div className="font-bold text-amber-300 mt-0.5">
                    {analysis.laning.playerLh9m} / {analysis.laning.playerDenies9m}
                  </div>
                </div>
                <div className="rounded-lg bg-[#12100e] border border-[#2c261f] p-2.5">
                  <div className="text-stone-400">{t("Смерти <10м", "Deaths <10m")}</div>
                  <div className="font-bold text-stone-100 mt-0.5">
                    {analysis.laning.earlyDeaths}
                  </div>
                </div>
              </div>
            </div>
          )}

          {analysis.counterAdvice && analysis.counterAdvice.length > 0 && (
            <div className="card p-5 space-y-3">
              <h2 className="font-bold text-sm text-stone-100 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                {t(
                  "Советник контр-закупки против пика врага",
                  "Smart Counter-Build Advisor vs Enemy Comp"
                )}
              </h2>
              <div className="space-y-2.5">
                {analysis.counterAdvice.map((ca) => (
                  <div
                    key={ca.id}
                    className={`rounded-xl bg-[#12100e] border p-3.5 space-y-2 ${
                      ca.bought ? "border-emerald-500/30" : "border-amber-500/35"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-semibold text-stone-100">
                        {lang === "ru" ? ca.threatRu : ca.threatEn}
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                          ca.bought
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {ca.bought
                          ? t(`Куплено: ${ca.boughtItemName}`, `Bought: ${ca.boughtItemName}`)
                          : t("Пропущено", "Missed Counter")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1">
                        {ca.triggerEnemies.slice(0, 4).map((hid) => (
                          <HeroAvatar key={hid} heroId={hid} size="sm" />
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {ca.recommendedItems.map((it) => (
                          <div
                            key={it.name}
                            className="flex items-center gap-1 rounded bg-[#1b1814] border border-[#2f2920] px-1.5 py-1"
                          >
                            <ItemIcon
                              name={it.name}
                              image={it.image}
                              slot={it.slot}
                              size="sm"
                            />
                            <span className="text-[11px] text-stone-200 hidden sm:inline">
                              {it.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Traffic-Light Breakdown («Светофор») */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-stone-100 flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-amber-400" />
          {t("Светофор разбора vs Oracle+", "Traffic-Light Breakdown vs Oracle+")}
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {analysis.findings.map((f) => {
            const st = LIGHT_STYLES[f.light];
            return (
              <div
                key={f.id}
                className={`card p-5 border ${st.border} flex flex-col justify-between gap-3`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-stone-100 text-sm">
                      <span className={`h-2.5 w-2.5 rounded-full ${st.dot}`} />
                      {lang === "ru" ? f.titleRu : f.titleEn}
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${st.badge}`}
                    >
                      {f.light.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    {lang === "ru" ? f.summaryRu : f.summaryEn}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-3 border-t border-[#2b251d]">
                  <div>
                    <span className="text-stone-500">{t("Ты: ", "You: ")}</span>
                    <span className="font-bold text-stone-100">
                      {f.playerValue}
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-500">Oracle+: </span>
                    <span className="font-semibold text-amber-300">
                      {f.benchmarkValue}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Souls Timeline + 2D Death Map */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Souls Curve */}
        <div className="card p-5 space-y-3">
          <h3 className="font-bold text-stone-100 flex items-center gap-2 text-sm">
            <TrendingUp className="h-4 w-4 text-amber-400" />
            {t("Кривая душ по минутам", "Souls / Net Worth Timeline")}
          </h3>
          {analysis.timeline.length > 1 ? (
            <svg viewBox="0 0 400 180" className="w-full h-44 overflow-visible">
              {/* Grid lines */}
              {[0.25, 0.5, 0.75, 1].map((g) => (
                <line
                  key={g}
                  x1="35"
                  x2="390"
                  y1={160 - g * 140}
                  y2={160 - g * 140}
                  stroke="#2a241d"
                  strokeDasharray="3 3"
                />
              ))}
              {/* Oracle+ pace reference line */}
              <line
                x1="35"
                y1="160"
                x2="390"
                y2={Math.max(
                  20,
                  160 -
                    ((analysis.metrics.benchSoulsPerMin * maxMin) / maxSouls) *
                      140
                )}
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="5 4"
                opacity="0.7"
              />
              {/* Player curve */}
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.5"
                points={analysis.timeline
                  .map((p) => {
                    const x = 35 + (p.minute / maxMin) * 355;
                    const y = 160 - (p.netWorth / maxSouls) * 140;
                    return `${x},${y}`;
                  })
                  .join(" ")}
              />
              {analysis.timeline.map((p) => {
                const x = 35 + (p.minute / maxMin) * 355;
                const y = 160 - (p.netWorth / maxSouls) * 140;
                return (
                  <circle
                    key={p.minute}
                    cx={x}
                    cy={y}
                    r="3"
                    fill="#fbbf24"
                  >
                    <title>
                      {p.minute}m: {p.netWorth.toLocaleString()} souls
                    </title>
                  </circle>
                );
              })}
              <text x="35" y="176" fill="#78716c" fontSize="10">
                0m
              </text>
              <text x="365" y="176" fill="#78716c" fontSize="10">
                {maxMin}m
              </text>
              <text x="2" y="25" fill="#78716c" fontSize="10">
                {Math.round(maxSouls / 1000)}k
              </text>
            </svg>
          ) : (
            <p className="text-xs text-stone-500">No timeline snapshots.</p>
          )}
          <div className="flex items-center gap-4 text-[11px] text-stone-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-4 bg-amber-500 rounded-sm" />
              {t("Твой нетворс", "Your Net Worth")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-emerald-400" />
              {t("Темп Oracle+", "Oracle+ Pace")}
            </span>
          </div>
        </div>

        {/* 2D Death Map */}
        <div className="card p-5 space-y-3">
          <h3 className="font-bold text-stone-100 flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-red-400" />
            {t(
              `2D-карта смертей (${analysis.deaths.length})`,
              `2D Death Map (${analysis.deaths.length})`
            )}
          </h3>
          <div className="relative w-full h-48 rounded-xl bg-[#12100e] border border-[#2c261f] overflow-hidden">
            {/* Simplified Deadlock 4-lane schematic */}
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <line x1="15" y1="88" x2="15" y2="12" stroke="#2c261f" strokeWidth="1.2" />
              <line x1="40" y1="88" x2="40" y2="12" stroke="#2c261f" strokeWidth="1.2" />
              <line x1="60" y1="88" x2="60" y2="12" stroke="#2c261f" strokeWidth="1.2" />
              <line x1="85" y1="88" x2="85" y2="12" stroke="#2c261f" strokeWidth="1.2" />
              <line x1="10" y1="50" x2="90" y2="50" stroke="#3a3328" strokeDasharray="2 2" strokeWidth="0.8" />
              <circle cx="50" cy="50" r="6" fill="none" stroke="#3a3328" strokeWidth="0.8" />
              {analysis.deaths.map((d, idx) => {
                const cx = toMapPct(d.x);
                const cy = 100 - toMapPct(d.y);
                const isEarly = d.gameTimeSec <= 600;
                return (
                  <g key={idx}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isEarly ? "3.4" : "2.6"}
                      fill={isEarly ? "#ef4444" : "#f59e0b"}
                      stroke="#12100e"
                      strokeWidth="0.8"
                    >
                      <title>
                        Death #{idx + 1} at {d.minute}m (TTK: {d.timeToKill}s)
                      </title>
                    </circle>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-stone-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              {t("Ранняя смерть (<10 мин)", "Early death (<10m)")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              {t("Мид/лейт смерть", "Mid/Late death")}
            </span>
          </div>
        </div>
      </div>

      {/* 12-Player Scoreboard */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-stone-100">
          {t(
            "Таблица матча (нажми на игрока, чтобы разобрать его игру)",
            "Match Scoreboard (click any player to inspect their review)"
          )}
        </h2>
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#322c23] text-xs uppercase text-stone-400">
                <th className="py-3 px-4">{t("Команда", "Team")}</th>
                <th className="py-3 px-4">{t("Герой / Игрок", "Hero / Player")}</th>
                <th className="py-3 px-4">K / D / A</th>
                <th className="py-3 px-4">{t("Души", "Souls")}</th>
                <th className="py-3 px-4">{t("Урон героям", "Hero Dmg")}</th>
                <th className="py-3 px-4">{t("По объектам", "Obj Dmg")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28231c]">
              {scoreboard.map((p) => {
                const hero = getHero(p.hero_id);
                const isSelected = p.account_id === data.analyzedAccountId;
                return (
                  <tr
                    key={`${p.team}-${p.account_id}`}
                    onClick={() =>
                      router.push(
                        `/match/${data.matchId}?account=${p.account_id}`
                      )
                    }
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-amber-500/15"
                        : "hover:bg-white/[0.04]"
                    }`}
                  >
                    <td className="py-2.5 px-4">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                          p.team === data.winningTeam
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-stone-500/15 text-stone-400"
                        }`}
                      >
                        {p.team === 0 ? "Amber" : "Sapphire"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <HeroAvatar heroId={p.hero_id} size="sm" />
                        <div>
                          <div className="font-semibold text-stone-100">
                            {hero.name}
                          </div>
                          <div className="text-[11px] text-stone-400 flex items-center gap-1.5">
                            {p.avatar ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={p.avatar}
                                alt={p.personaName || ""}
                                className="h-3.5 w-3.5 rounded-sm object-cover"
                              />
                            ) : null}
                            <span>{p.personaName || `#${p.account_id}`}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-stone-200">
                      {p.kills} / {p.deaths} / {p.assists}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-amber-300">
                      {p.net_worth.toLocaleString("en-US")}
                    </td>
                    <td className="py-2.5 px-4 text-stone-300">
                      {p.player_damage.toLocaleString("en-US")}
                    </td>
                    <td className="py-2.5 px-4 text-stone-300">
                      {p.boss_damage.toLocaleString("en-US")}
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

export default function MatchDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24 text-stone-400">
          Loading match...
        </div>
      }
    >
      <MatchDetailContent />
    </Suspense>
  );
}
