import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "openlock_session";

function getSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "openlock-local-dev-secret-change-in-production"
  );
}

export interface SteamSession {
  steamId64: string;
  accountId: number;
  personaName?: string;
  avatar?: string;
}

export function signSession(session: SteamSession): string {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySession(token: string): SteamSession | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  if (sig !== expected) return null;
  try {
    return JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as SteamSession;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SteamSession | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

export function getSessionCookieName(): string {
  return COOKIE_NAME;
}

export function buildSteamOpenIdUrl(returnTo: string, realm: string): string {
  const params = new URLSearchParams({
    "openid.ns": "http://specs.openid.net/auth/2.0",
    "openid.mode": "checkid_setup",
    "openid.return_to": returnTo,
    "openid.realm": realm,
    "openid.identity": "http://specs.openid.net/auth/2.0/identifier_select",
    "openid.claimed_id": "http://specs.openid.net/auth/2.0/identifier_select",
  });
  return `https://steamcommunity.com/openid/login?${params.toString()}`;
}

export async function verifySteamOpenIdCallback(
  searchParams: URLSearchParams
): Promise<string | null> {
  const verifyParams = new URLSearchParams();
  for (const [k, v] of searchParams.entries()) {
    verifyParams.set(k, v);
  }
  verifyParams.set("openid.mode", "check_authentication");

  const res = await fetch("https://steamcommunity.com/openid/login", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: verifyParams.toString(),
  });
  if (!res.ok) return null;
  const text = await res.text();
  if (!text.includes("is_valid:true")) return null;

  const claimedId = searchParams.get("openid.claimed_id") || "";
  const match = claimedId.match(/\/id\/(\d+)$/);
  return match ? match[1] : null;
}
