"use client";

import { getHero } from "@/lib/heroes";

export const DEADLOCK_MINIMAP_URL =
  "https://assets-bucket.deadlock-api.com/assets-api-res/images/maps/minimap_midtown_mid.png";
export const DEADLOCK_MAP_RADIUS = 10752;

export function toMapPct(coord: number): number {
  const pct =
    ((coord + DEADLOCK_MAP_RADIUS) / (DEADLOCK_MAP_RADIUS * 2)) * 100;
  return Math.min(96, Math.max(4, pct));
}

export interface MinimapMarker {
  id: string;
  x: number;
  y: number;
  kx?: number | null;
  ky?: number | null;
  heroId?: number;
  color: string;
  opacity?: number;
  title?: string;
  size?: number;
}

export function DeadlockMinimap({
  markers,
  className = "w-full aspect-square",
  showHeroIcons = true,
}: {
  markers: MinimapMarker[];
  className?: string;
  showHeroIcons?: boolean;
}) {
  return (
    <div
      className={`relative rounded-xl bg-[#0e0c0a] border border-[#2c261f] overflow-hidden select-none ${className}`}
    >
      {/* Official Deadlock Midtown Minimap Texture */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={DEADLOCK_MINIMAP_URL}
        alt="Deadlock Minimap"
        className="absolute inset-0 h-full w-full object-contain opacity-80 pointer-events-none"
      />

      {/* Vectors & Markers Overlay */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
        className="relative z-10 h-full w-full"
      >
        <defs>
          {showHeroIcons &&
            markers.map((m) => (
              <clipPath key={`clip-${m.id}`} id={`clip-${m.id}`}>
                <circle
                  cx={toMapPct(m.x)}
                  cy={100 - toMapPct(m.y)}
                  r={(m.size ?? 3.6) - 0.5}
                />
              </clipPath>
            ))}
        </defs>

        {markers.map((m) => {
          const vx = toMapPct(m.x);
          const vy = 100 - toMapPct(m.y);
          const kx =
            m.kx !== undefined && m.kx !== null ? toMapPct(m.kx) : null;
          const ky =
            m.ky !== undefined && m.ky !== null ? 100 - toMapPct(m.ky) : null;
          const hero = m.heroId ? getHero(m.heroId) : null;
          const iconSrc = hero?.minimapImage || hero?.smallImage || "";
          const r = m.size ?? 3.6;

          return (
            <g key={m.id} opacity={m.opacity ?? 1}>
              {kx !== null && ky !== null && (
                <>
                  <line
                    x1={kx}
                    y1={ky}
                    x2={vx}
                    y2={vy}
                    stroke={m.color}
                    strokeWidth="0.9"
                    strokeDasharray="1.8 1.2"
                    opacity="0.85"
                  />
                  <circle cx={kx} cy={ky} r="1.4" fill="#34d399" />
                </>
              )}

              <circle
                cx={vx}
                cy={vy}
                r={r}
                fill={m.color}
                stroke="#12100e"
                strokeWidth="0.8"
              >
                {m.title && <title>{m.title}</title>}
              </circle>

              {showHeroIcons && iconSrc && (
                <image
                  href={iconSrc}
                  x={vx - (r - 0.4)}
                  y={vy - (r - 0.4)}
                  width={(r - 0.4) * 2}
                  height={(r - 0.4) * 2}
                  clipPath={`url(#clip-${m.id})`}
                  preserveAspectRatio="xMidYMid slice"
                >
                  {m.title && <title>{m.title}</title>}
                </image>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
