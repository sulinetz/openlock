"use client";

import { useState } from "react";
import { getHero } from "@/lib/heroes";

export function HeroAvatar({
  heroId,
  size = "md",
}: {
  heroId: number;
  size?: "sm" | "md" | "lg";
}) {
  const hero = getHero(heroId);
  const [failed, setFailed] = useState(false);

  const initials = hero.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const dims =
    size === "sm"
      ? "h-8 w-8 text-xs"
      : size === "lg"
        ? "h-16 w-16 text-lg"
        : "h-11 w-11 text-sm";

  const src = size === "sm" ? hero.smallImage || hero.cardImage : hero.cardImage || hero.smallImage;

  if (src && !failed) {
    return (
      <div
        className={`${dims} shrink-0 rounded-lg overflow-hidden border border-white/15 bg-[#1a1612] shadow-md`}
        title={hero.name}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={hero.name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dims} shrink-0 rounded-lg font-bold tracking-tight text-white flex items-center justify-center shadow-inner border border-white/15`}
      style={{
        background: `linear-gradient(135deg, ${hero.color}, #181410 135%)`,
      }}
      title={hero.name}
    >
      {initials}
    </div>
  );
}
