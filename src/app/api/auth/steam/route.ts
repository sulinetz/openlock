import { NextRequest, NextResponse } from "next/server";
import { buildSteamOpenIdUrl } from "@/lib/steam-auth";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const returnTo = `${origin}/api/auth/steam/callback`;
  const url = buildSteamOpenIdUrl(returnTo, origin);
  return NextResponse.redirect(url);
}
