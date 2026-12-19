import { NextResponse } from "next/server";
import { fetchSteamProfiles } from "@/lib/deadlock-api";
import {
  getServerSession,
  getSessionCookieName,
  signSession,
} from "@/lib/steam-auth";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ session: null });
  }

  // Auto-enrich existing sessions that signed in before avatar/nickname lookup was added
  if (!session.personaName || !session.avatar) {
    const profiles = await fetchSteamProfiles([session.accountId]);
    const p = profiles[session.accountId];
    if (p?.personaname) {
      const enriched = {
        ...session,
        personaName: p.personaname,
        avatar: p.avatarfull || p.avatarmedium || p.avatar,
      };
      const res = NextResponse.json({ session: enriched });
      res.cookies.set(getSessionCookieName(), signSession(enriched), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
      return res;
    }
  }

  return NextResponse.json({ session });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(getSessionCookieName(), "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return res;
}
