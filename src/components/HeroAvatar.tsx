"use client";

import { getHero } from "@/lib/heroes";

export function HeroAvatar({
  heroId,
  size = "md",
}: {
  heroId: number;
  size?: "sm" | "md" | "lg";
}) {
  const hero = getHero(heroId);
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
        ? "h-14 w-14 text-lg"
        : "h-10 w-10 text-sm";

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
