import { NextResponse } from "next/server";
import { getServerSession, getSessionCookieName } from "@/lib/steam-auth";

export async function GET() {
  const session = await getServerSession();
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
