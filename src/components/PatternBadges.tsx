"use client";

import { useState } from "react";
import type { BehaviorPattern, PatternTone } from "@/lib/player-patterns";
import { useApp } from "@/lib/app-context";

const TONE_CLS: Record<PatternTone, string> = {
  good: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/25",
  neutral: "bg-amber-500/15 text-amber-300 border-amber-500/35 hover:bg-amber-500/25",
  bad: "bg-red-500/15 text-red-300 border-red-500/35 hover:bg-red-500/25",
};

export function PatternBadges({
  patterns,
  compact = false,
}: {
  patterns: BehaviorPattern[];
  compact?: boolean;
}) {
  const { lang, t } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (patterns.length === 0) return null;

  const selected = patterns.find((p) => p.id === selectedId) ?? null;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-1.5">
        {patterns.map((p) => {
          const active = p.id === selectedId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(active ? null : p.id)}
              title={lang === "ru" ? p.detailRu : p.detailEn}
              className={`inline-flex items-center rounded-lg border font-semibold transition-all ${
                TONE_CLS[p.tone]
              } ${compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"} ${
                active ? "ring-2 ring-white/40" : ""
              }`}
            >
              {lang === "ru" ? p.labelRu : p.labelEn}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="rounded-xl bg-[#12100e] border border-[#322c23] p-3 text-xs space-y-1">
          <div className="font-bold text-stone-100">
            {lang === "ru" ? selected.labelRu : selected.labelEn}
          </div>
          <p className="text-stone-300">
            {lang === "ru" ? selected.detailRu : selected.detailEn}
          </p>
          {selected.fixRu && (
            <p className="text-amber-300 pt-1">
              <b>{t("Как исправить: ", "How to fix: ")}</b>
              {lang === "ru" ? selected.fixRu : selected.fixEn}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
