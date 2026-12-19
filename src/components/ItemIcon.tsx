"use client";

import { useState } from "react";

const SLOT_BG: Record<string, string> = {
  weapon: "border-orange-500/50 bg-orange-950/60",
  vitality: "border-emerald-500/50 bg-emerald-950/60",
  spirit: "border-purple-500/50 bg-purple-950/60",
};

export function ItemIcon({
  name,
  image,
  slot,
  size = "md",
}: {
  name: string;
  image?: string;
  slot?: string;
  size?: "sm" | "md" | "lg";
}) {
  const [failed, setFailed] = useState(false);
  const slotKey = (slot || "").toLowerCase();
  const slotCls = SLOT_BG[slotKey] || "border-stone-600/50 bg-stone-900";
  const dims =
    size === "sm"
      ? "h-7 w-7"
      : size === "lg"
        ? "h-12 w-12"
        : "h-9 w-9";

  return (
    <div
      className={`${dims} shrink-0 rounded-lg overflow-hidden border ${slotCls} flex items-center justify-center shadow-sm`}
      title={name}
    >
      {image && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain p-0.5"
        />
      ) : (
        <span className="text-[10px] font-bold text-stone-300 uppercase">
          {name.slice(0, 2)}
        </span>
      )}
    </div>
  );
}
