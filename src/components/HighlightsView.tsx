"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Clock, Film, Play, Search } from "lucide-react";
import type { RecentMatchRow } from "@/lib/deadlock-api";
import { useApp } from "@/lib/app-context";

export function HighlightsView({
  recentMatches,
}: {
  recentMatches: RecentMatchRow[];
}) {
  const { t } = useApp();
  const router = useRouter();
  const [matchInput, setMatchInput] = useState("");

  const openMatch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = matchInput.trim();
    if (!/^\d+$/.test(cleaned)) return;
    router.push(`/match/${cleaned}`);
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <Film className="h-3.5 w-3.5" />
          {t("Бесплатные разборы и хайлайты", "Free Match Highlights & Live Feed")}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
          {t("Свежие матчи и 2D-хайлайты", "Fresh Matches & 2D Highlights")}
        </h1>
        <p className="text-sm text-stone-400 mt-1 max-w-2xl">
          {t(
            "Вместо платного серверного рендера видео — мгновенный разбор любого свежего матча по Match ID с 2D-картой смертей, графиком душ и таблицей всех 12 игроков.",
            "Instead of paywalled server video rendering, inspect any fresh match by Match ID with a 2D death map, souls timeline, and full 12-player breakdown."
          )}
        </p>
      </div>

      {/* Inspect any Match ID */}
      <form onSubmit={openMatch} className="card p-5 max-w-xl space-y-2">
        <label className="text-xs font-semibold text-stone-300">
          {t("Разобрать любой матч по Match ID:", "Inspect any match by Match ID:")}
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={matchInput}
              onChange={(e) => setMatchInput(e.target.value)}
              placeholder="108621309"
              className="w-full rounded-lg bg-[#12100e] border border-[#322c23] pl-9 pr-3 py-2 text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold px-4 py-2 text-sm"
          >
            <Play className="h-4 w-4" />
            {t("Открыть", "Inspect")}
          </button>
        </div>
      </form>

      {/* Recently Fetched Live Matches */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-stone-100">
          {t("Только что загруженные матчи (deadlock-api.com)", "Recently Fetched Matches (deadlock-api.com)")}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {recentMatches.map((m) => {
            const mins = Math.round((m.duration_s || 0) / 60);
            const firstPlayer = m.players?.[0]?.account_id;
            const href = firstPlayer
              ? `/match/${m.match_id}?account=${firstPlayer}`
              : `/match/${m.match_id}`;
            return (
              <Link
                key={m.match_id}
                href={href}
                className="card card-hover p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-sm text-stone-100">
                    #{m.match_id}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-stone-400">
                    <Clock className="h-3.5 w-3.5" />
                    {mins}m
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-stone-400">
                  <span>
                    {m.players?.length ?? 12} {t("игроков", "players")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                    {t("Разбор + 2D-карта", "Review + 2D Map")}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
