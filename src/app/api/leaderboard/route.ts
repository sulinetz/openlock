import { NextRequest, NextResponse } from "next/server";

const ALLOWED_REGIONS = new Set([
  "Europe",
  "NAmerica",
  "Asia",
  "SAmerica",
  "Oceania",
]);

export async function GET(req: NextRequest) {
  const regionRaw = req.nextUrl.searchParams.get("region") || "Europe";
  const region = ALLOWED_REGIONS.has(regionRaw) ? regionRaw : "Europe";
  const heroParam = req.nextUrl.searchParams.get("hero") || "";
  const heroId = /^\d+$/.test(heroParam) ? Number(heroParam) : null;

  const url = heroId
    ? `https://api.deadlock-api.com/v1/leaderboard/${region}/${heroId}`
    : `https://api.deadlock-api.com/v1/leaderboard/${region}`;

  try {
    const res = await fetch(url, { next: { revalidate: 900 } });
    if (!res.ok) {
      return NextResponse.json({ entries: [] }, { status: 200 });
    }
    const data = await res.json();
    const entries = Array.isArray(data?.entries)
      ? data.entries.slice(0, 40)
      : [];
    return NextResponse.json({ region, heroId, entries });
  } catch {
    return NextResponse.json({ region, heroId, entries: [] });
  }
}
