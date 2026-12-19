import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { analyzeMatch } from "@/lib/coach-engine";
import {
  fetchHeroStats,
  fetchItemStats,
  fetchMatchMetadata,
  fetchSteamProfiles,
  fetchUpgradeItems,
} from "@/lib/deadlock-api";
import { getHero } from "@/lib/heroes";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ matchId: string }> }
) {
  const { matchId: raw } = await context.params;
  const matchId = Number(raw);
  const accParam = Number(req.nextUrl.searchParams.get("account") || 0);

  let heroName = "Deadlock Match";
  let playerName = `Match #${matchId}`;
  let won = true;
  let score = 75;
  let kdaText = "—";
  let spmText = "—";
  let mistakeText = "Full Oracle+ Coach Breakdown & 2D Death Map";
  let durationMin = 30;

  if (Number.isSafeInteger(matchId) && matchId > 0) {
    try {
      const [meta, bench, items] = await Promise.all([
        fetchMatchMetadata(matchId),
        fetchHeroStats(80),
        fetchUpgradeItems(),
      ]);
      if (meta?.match_info?.players?.length) {
        const target =
          meta.match_info.players.find((p) => p.account_id === accParam) ??
          meta.match_info.players[0];
        const [itemStats, steamMap] = await Promise.all([
          fetchItemStats(target.hero_id, 80),
          fetchSteamProfiles([target.account_id]),
        ]);
        const res = analyzeMatch(
          meta,
          target.account_id,
          bench,
          itemStats,
          items
        );
        heroName = getHero(target.hero_id).name;
        playerName =
          steamMap[target.account_id]?.personaname ||
          `Player #${target.account_id}`;
        durationMin = Math.round(meta.match_info.duration_s / 60);
        kdaText = `${target.kills} / ${target.deaths} / ${target.assists}`;
        if (res) {
          won = res.won;
          score = res.overallScore;
          spmText = `${res.metrics.soulsPerMin} souls/min`;
          mistakeText = res.mainMistake
            ? res.mainMistake.titleEn
            : "Clean Oracle+ execution — zero major mistakes";
        }
      }
    } catch {
      // Render clean fallback card
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #12100e 0%, #1f1a14 60%, #2a1f12 100%)",
          color: "#f5efe6",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                background: "#f59e0b",
                color: "#12100e",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "26px",
                fontWeight: 900,
              }}
            >
              OL
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 800 }}>
                OpenLock
              </span>
              <span style={{ fontSize: "15px", color: "#f59e0b" }}>
                100% FREE DEADLOCK AI COACH
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              background: won ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)",
              color: won ? "#34d399" : "#f87171",
              fontSize: "22px",
              fontWeight: 800,
            }}
          >
            {`${won ? "VICTORY" : "DEFEAT"} · ${durationMin}m · #${matchId}`}
          </div>
        </div>

        {/* Center Hero & Score */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <span style={{ fontSize: "24px", color: "#a69c8e" }}>
              {playerName}
            </span>
            <span style={{ fontSize: "72px", fontWeight: 900 }}>
              {heroName}
            </span>
            <div style={{ display: "flex", gap: "28px", fontSize: "26px", color: "#fbbf24" }}>
              <span>{`KDA: ${kdaText}`}</span>
              <span>·</span>
              <span>{spmText}</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "28px 40px",
              borderRadius: "28px",
              background: "#161310",
              border: "2px solid #3d3428",
            }}
          >
            <span style={{ fontSize: "18px", color: "#a69c8e" }}>
              COACH SCORE
            </span>
            <span style={{ fontSize: "76px", fontWeight: 900, color: "#f59e0b" }}>
              {score}
            </span>
          </div>
        </div>

        {/* Main Mistake Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "22px 30px",
            borderRadius: "20px",
            background: "rgba(245, 158, 11, 0.12)",
            border: "1px solid rgba(245, 158, 11, 0.35)",
          }}
        >
          <span style={{ fontSize: "22px", fontWeight: 700, color: "#fde68a" }}>
            {`Key Finding: ${mistakeText}`}
          </span>
          <span style={{ fontSize: "18px", color: "#a69c8e" }}>
            openlock-five.vercel.app
          </span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
