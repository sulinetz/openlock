"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GitMerge, ShieldAlert, Sparkles } from "lucide-react";
import type { HeroSynergyRow } from "@/lib/deadlock-api";
import { getAllHeroes, getHero } from "@/lib/heroes";
import { explainHeroSynergy } from "@/lib/hero-synergy-explainer";
import { useApp } from "@/lib/app-context";
import { HeroAvatar } from "./HeroAvatar";

export function SynergiesView({ synergies }: { synergies: HeroSynergyRow[] }) {
  const { lang, t } = useApp();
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
            "Выбери своего героя или героя друга — покажем лучшие связки с максимальным винрейтом на ранге Oracle+ и объясним, за счёт каких скиллов работает комбо.",
            "Pick your hero or your duo partner's hero to see the highest-winrate Oracle+ combos and exactly how their abilities chain together."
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
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5 space-y-3">
          <h2 className="font-bold text-sm text-emerald-300 flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            {t(
              `Лучшие напарники для ${selectedHero.name} — почему работает комбо`,
              `Best Duo Partners for ${selectedHero.name} — Why It Works`
            )}
          </h2>
          <div className="space-y-2.5">
            {bestPartners.map((p) => {
              const exp = explainHeroSynergy(selectedHeroId, p.partnerId, true);
              return (
                <div
                  key={p.partnerId}
                  className="rounded-xl bg-[#12100e] border border-[#2a241d] hover:border-emerald-500/40 p-3.5 space-y-2 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/builds/${p.partnerId}`}
                      className="flex items-center gap-2 group min-w-0"
                    >
                      <HeroAvatar heroId={selectedHeroId} size="sm" />
                      <span className="text-stone-500">+</span>
                      <HeroAvatar heroId={p.partnerId} size="sm" />
                      <span className="font-bold text-xs sm:text-sm text-stone-100 group-hover:text-amber-300 truncate">
                        {p.partner.name}
                      </span>
                    </Link>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {lang === "ru" ? exp.tagRu : exp.tagEn}
                      </span>
                      <div className="text-right text-xs">
                        <span className="font-bold text-emerald-400">
                          {p.wr.toFixed(1)}% WR
                        </span>
                        <span className="text-stone-500 ml-1">
                          ({p.matches})
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-stone-300 leading-relaxed pl-2 border-l-2 border-emerald-500/40">
                    {lang === "ru" ? exp.reasonRu : exp.reasonEn}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card p-5 space-y-3">
          <h2 className="font-bold text-sm text-red-400 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4" />
            {t(
              `Слабая синергия с ${selectedHero.name} — в чём проблема связки`,
              `Weak Combos with ${selectedHero.name} — Why It Struggles`
            )}
          </h2>
          <div className="space-y-2.5">
            {worstPartners.map((p) => {
              const exp = explainHeroSynergy(
                selectedHeroId,
                p.partnerId,
                false
              );
              return (
                <div
                  key={p.partnerId}
                  className="rounded-xl bg-[#12100e] border border-[#2a241d] hover:border-red-500/40 p-3.5 space-y-2 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/builds/${p.partnerId}`}
                      className="flex items-center gap-2 group min-w-0"
                    >
                      <HeroAvatar heroId={selectedHeroId} size="sm" />
                      <span className="text-stone-500">+</span>
                      <HeroAvatar heroId={p.partnerId} size="sm" />
                      <span className="font-bold text-xs sm:text-sm text-stone-100 group-hover:text-amber-300 truncate">
                        {p.partner.name}
                      </span>
                    </Link>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-red-500/15 text-red-300 border border-red-500/30">
                        {lang === "ru" ? exp.tagRu : exp.tagEn}
                      </span>
                      <div className="text-right text-xs">
                        <span className="font-bold text-red-400">
                          {p.wr.toFixed(1)}% WR
                        </span>
                        <span className="text-stone-500 ml-1">
                          ({p.matches})
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-stone-300 leading-relaxed pl-2 border-l-2 border-red-500/40">
                    {lang === "ru" ? exp.reasonRu : exp.reasonEn}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Global Top Duos with Explanations */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-stone-100">
          {t("Топ-12 сильнейших дуо меты (Oracle+)", "Top 12 Meta Duo Combos (Oracle+)")}
        </h2>
        <div className="grid md:grid-cols-2 gap-3">
          {globalTopDuos.map((d, idx) => {
            const hero1 = getHero(d.h1);
            const hero2 = getHero(d.h2);
            const exp = explainHeroSynergy(d.h1, d.h2, true);
            return (
              <div
                key={`${d.h1}-${d.h2}`}
                className="card p-4 space-y-2.5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-mono text-stone-500">
                      #{idx + 1}
                    </span>
                    <HeroAvatar heroId={d.h1} size="sm" />
                    <HeroAvatar heroId={d.h2} size="sm" />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-stone-100 truncate">
                        {hero1.name} + {hero2.name}
                      </div>
                      <div className="text-[11px] text-amber-300 font-medium">
                        {lang === "ru" ? exp.tagRu : exp.tagEn} ·{" "}
                        <span className="text-stone-500">
                          {d.matches.toLocaleString("en-US")} игр
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-emerald-400 shrink-0">
                    {d.wr.toFixed(1)}%
                  </span>
                </div>
                <p className="text-xs text-stone-400 leading-relaxed border-t border-[#2a241d] pt-2">
                  {lang === "ru" ? exp.reasonRu : exp.reasonEn}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
