"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RotateCcw, Shield, ShieldCheck, Swords } from "lucide-react";
import type { HeroCounterRow } from "@/lib/deadlock-api";
import { getAllHeroes, getHero } from "@/lib/heroes";
import { getHeroCounterplay } from "@/lib/hero-counterplay";
import { useApp } from "@/lib/app-context";
import { HeroAvatar } from "./HeroAvatar";
import { ItemIcon } from "./ItemIcon";

interface ItemAssetSlim {
  name: string;
  image: string;
  slot: string;
}

export function CounterBuilderView({
  counters,
  itemAssets,
}: {
  counters: HeroCounterRow[];
  itemAssets: ItemAssetSlim[];
}) {
  const { lang, t } = useApp();
  const searchParams = useSearchParams();
  const initialEnemies = useMemo(() => {
    const raw = searchParams.get("enemies") || "";
    const parsed = raw
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isSafeInteger(n) && n > 0)
      .slice(0, 6);
    return parsed.length > 0 ? parsed : [6, 15, 19]; // Abrams, Bebop, Shiv default
  }, [searchParams]);

  const [enemies, setEnemies] = useState<number[]>(initialEnemies);
  const allHeroes = useMemo(() => getAllHeroes(), []);

  const toggleEnemy = (id: number) => {
    setEnemies((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 6) return prev;
      return [...prev, id];
    });
  };

  // 1. Aggregate Top Counter-Pick Heroes against the whole enemy draft (Oracle+)
  const topCounterHeroes = useMemo(() => {
    if (enemies.length === 0) return [];
    const enemySet = new Set(enemies);
    const scoreMap = new Map<
      number,
      { wrSum: number; count: number; totalMatches: number }
    >();

    for (const c of counters) {
      if (!enemySet.has(c.enemy_hero_id) || enemySet.has(c.hero_id)) continue;
      if (c.matches_played < 200) continue;
      const wr = (c.wins / Math.max(c.matches_played, 1)) * 100;
      const cur = scoreMap.get(c.hero_id) ?? {
        wrSum: 0,
        count: 0,
        totalMatches: 0,
      };
      cur.wrSum += wr;
      cur.count += 1;
      cur.totalMatches += c.matches_played;
      scoreMap.set(c.hero_id, cur);
    }

    return Array.from(scoreMap.entries())
      .filter(([, v]) => v.count >= Math.min(enemies.length, 2))
      .map(([heroId, v]) => ({
        heroId,
        hero: getHero(heroId),
        avgWr: v.wrSum / v.count,
        covered: v.count,
        matches: v.totalMatches,
      }))
      .sort((a, b) => b.avgWr - a.avgWr)
      .slice(0, 6);
  }, [counters, enemies]);

  // 2. Aggregate Priority Counter-Items ranked by how many enemy heroes they counter
  const priorityItems = useMemo(() => {
    const itemMap = new Map<string, { name: string; enemies: number[] }>();
    for (const eid of enemies) {
      const guide = getHeroCounterplay(eid);
      for (const itemName of guide.counterItems) {
        const key = itemName.toLowerCase();
        const cur = itemMap.get(key) ?? { name: itemName, enemies: [] };
        if (!cur.enemies.includes(eid)) cur.enemies.push(eid);
        itemMap.set(key, cur);
      }
    }

    return Array.from(itemMap.values())
      .map((entry) => {
        const asset = itemAssets.find(
          (a) => a.name.toLowerCase() === entry.name.toLowerCase()
        );
        return {
          name: asset?.name || entry.name,
          image: asset?.image || "",
          slot: asset?.slot || "upgrade",
          enemies: entry.enemies,
        };
      })
      .sort((a, b) => b.enemies.length - a.enemies.length)
      .slice(0, 6);
  }, [enemies, itemAssets]);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
            <Shield className="h-3.5 w-3.5" />
            Draft & Counter-Item Calculator
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
            {t("Калькулятор контр-закупки под команду врага", "Enemy Draft Counter-Builder")}
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            {t(
              "Выбери до 6 героев соперника — OpenLock соберёт приоритетные контр-предметы, лучших контр-героев Oracle+ и шпаргалку по игре против каждого.",
              "Select up to 6 enemy heroes to generate priority counter-items, top Oracle+ counter-picks, and matchup cheat-sheets."
            )}
          </p>
        </div>

        <button
          onClick={() => setEnemies([])}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#161310] border border-[#322c23] hover:bg-white/5 px-3 py-2 text-xs text-stone-300 shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t("Очистить выбор", "Clear")} ({enemies.length}/6)
        </button>
      </div>

      {/* Selected Enemy Draft Bar */}
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <span className="text-xs font-bold uppercase text-red-400">
          {t("Пик врага:", "Enemy Team:")}
        </span>
        {enemies.length === 0 ? (
          <span className="text-xs text-stone-500">
            {t("Выбери героев ниже...", "Click heroes below...")}
          </span>
        ) : (
          enemies.map((eid) => (
            <button
              key={eid}
              onClick={() => toggleEnemy(eid)}
              className="flex items-center gap-2 rounded-lg bg-red-500/15 border border-red-500/40 px-2.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-500/25"
              title="Remove"
            >
              <HeroAvatar heroId={eid} size="sm" />
              <span>{getHero(eid).name}</span>
              <span className="text-red-400">×</span>
            </button>
          ))
        )}
      </div>

      {/* Results: Priority Counter-Items & Best Counter Heroes */}
      {enemies.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-4">
          {/* Priority Counter Items */}
          <div className="card p-5 space-y-3 border-amber-500/35">
            <h2 className="font-bold text-sm text-amber-300 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              {t("Приоритетные контр-предметы против этого пика", "Priority Counter-Items vs This Draft")}
            </h2>
            <div className="space-y-2.5">
              {priorityItems.map((it) => (
                <div
                  key={it.name}
                  className="rounded-xl bg-[#12100e] border border-[#2c261f] p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ItemIcon
                      name={it.name}
                      image={it.image}
                      slot={it.slot}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-stone-100 truncate">
                        {it.name}
                      </div>
                      <div className="text-[11px] text-amber-300">
                        {t(
                          `Контрит ${it.enemies.length} из ${enemies.length} врагов`,
                          `Counters ${it.enemies.length} of ${enemies.length} enemies`
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {it.enemies.map((eid) => (
                      <HeroAvatar key={eid} heroId={eid} size="sm" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Best Counter-Pick Heroes */}
          <div className="card p-5 space-y-3">
            <h2 className="font-bold text-sm text-emerald-300 flex items-center gap-2">
              <Swords className="h-4 w-4" />
              {t("Топ героев против этого пика (Oracle+)", "Top Counter-Pick Heroes (Oracle+)")}
            </h2>
            <div className="space-y-2.5">
              {topCounterHeroes.map((h) => (
                <Link
                  key={h.heroId}
                  href={`/builds/${h.heroId}`}
                  className="rounded-xl bg-[#12100e] border border-[#2c261f] hover:border-emerald-500/40 p-3 flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <HeroAvatar heroId={h.heroId} size="md" />
                    <div>
                      <div className="font-bold text-sm text-stone-100">
                        {h.hero.name}
                      </div>
                      <div className="text-[11px] text-stone-400">
                        {h.hero.role} · {h.matches.toLocaleString("en-US")}{" "}
                        {t("матчей", "matches")}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-emerald-400">
                      {h.avgWr.toFixed(1)}% WR
                    </div>
                    <div className="text-[10px] text-stone-500">
                      vs {h.covered}/{enemies.length}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Per-Enemy Cheat Sheet */}
      {enemies.length > 0 && (
        <section className="card p-5 space-y-3">
          <h2 className="font-bold text-sm text-stone-100">
            {t("Шпаргалка против каждого героя в этом лобби", "Matchup Cheat-Sheet vs Selected Enemies")}
          </h2>
          <div className="grid md:grid-cols-2 gap-3">
            {enemies.map((eid) => {
              const h = getHero(eid);
              const g = getHeroCounterplay(eid);
              return (
                <div
                  key={eid}
                  className="rounded-xl bg-[#12100e] border border-[#2a241d] p-3.5 flex items-start gap-3"
                >
                  <HeroAvatar heroId={eid} size="sm" />
                  <div className="space-y-1">
                    <div className="font-bold text-xs text-stone-100">
                      {h.name}
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed">
                      {lang === "ru" ? g.shortTipRu : g.shortTipEn}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Hero Picker Grid */}
      <section className="card p-4 space-y-3">
        <div className="text-xs font-semibold text-stone-400">
          {t("Добавь героев вражеской команды (до 6):", "Pick enemy team heroes (up to 6):")}
        </div>
        <div className="flex flex-wrap gap-2">
          {allHeroes.map((h) => {
            const active = enemies.includes(h.id);
            return (
              <button
                key={h.id}
                onClick={() => toggleEnemy(h.id)}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-all ${
                  active
                    ? "bg-red-500/20 border-red-500 text-red-200"
                    : "bg-[#12100e] border-[#2c261f] text-stone-300 hover:border-stone-500"
                }`}
              >
                <HeroAvatar heroId={h.id} size="sm" />
                <span>{h.name}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
