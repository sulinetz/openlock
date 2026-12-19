"use client";

import { useState } from "react";
import { parseRankBadge, RANK_TIERS } from "@/lib/ranks";

export function RankBadge({
  badge,
  size = "md",
}: {
  badge?: number | null;
  size?: "sm" | "md" | "lg";
}) {
  const parsed = parseRankBadge(badge);
  const [fallback, setFallback] = useState(false);

  if (!parsed) return null;

  const fallbackImg = RANK_TIERS[parsed.tier]?.image || parsed.image;
  const imgDims =
    size === "sm" ? "h-5 w-5" : size === "lg" ? "h-10 w-10" : "h-7 w-7";
  const textCls =
    size === "sm" ? "text-[11px]" : size === "lg" ? "text-sm" : "text-xs";

  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-lg bg-[#12100e] border border-white/10 px-2.5 py-1 shrink-0"
      title={`Rank: ${parsed.label}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={fallback ? fallbackImg : parsed.image}
        alt={parsed.label}
        onError={() => setFallback(true)}
        className={`${imgDims} object-contain shrink-0`}
      />
      <span
        className={`${textCls} font-bold tracking-tight`}
        style={{ color: parsed.color }}
      >
        {parsed.label}
      </span>
    </div>
  );
}
