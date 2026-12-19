"use client";

import { Clock, Flame, TrendingUp } from "lucide-react";
import type { PlayerMatchSummary } from "@/lib/deadlock-api";
import { useApp } from "@/lib/app-context";

export function ProfileAnalyticsCharts({
  matches,
}: {
  matches: PlayerMatchSummary[];
}) {
  const { t } = useApp();
  if (matches.length < 3) return null;

  // Chronological last 20 matches (oldest -> newest)
  const chrono = [...matches.slice(0, 20)].reverse();
  const spmSeries = chrono.map((m) =>
    Math.round(m.net_worth / Math.max(m.match_duration_s / 60, 1))
  );
  const maxSpm = Math.max(...spmSeries, 1200);
  const minSpm = Math.min(...spmSeries, 600);
  const span = Math.max(maxSpm - minSpm, 200);

  // Current streak
  const latestWon = matches[0].player_team === matches[0].match_result;
  let streak = 0;
  for (const m of matches) {
    if ((m.player_team === m.match_result) === latestWon) streak++;
    else break;
  }

  // Winrate by match duration buckets
  const buckets = [
    {
      label: t("Быстрые (<28 мин)", "Short (<28m)"),
      items: matches.filter((m) => m.match_duration_s < 28 * 60),
    },
    {
      label: t("Средние (28–38 мин)", "Mid (28–38m)"),
      items: matches.filter(
        (m) => m.match_duration_s >= 28 * 60 && m.match_duration_s < 38 * 60
      ),
    },
    {
      label: t("Лейт (38+ мин)", "Late (38m+)"),
      items: matches.filter((m) => m.match_duration_s >= 38 * 60),
    },
  ].map((b) => {
    const w = b.items.filter((m) => m.player_team === m.match_result).length;
    const wr = b.items.length > 0 ? Math.round((w / b.items.length) * 100) : 0;
    return { ...b, wins: w, total: b.items.length, wr };
  });

  // Session / Tilt detector (gap <= 90 min = same session)
  const chronoAll = [...matches].sort((a, b) => a.start_time - b.start_time);
  let sessionIndex = 0;
  let prevEnd = 0;
  let freshWins = 0;
  let freshTotal = 0;
  let marathonWins = 0;
  let marathonTotal = 0;

  for (const m of chronoAll) {
    if (prevEnd > 0 && m.start_time - prevEnd <= 90 * 60) {
      sessionIndex++;
    } else {
      sessionIndex = 1;
    }
    prevEnd = m.start_time + m.match_duration_s;
    const won = m.player_team === m.match_result;
    if (sessionIndex <= 2) {
      freshTotal++;
      if (won) freshWins++;
    } else {
      marathonTotal++;
      if (won) marathonWins++;
    }
  }

  const freshWr = freshTotal ? Math.round((freshWins / freshTotal) * 100) : 0;
  const marathonWr = marathonTotal
    ? Math.round((marathonWins / marathonTotal) * 100)
    : 0;
  const tiltDrop = freshTotal >= 3 && marathonTotal >= 3 && freshWr - marathonWr >= 12;

  return (
    <section className="grid lg:grid-cols-3 gap-4">
      {/* 1. Recent 20-Match Form & Souls/min Trend */}
      <div className="card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-xs uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-amber-400" />
            {t("Динамика душ/мин (20 игр)", "Souls/min Trend (20 Games)")}
          </h3>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded ${
              latestWon
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-red-500/15 text-red-300"
            }`}
          >
            {streak}
            {latestWon ? "W" : "L"} {t("подряд", "streak")}
          </span>
        </div>

        <svg viewBox="0 0 260 90" className="w-full h-24 overflow-visible">
          <polyline
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2"
            points={spmSeries
              .map((val, i) => {
                const x = (i / Math.max(spmSeries.length - 1, 1)) * 250 + 5;
                const y = 78 - ((val - minSpm) / span) * 66;
                return `${x},${y}`;
              })
              .join(" ")}
          />
          {chrono.map((m, i) => {
            const won = m.player_team === m.match_result;
            const x = (i / Math.max(spmSeries.length - 1, 1)) * 250 + 5;
            const y = 78 - ((spmSeries[i] - minSpm) / span) * 66;
            return (
              <circle
                key={m.match_id}
                cx={x}
                cy={y}
                r="3.2"
                fill={won ? "#34d399" : "#ef4444"}
                stroke="#12100e"
                strokeWidth="0.8"
              >
                <title>
                  #{m.match_id}: {spmSeries[i]} spm ({won ? "WIN" : "LOSS"})
                </title>
              </circle>
            );
          })}
        </svg>

        <div className="flex gap-1">
          {chrono.map((m) => {
            const won = m.player_team === m.match_result;
            return (
              <div
                key={`bar-${m.match_id}`}
                className={`h-2 flex-1 rounded-sm ${
                  won ? "bg-emerald-500/80" : "bg-red-500/70"
                }`}
                title={`#${m.match_id} (${won ? "WIN" : "LOSS"})`}
              />
            );
          })}
        </div>
      </div>

      {/* 2. Winrate by Match Duration */}
      <div className="card p-5 space-y-3">
        <h3 className="font-bold text-xs uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-amber-400" />
          {t("Винрейт по длительности игры", "Winrate by Match Duration")}
        </h3>
        <div className="space-y-2.5">
          {buckets.map((b) => (
            <div key={b.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-300">{b.label}</span>
                <span className="font-mono text-stone-200">
                  <b
                    className={
                      b.total === 0
                        ? "text-stone-500"
                        : b.wr >= 52
                          ? "text-emerald-400"
                          : b.wr < 46
                            ? "text-red-400"
                            : "text-amber-300"
                    }
                  >
                    {b.total > 0 ? `${b.wr}%` : "—"}
                  </b>{" "}
                  <span className="text-stone-500">({b.total})</span>
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#12100e] overflow-hidden border border-[#2c261f]">
                <div
                  className={`h-full rounded-full ${
                    b.wr >= 52
                      ? "bg-emerald-400"
                      : b.wr < 46
                        ? "bg-red-500"
                        : "bg-amber-400"
                  }`}
                  style={{ width: `${b.total > 0 ? Math.max(b.wr, 6) : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Session / Tilt Detector */}
      <div className="card p-5 flex flex-col justify-between space-y-3">
        <h3 className="font-bold text-xs uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
          <Flame className="h-4 w-4 text-amber-400" />
          {t("Детектор тильта (по сессиям)", "Session & Tilt Detector")}
        </h3>

        <div className="grid grid-cols-2 gap-2.5 text-center">
          <div className="rounded-xl bg-[#12100e] border border-[#2c261f] p-3">
            <div className="text-[11px] text-stone-400">
              {t("1–2 игра сессии", "Games 1–2")}
            </div>
            <div className="text-xl font-black text-emerald-400 mt-0.5">
              {freshTotal ? `${freshWr}%` : "—"}
            </div>
            <div className="text-[10px] text-stone-500">
              {freshWins}W / {freshTotal}G
            </div>
          </div>
          <div className="rounded-xl bg-[#12100e] border border-[#2c261f] p-3">
            <div className="text-[11px] text-stone-400">
              {t("3+ игра подряд", "Game 3+ in a row")}
            </div>
            <div
              className={`text-xl font-black mt-0.5 ${
                tiltDrop ? "text-red-400" : "text-amber-300"
              }`}
            >
              {marathonTotal ? `${marathonWr}%` : "—"}
            </div>
            <div className="text-[10px] text-stone-500">
              {marathonWins}W / {marathonTotal}G
            </div>
          </div>
        </div>

        <p className="text-xs text-stone-400 leading-relaxed">
          {tiltDrop
            ? t(
                `Внимание: после 2 игр подряд твой винрейт падает на ${freshWr - marathonWr}%! Делай перерыв после 2 каток.`,
                `Heads up: your winrate drops by ${freshWr - marathonWr}% after 2 consecutive games. Take short breaks!`
              )
            : t(
                "Отличная выносливость: твоя форма держится стабильно даже в длинных сессиях подряд.",
                "Great mental stamina: your winrate stays steady even during longer play sessions."
              )}
        </p>
      </div>
    </section>
  );
}
