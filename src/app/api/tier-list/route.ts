import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const min = req.nextUrl.searchParams.get("min");
  const max = req.nextUrl.searchParams.get("max");

  const params = new URLSearchParams();
  if (min && /^\d+$/.test(min)) params.set("min_average_badge", min);
  if (max && /^\d+$/.test(max)) params.set("max_average_badge", max);

  const qs = params.toString() ? `?${params.toString()}` : "";
  try {
    const res = await fetch(
      `https://api.deadlock-api.com/v1/analytics/hero-stats${qs}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) {
      return NextResponse.json({ rows: [] }, { status: 200 });
    }
    const rows = await res.json();
    return NextResponse.json({ rows: Array.isArray(rows) ? rows : [] });
  } catch {
    return NextResponse.json({ rows: [] }, { status: 200 });
  }
}
