"use client";

import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import { getAllHeroes } from "@/lib/heroes";
import { useApp } from "@/lib/app-context";
import { HeroAvatar } from "@/components/HeroAvatar";

const ROLES = ["All", "Carry", "Assassin", "Bruiser", "Mage", "Support", "Tank"] as const;

export default function BuildsIndexPage() {
  const { t } = useApp();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<string>("All");

  const heroes = getAllHeroes().filter((h) => {
    const matchName = h.name.toLowerCase().includes(query.trim().toLowerCase());
    const matchRole = role === "All" || h.role === role;
    return matchName && matchRole;
  });

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-100">
          {t("Билды героев Deadlock", "Deadlock Hero Builds")}
        </h1>
        <p className="text-sm text-stone-400 mt-1">
          {t(
            "Все 44 героя · Популярные публичные билды с игровыми ID и статистика закупки Oracle+",
            "All 44 heroes · Top public in-game build IDs and Oracle+ item purchase timings"
          )}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="h-4 w-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Найти героя...", "Search hero...")}
            className="w-full rounded-lg bg-[#161310] border border-[#322c23] pl-9 pr-3 py-2 text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                role === r
                  ? "bg-amber-500 text-stone-950 border-amber-500"
                  : "bg-[#161310] text-stone-300 border-[#322c23] hover:border-stone-500"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {heroes.map((h) => (
          <Link
            key={h.id}
            href={`/builds/${h.id}`}
            className="card card-hover p-4 flex items-center gap-3"
          >
            <HeroAvatar heroId={h.id} size="md" />
            <div className="min-w-0">
              <div className="font-semibold text-sm text-stone-100 truncate">
                {h.name}
              </div>
              <div className="text-xs text-stone-400">{h.role}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
