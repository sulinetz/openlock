import { NextRequest, NextResponse } from "next/server";
import {
  fetchSteamProfiles,
  normalizeSteamAccountId,
} from "@/lib/deadlock-api";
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

  // Keyless lookup via deadlock-api.com + Steam XML fallback
  const profiles = await fetchSteamProfiles([accountId]);
  const found = profiles[accountId];
  if (found) {
    personaName = found.personaname;
    avatar = found.avatarfull || found.avatarmedium || found.avatar;
  }

  const token = signSession({ steamId64, accountId, personaName, avatar });
  const res = NextResponse.redirect(new URL("/", req.nextUrl.origin));
  res.cookies.set(getSessionCookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
