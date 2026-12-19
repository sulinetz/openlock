import { NextRequest, NextResponse } from "next/server";
import { normalizeSteamAccountId } from "@/lib/deadlock-api";
import {
  getSessionCookieName,
  signSession,
  verifySteamOpenIdCallback,
} from "@/lib/steam-auth";

export async function GET(req: NextRequest) {
  const steamId64 = await verifySteamOpenIdCallback(req.nextUrl.searchParams);
  if (!steamId64) {
    return NextResponse.redirect(new URL("/?auth=failed", req.nextUrl.origin));
  }

  const accountId = normalizeSteamAccountId(steamId64);
  if (!accountId) {
    return NextResponse.redirect(new URL("/?auth=invalid", req.nextUrl.origin));
  }

  let personaName: string | undefined;
  let avatar: string | undefined;

  // Optional Steam Web API enrichment if STEAM_API_KEY is configured
  const apiKey = process.env.STEAM_API_KEY;
  if (apiKey) {
    try {
      const r = await fetch(
        `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${apiKey}&steamids=${steamId64}`
      );
      if (r.ok) {
        const data = await r.json();
        const player = data?.response?.players?.[0];
        personaName = player?.personaname;
        avatar = player?.avatarmedium;
      }
    } catch {
      // Non-fatal: OpenID login works even without Steam Web API
    }
  }

  const token = signSession({ steamId64, accountId, personaName, avatar });
  const res = NextResponse.redirect(
    new URL(`/profile?account=${accountId}`, req.nextUrl.origin)
  );
  res.cookies.set(getSessionCookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
