"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Loader2, Radio, RefreshCw, ShieldAlert } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";
import { RankBadge } from "@/components/RankBadge";
import { PlayerSearchBox } from "@/components/PlayerSearchBox";
import type { BehaviorPattern } from "@/lib/player-patterns";

interface LivePlayer {
  accountId: number;
  personaName: string;
  avatar: string;
  team: number;
  heroId: number;
  badge: number | null;
  patterns?: BehaviorPattern[];
}

interface LivePayload {
  totalActive: number;
  playerInLiveMatch: boolean;
  liveMatch: {
    matchId: number;
    startTime: number;
    players: LivePlayer[];
  } | null;
  featuredActive: Array<{
    matchId: number;
    startTime: number;
    heroes: number[];
  }>;
}

export default function LiveMatchScannerPage() {
  const { lang, t, activeAccountId } = useApp();
  const [targetAccount, setTargetAccount] = useState<number>(activeAccountId);
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [data, setData] = useState<LivePayload | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    (acc: number, mId: number | null) => {
      setLoading(true);
      const qs = mId ? `match=${mId}` : `account=${acc}`;
      fetch(`/api/live?${qs}`)
        .then((r) => r.json())
        .then((d) => setData(d))
        .finally(() => setLoading(false));
    },
    []
  );

  useEffect(() => {
    setTargetAccount(activeAccountId);
    load(activeAccountId, null);
  }, [activeAccountId, load]);

  const inspectFeatured = (mId: number) => {
    setSelectedMatchId(mId);
    load(targetAccount, mId);
  };

  const onSearchPlayer = (accId: number) => {
    setSelectedMatchId(null);
    setTargetAccount(accId);
    load(accId, null);
  };

  const team0 =
    data?.liveMatch?.players.filter((p) => p.team === 0) ?? [];
  const team1 =
    data?.liveMatch?.players.filter((p) => p.team !== 0) ?? [];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            {t("Live-сканер активных матчей", "Live Active Match Scanner")}
            {data ? ` · ${data.totalActive} online` : ""}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
            {t("Разведка живого лобби Deadlock", "Live Deadlock Lobby Scout")}
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            {t(
              "Проверь свой текущий матч или открой любое живое лобби: ранги всех 12 игроков, профили и подсказки по контр-закупке прямо во время игры.",
              "Check if a player is currently in-game or scout any live lobby: all 12 players' ranks, profiles, and counter-build tips."
            )}
          </p>
        </div>

        <button
          onClick={() => load(targetAccount, selectedMatchId)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#24201a] hover:bg-[#2d271f] border border-[#3a3328] px-3.5 py-2 text-xs font-semibold text-stone-200 shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5 text-amber-400" />
          {t("Обновить", "Refresh")}
        </button>
      </div>

      {/* Player Live Check */}
      <div className="card p-5 max-w-xl space-y-2">
        <div className="text-xs font-semibold text-stone-300">
          {t(
            "Проверить игрока в живом матче (по нику или Steam ID):",
            "Check if a player is in a live match:"
          )}
        </div>
        <PlayerSearchBox onSelect={onSearchPlayer} />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-2 text-stone-400 text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
          {t("Сканируем активные матчи Valve...", "Scanning active Valve matches...")}
        </div>
      ) : data?.liveMatch ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-100">
              🔴 Live Match #{data.liveMatch.matchId}
            </h2>
            <span className="text-xs text-emerald-400 font-semibold">
              {t("Матч идёт прямо сейчас", "In Progress Now")}
            </span>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            {[
              {
                title: "Amber Hand",
                list: team0,
                enemyIds: team1.map((p) => p.heroId),
                accent: "text-amber-300",
              },
              {
                title: "Sapphire Flame",
                list: team1,
                enemyIds: team0.map((p) => p.heroId),
                accent: "text-sky-300",
              },
            ].map((side) => (
              <div key={side.title} className="card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className={`font-bold text-sm ${side.accent}`}>
                    {side.title}
                  </div>
                  <Link
                    href={`/counter-builder?enemies=${side.enemyIds.join(",")}`}
                    className="text-[11px] font-semibold text-amber-400 hover:text-amber-300"
                  >
                    {t("Контр-закупка против врагов →", "Counter Enemy Team →")}
                  </Link>
                </div>
                <div className="space-y-2">
                  {side.list.map((p) => {
                    const hero = getHero(p.heroId);
                    return (
                      <Link
                        key={p.accountId}
                        href={`/profile?account=${p.accountId}`}
                        className="block rounded-lg bg-[#12100e] border border-[#2c261f] hover:border-amber-500/40 px-3 py-2.5 text-xs transition-colors space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <HeroAvatar heroId={p.heroId} size="sm" />
                            <div className="min-w-0">
                              <div className="font-bold text-stone-100 truncate">
                                {hero.name}
                              </div>
                              <div className="text-[11px] text-stone-400 truncate">
                                {p.personaName}
                              </div>
                            </div>
                          </div>
                          <RankBadge badge={p.badge} size="sm" />
                        </div>
                        {p.patterns && p.patterns.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {p.patterns.map((pat) => (
                              <span
                                key={pat.id}
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                                  pat.tone === "good"
                                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                    : pat.tone === "bad"
                                      ? "bg-red-500/15 text-red-300 border-red-500/30"
                                      : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                }`}
                              >
                                {lang === "ru" ? pat.labelRu : pat.labelEn}
                              </span>
                            ))}
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-stone-300">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold text-stone-100">
                {t(
                  `Матч игрока #${targetAccount} сейчас не найден в публичном Live-потоке Valve`,
                  `No public Valve Watch-tab match found for player #${targetAccount} right now`
                )}
              </div>
              <p className="text-xs text-stone-400 leading-relaxed">
                {t(
                  "Valve отдаёт в открытый Live-поток (вкладка Watch) в основном топ-200 хай-MMR матчей. Обычные катки Valve скрывает до конца игры — но ты можешь в 1 клик собрать идеальную контр-закупку против пика врага в Калькуляторе контр-пика!",
                  "Valve's Watch-tab API only broadcasts the top ~200 high-MMR lobbies live. Casual/mid-MMR games stay hidden until finished — use the Counter-Builder to counter your enemy draft right now!"
                )}
              </p>
            </div>
          </div>
          <Link
            href="/counter-builder"
            className="rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-4 py-2.5 text-xs shrink-0 text-center"
          >
            {t("Открыть Контр-пик →", "Open Counter-Builder →")}
          </Link>
        </div>
      )}

      {/* Featured Active Lobbies */}
      {data && data.featuredActive.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-stone-100">
            {t("Живые матчи онлайн — нажми для разведки лобби", "Active Matches Online — Click to Scout Lobby")}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.featuredActive.map((m) => (
              <button
                key={m.matchId}
                onClick={() => inspectFeatured(m.matchId)}
                className="text-left card card-hover p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-stone-100">
                    #{m.matchId}
                  </span>
                  <span className="text-[11px] text-emerald-400 font-semibold">
                    ● LIVE
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {m.heroes.slice(0, 12).map((hid, idx) => (
                    <HeroAvatar key={`${m.matchId}-${hid}-${idx}`} heroId={hid} size="sm" />
                  ))}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
