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

// Exact official Deadlock Midtown objective coordinates (from /v1/assets/map)
const OBJECTIVES = [
  // Team 0 (Amber Hand - bottom)
  { x: 50, y: 90, team: 0, kind: "core" },
  { x: 16, y: 67, team: 0, kind: "walker" },
  { x: 45, y: 61, team: 0, kind: "walker" },
  { x: 75, y: 68, team: 0, kind: "walker" },
  { x: 11, y: 54, team: 0, kind: "guardian" },
  { x: 48, y: 54, team: 0, kind: "guardian" },
  { x: 80, y: 54, team: 0, kind: "guardian" },
  // Team 1 (Sapphire Flame - top)
  { x: 50, y: 10, team: 1, kind: "core" },
  { x: 20, y: 22, team: 1, kind: "walker" },
  { x: 51, y: 29, team: 1, kind: "walker" },
  { x: 75, y: 23, team: 1, kind: "walker" },
  { x: 13, y: 36, team: 1, kind: "guardian" },
  { x: 49, y: 37, team: 1, kind: "guardian" },
  { x: 83, y: 36, team: 1, kind: "guardian" },
];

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
  className = "w-full max-w-[360px] mx-auto aspect-square",
  showHeroIcons = true,
}: {
  markers: MinimapMarker[];
  className?: string;
  showHeroIcons?: boolean;
}) {
  return (
    <div
      className={`relative rounded-xl bg-[#181512] border border-[#322c23] overflow-hidden select-none flex items-center justify-center ${className}`}
    >
      {/* Square 1:1 inner canvas so map texture & SVG coordinates align pixel-perfectly */}
      <div className="relative h-full aspect-square max-w-full max-h-full">
        {/* Official Deadlock Midtown Minimap (inverted + warm sepia so black geometry pops on dark UI) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={DEADLOCK_MINIMAP_URL}
          alt="Deadlock Midtown Minimap"
          className="absolute inset-0 h-full w-full object-contain pointer-events-none"
          style={{
            filter: "invert(0.88) sepia(0.28) hue-rotate(355deg) contrast(1.15) brightness(0.72)",
            opacity: 0.78,
          }}
        />

        {/* Lanes, Objectives, Vectors & Hero Markers Overlay */}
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
                    r={(m.size ?? 3.8) - 0.5}
                  />
                </clipPath>
              ))}
          </defs>

          {/* Subtle 3-Lane Zipline Guides (Yellow Left, Blue Mid, Green Right) */}
          <path
            d="M 46 89 Q 12 72 13 50 Q 14 28 46 11"
            fill="none"
            stroke="#eab308"
            strokeWidth="0.7"
            opacity="0.45"
          />
          <path
            d="M 50 90 Q 48 50 50 10"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="0.7"
            opacity="0.45"
          />
          <path
            d="M 54 89 Q 86 72 84 50 Q 84 28 54 11"
            fill="none"
            stroke="#22c55e"
            strokeWidth="0.7"
            opacity="0.45"
          />

          {/* Mid-Boss Arena Circle */}
          <circle
            cx="50"
            cy="50"
            r="4.5"
            fill="rgba(245,158,11,0.08)"
            stroke="rgba(245,158,11,0.35)"
            strokeWidth="0.5"
            strokeDasharray="1.2 1"
          />

          {/* Official Guardians, Walkers & Bases */}
          {OBJECTIVES.map((obj, idx) => (
            <circle
              key={`obj-${idx}`}
              cx={obj.x}
              cy={obj.y}
              r={obj.kind === "core" ? 2.1 : obj.kind === "walker" ? 1.2 : 0.9}
              fill={obj.team === 0 ? "#f59e0b" : "#38bdf8"}
              opacity={obj.kind === "core" ? 0.65 : 0.45}
            />
          ))}

          {/* Dynamic Kill / Death Markers */}
          {markers.map((m) => {
            const vx = toMapPct(m.x);
            const vy = 100 - toMapPct(m.y);
            const kx =
              m.kx !== undefined && m.kx !== null ? toMapPct(m.kx) : null;
            const ky =
              m.ky !== undefined && m.ky !== null ? 100 - toMapPct(m.ky) : null;
            const hero = m.heroId ? getHero(m.heroId) : null;
            const iconSrc = hero?.minimapImage || hero?.smallImage || "";
            const r = m.size ?? 3.8;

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
                      strokeWidth="0.95"
                      strokeDasharray="1.8 1.2"
                      opacity="0.9"
                    />
                    <circle cx={kx} cy={ky} r="1.5" fill="#34d399" />
                  </>
                )}

                <circle
                  cx={vx}
                  cy={vy}
                  r={r}
                  fill={m.color}
                  stroke="#12100e"
                  strokeWidth="0.85"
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
    </div>
  );
}
