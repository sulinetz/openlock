"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GitMerge, ShieldAlert, Sparkles } from "lucide-react";
import type { HeroSynergyRow } from "@/lib/deadlock-api";
import { getAllHeroes, getHero } from "@/lib/heroes";
import { useApp } from "@/lib/app-context";
import { HeroAvatar } from "./HeroAvatar";

export function SynergiesView({ synergies }: { synergies: HeroSynergyRow[] }) {
  const { t } = useApp();
  const heroes = useMemo(() => getAllHeroes(), []);
  const [selectedHeroId, setSelectedHeroId] = useState<number>(13); // Haze default

  const selectedHero = getHero(selectedHeroId);

  const heroPairs = useMemo(() => {
    const map = new Map<number, { wins: number; matches: number }>();
    for (const r of synergies) {
      if (r.matches_played < 300) continue;
      if (r.hero_id1 === selectedHeroId) {
        map.set(r.hero_id2, { wins: r.wins, matches: r.matches_played });
      } else if (r.hero_id2 === selectedHeroId) {
        map.set(r.hero_id1, { wins: r.wins, matches: r.matches_played });
      }
    }
    return Array.from(map.entries())
      .map(([partnerId, st]) => ({
        partnerId,
        partner: getHero(partnerId),
        wr: (st.wins / Math.max(st.matches, 1)) * 100,
        matches: st.matches,
      }))
      .sort((a, b) => b.wr - a.wr);
  }, [synergies, selectedHeroId]);

  const globalTopDuos = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{
      h1: number;
      h2: number;
      wr: number;
      matches: number;
    }> = [];
    for (const r of synergies) {
      if (r.matches_played < 800) continue;
      const a = Math.min(r.hero_id1, r.hero_id2);
      const b = Math.max(r.hero_id1, r.hero_id2);
      const key = `${a}-${b}`;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({
        h1: a,
        h2: b,
        wr: (r.wins / Math.max(r.matches_played, 1)) * 100,
        matches: r.matches_played,
      });
    }
    return list.sort((x, y) => y.wr - x.wr).slice(0, 12);
  }, [synergies]);

  const bestPartners = heroPairs.slice(0, 6);
  const worstPartners = [...heroPairs].reverse().slice(0, 6);

  return (
    <div className="space-y-8 pb-12">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <GitMerge className="h-3.5 w-3.5" />
          Oracle+ Duo Calculator
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
          {t("Синергии героев для дуо и пати", "Hero Duo Synergies (Oracle+)")}
        </h1>
        <p className="text-sm text-stone-400 mt-1">
          {t(
            "Выбери своего героя или героя друга — покажем лучшие связки с максимальным винрейтом на ранге Oracle+.",
            "Pick your hero or your duo partner's hero to see the highest-winrate combos in Oracle+."
          )}
        </p>
      </div>

      {/* Hero Picker */}
      <div className="card p-4 space-y-3">
        <div className="text-xs font-semibold text-stone-400">
          {t("Выбери героя:", "Select a hero:")}
        </div>
        <div className="flex flex-wrap gap-2">
          {heroes.map((h) => {
            const active = h.id === selectedHeroId;
            return (
              <button
                key={h.id}
                onClick={() => setSelectedHeroId(h.id)}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-all ${
                  active
                    ? "bg-amber-500/20 border-amber-500 text-amber-200"
                    : "bg-[#12100e] border-[#2c261f] text-stone-300 hover:border-stone-500"
                }`}
              >
                <HeroAvatar heroId={h.id} size="sm" />
                <span>{h.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Best & Worst Partners for Selected Hero */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-5 space-y-3">
          <h2 className="font-bold text-sm text-emerald-300 flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            {t(
              `Лучшие напарники для ${selectedHero.name}`,
              `Best Duo Partners for ${selectedHero.name}`
            )}
          </h2>
          <div className="space-y-2">
            {bestPartners.map((p) => (
              <Link
                key={p.partnerId}
                href={`/builds/${p.partnerId}`}
                className="flex items-center justify-between rounded-lg bg-[#12100e] border border-[#2a241d] hover:border-emerald-500/40 px-3 py-2 text-xs transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <HeroAvatar heroId={selectedHeroId} size="sm" />
                  <span className="text-stone-500">+</span>
                  <HeroAvatar heroId={p.partnerId} size="sm" />
                  <span className="font-semibold text-stone-100">
                    {p.partner.name}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-emerald-400">
                    {p.wr.toFixed(1)}% WR
                  </span>
                  <span className="text-stone-500 ml-2">({p.matches})</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="card p-5 space-y-3">
          <h2 className="font-bold text-sm text-red-400 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4" />
            {t(
              `Слабая синергия с ${selectedHero.name}`,
              `Lowest Winrate Combos with ${selectedHero.name}`
            )}
          </h2>
          <div className="space-y-2">
            {worstPartners.map((p) => (
              <Link
                key={p.partnerId}
                href={`/builds/${p.partnerId}`}
                className="flex items-center justify-between rounded-lg bg-[#12100e] border border-[#2a241d] hover:border-red-500/40 px-3 py-2 text-xs transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <HeroAvatar heroId={selectedHeroId} size="sm" />
                  <span className="text-stone-500">+</span>
                  <HeroAvatar heroId={p.partnerId} size="sm" />
                  <span className="font-semibold text-stone-100">
                    {p.partner.name}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-red-400">
                    {p.wr.toFixed(1)}% WR
                  </span>
                  <span className="text-stone-500 ml-2">({p.matches})</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Global Top Duos */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-stone-100">
          {t("Топ-12 сильнейших дуо меты (Oracle+)", "Top 12 Meta Duo Combos (Oracle+)")}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {globalTopDuos.map((d, idx) => {
            const hero1 = getHero(d.h1);
            const hero2 = getHero(d.h2);
            return (
              <div
                key={`${d.h1}-${d.h2}`}
                className="card p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xs font-mono text-stone-500">
                    #{idx + 1}
                  </span>
                  <HeroAvatar heroId={d.h1} size="sm" />
                  <HeroAvatar heroId={d.h2} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-stone-100 truncate">
                      {hero1.name} + {hero2.name}
                    </div>
                    <div className="text-[11px] text-stone-500">
                      {d.matches.toLocaleString("en-US")} matches
                    </div>
                  </div>
                </div>
                <span className="text-sm font-bold text-emerald-400 shrink-0">
                  {d.wr.toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
