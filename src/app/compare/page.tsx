"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2, Scale, Swords } from "lucide-react";
import { useApp } from "@/lib/app-context";
import {
  DEMO_ACCOUNT_ID,
  type PlayerHeroStatRow,
  type PlayerMatchSummary,
  type PlayerRankResponse,
  type SteamProfileInfo,
} from "@/lib/deadlock-api";
import { getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";
import { RankBadge } from "@/components/RankBadge";
import { PlayerSearchBox } from "@/components/PlayerSearchBox";
import { PatternBadges } from "@/components/PatternBadges";
import { detectBehaviorPatterns } from "@/lib/player-patterns";

interface PlayerData {
  accountId: number;
  steamProfile?: SteamProfileInfo | null;
  rank?: PlayerRankResponse | null;
  matches: PlayerMatchSummary[];
  heroStats: PlayerHeroStatRow[];
}

function summarize(d: PlayerData | null) {
  if (!d || d.matches.length === 0) {
    return { wr: 0, spm: 0, deaths: 0, kda: 0, lhpm: 0, count: 0 };
  }
  const m = d.matches;
  const wins = m.filter((x) => x.player_team === x.match_result).length;
  const spm =
    m.reduce(
      (a, x) => a + x.net_worth / Math.max(x.match_duration_s / 60, 1),
      0
    ) / m.length;
  const deaths = m.reduce((a, x) => a + x.player_deaths, 0) / m.length;
  const kda =
    m.reduce(
      (a, x) =>
        a + (x.player_kills + x.player_assists) / Math.max(x.player_deaths, 1),
      0
    ) / m.length;
  const lhpm =
    m.reduce(
      (a, x) => a + x.last_hits / Math.max(x.match_duration_s / 60, 1),
      0
    ) / m.length;
  return {
    wr: (wins / m.length) * 100,
    spm: Math.round(spm),
    deaths: Number(deaths.toFixed(1)),
    kda: Number(kda.toFixed(2)),
    lhpm: Number(lhpm.toFixed(1)),
    count: m.length,
  };
}

export default function ComparePlayersPage() {
  const { t, activeAccountId } = useApp();
  const [leftId, setLeftId] = useState<number>(activeAccountId);
  const [rightId, setRightId] = useState<number>(
    activeAccountId === DEMO_ACCOUNT_ID ? 49553515 : DEMO_ACCOUNT_ID
  );
  const [left, setLeft] = useState<PlayerData | null>(null);
  const [right, setRight] = useState<PlayerData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLeftId(activeAccountId);
    setRightId((prev) =>
      prev === activeAccountId
        ? activeAccountId === DEMO_ACCOUNT_ID
          ? 49553515
          : DEMO_ACCOUNT_ID
        : prev
    );
  }, [activeAccountId]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      fetch(`/api/player/${leftId}`).then((r) => (r.ok ? r.json() : null)),
      fetch(`/api/player/${rightId}`).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([l, r]) => {
        if (!cancelled) {
          setLeft(l);
          setRight(r);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [leftId, rightId]);

  const sL = summarize(left);
  const sR = summarize(right);

  const metrics = [
    {
      label: t("Винрейт (посл. матчи)", "Recent Winrate"),
      lVal: `${sL.wr.toFixed(1)}%`,
      rVal: `${sR.wr.toFixed(1)}%`,
      lWins: sL.wr > sR.wr,
      rWins: sR.wr > sL.wr,
    },
    {
      label: t("Душ в минуту", "Souls / min"),
      lVal: `${sL.spm}`,
      rVal: `${sR.spm}`,
      lWins: sL.spm > sR.spm,
      rWins: sR.spm > sL.spm,
    },
    {
      label: "KDA",
      lVal: `${sL.kda}`,
      rVal: `${sR.kda}`,
      lWins: sL.kda > sR.kda,
      rWins: sR.kda > sL.kda,
    },
    {
      label: t("Смертей / матч (меньше = лучше)", "Deaths / match (lower = better)"),
      lVal: `${sL.deaths}`,
      rVal: `${sR.deaths}`,
      lWins: sL.deaths < sR.deaths && sL.count > 0,
      rWins: sR.deaths < sL.deaths && sR.count > 0,
    },
    {
      label: t("Добиваний крипов / мин", "Last Hits / min"),
      lVal: `${sL.lhpm}`,
      rVal: `${sR.lhpm}`,
      lWins: sL.lhpm > sR.lhpm,
      rWins: sR.lhpm > sL.lhpm,
    },
  ];

  // Shared heroes head-to-head
  const rightHeroMap = new Map(
    (right?.heroStats ?? []).map((h) => [h.hero_id, h])
  );
  const sharedHeroes = (left?.heroStats ?? [])
    .filter((h) => rightHeroMap.has(h.hero_id) && h.matches_played >= 2)
    .map((lh) => ({
      heroId: lh.hero_id,
      left: lh,
      right: rightHeroMap.get(lh.hero_id)!,
    }))
    .sort(
      (a, b) =>
        b.left.matches_played +
        b.right.matches_played -
        (a.left.matches_played + a.right.matches_played)
    )
    .slice(0, 8);

  return (
    <div className="space-y-8 pb-12">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <Scale className="h-3.5 w-3.5" />
          1v1 Head-to-Head
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
          {t("Сравнение двух игроков 1-на-1", "1v1 Player Comparison")}
        </h1>
        <p className="text-sm text-stone-400 mt-1">
          {t(
            "Сравни себя с другом или любым топ-игроком мира по фарму, выживаемости, KDA и общим героям.",
            "Compare yourself side-by-side against a friend or any top leaderboard player."
          )}
        </p>
      </div>

      {/* Player Selectors */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-4 space-y-3">
          <div className="text-xs font-semibold text-amber-400">
            {t("Игрок 1 (Слева)", "Player 1 (Left)")}
          </div>
          <PlayerSearchBox compact onSelect={(id) => setLeftId(id)} />
          {left && (
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between">
                <Link
                  href={`/profile?account=${left.accountId}`}
                  className="flex items-center gap-3 group"
                >
                  {left.steamProfile?.avatarmedium && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={left.steamProfile.avatarmedium}
                      alt={left.steamProfile.personaname}
                      className="h-10 w-10 rounded-xl border border-amber-500/40 object-cover"
                    />
                  )}
                  <div>
                    <div className="font-bold text-stone-100 group-hover:text-amber-300">
                      {left.steamProfile?.personaname || `#${left.accountId}`}
                    </div>
                    <div className="text-[11px] font-mono text-stone-500">
                      #{left.accountId}
                    </div>
                  </div>
                </Link>
                <RankBadge badge={left.rank?.badge} size="sm" />
              </div>
              <PatternBadges
                patterns={detectBehaviorPatterns(left.matches, left.heroStats).slice(0, 5)}
                compact
              />
            </div>
          )}
        </div>

        <div className="card p-4 space-y-3">
          <div className="text-xs font-semibold text-sky-400">
            {t("Игрок 2 (Справа)", "Player 2 (Right)")}
          </div>
          <PlayerSearchBox compact onSelect={(id) => setRightId(id)} />
          {right && (
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between">
                <Link
                  href={`/profile?account=${right.accountId}`}
                  className="flex items-center gap-3 group"
                >
                  {right.steamProfile?.avatarmedium && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={right.steamProfile.avatarmedium}
                      alt={right.steamProfile.personaname}
                      className="h-10 w-10 rounded-xl border border-sky-500/40 object-cover"
                    />
                  )}
                  <div>
                    <div className="font-bold text-stone-100 group-hover:text-sky-300">
                      {right.steamProfile?.personaname || `#${right.accountId}`}
                    </div>
                    <div className="text-[11px] font-mono text-stone-500">
                      #{right.accountId}
                    </div>
                  </div>
                </Link>
                <RankBadge badge={right.rank?.badge} size="sm" />
              </div>
              <PatternBadges
                patterns={detectBehaviorPatterns(right.matches, right.heroStats).slice(0, 5)}
                compact
              />
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-2 text-stone-400 text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
          {t("Сравниваем игроков...", "Comparing players...")}
        </div>
      ) : (
        <>
          {/* Head-to-Head Metrics */}
          <div className="card p-5 space-y-3">
            {metrics.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-3 items-center rounded-xl bg-[#12100e] border border-[#2a241d] px-4 py-3 text-sm"
              >
                <div
                  className={`font-black text-base ${
                    row.lWins ? "text-emerald-400" : "text-stone-300"
                  }`}
                >
                  {row.lVal}
                </div>
                <div className="text-center text-xs text-stone-400">
                  {row.label}
                </div>
                <div
                  className={`text-right font-black text-base ${
                    row.rWins ? "text-emerald-400" : "text-stone-300"
                  }`}
                >
                  {row.rVal}
                </div>
              </div>
            ))}
          </div>

          {/* Shared Hero Comparison */}
          {sharedHeroes.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-stone-100 flex items-center gap-2">
                <Swords className="h-5 w-5 text-amber-400" />
                {t("Общие герои — кто сильнее?", "Shared Heroes — Who Plays Better?")}
              </h2>
              <div className="grid md:grid-cols-2 gap-3">
                {sharedHeroes.map((sh) => {
                  const hero = getHero(sh.heroId);
                  const lWr =
                    (sh.left.wins / Math.max(sh.left.matches_played, 1)) * 100;
                  const rWr =
                    (sh.right.wins / Math.max(sh.right.matches_played, 1)) * 100;
                  return (
                    <div
                      key={sh.heroId}
                      className="card p-4 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="text-left">
                        <div
                          className={`font-bold text-sm ${
                            lWr >= rWr ? "text-emerald-400" : "text-stone-300"
                          }`}
                        >
                          {lWr.toFixed(0)}% WR
                        </div>
                        <div className="text-stone-500">
                          {sh.left.matches_played}G ·{" "}
                          {Math.round(sh.left.networth_per_min)} spm
                        </div>
                      </div>

                      <div className="flex flex-col items-center gap-1">
                        <HeroAvatar heroId={sh.heroId} size="md" />
                        <span className="font-bold text-stone-100">
                          {hero.name}
                        </span>
                      </div>

                      <div className="text-right">
                        <div
                          className={`font-bold text-sm ${
                            rWr >= lWr ? "text-emerald-400" : "text-stone-300"
                          }`}
                        >
                          {rWr.toFixed(0)}% WR
                        </div>
                        <div className="text-stone-500">
                          {sh.right.matches_played}G ·{" "}
                          {Math.round(sh.right.networth_per_min)} spm
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
