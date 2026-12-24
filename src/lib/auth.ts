import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { dbGet } from "@/lib/db";
import type { UserPublic } from "@/lib/types";

export const SESSION_COOKIE_NAME = "inkwell_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface SessionPayload {
  sub: string;
  username: string;
  iat: number;
  exp: number;
}

function getJwtSecret(): string {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) {
    return process.env.JWT_SECRET;
  }
  return "inkwell-dev-fallback-secret-change-in-production";
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

export function signSessionToken(user: { id: string; username: string }): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: user.id,
      username: user.username,
      iat: now,
      exp: now + SESSION_TTL_SECONDS,
    } satisfies SessionPayload)
  );
  const data = `${header}.${payload}`;
  const signature = base64UrlEncode(
    crypto.createHmac("sha256", getJwtSecret()).update(data).digest()
  );
  return `${data}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    const data = `${header}.${payload}`;
    const expectedSig = base64UrlEncode(
      crypto.createHmac("sha256", getJwtSecret()).update(data).digest()
    );
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const parsed = JSON.parse(base64UrlDecode(payload).toString("utf8")) as SessionPayload;
    if (!parsed.sub || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getCurrentUserFromRequest(
  req?: NextRequest
): Promise<UserPublic | null> {
  let token: string | undefined;

  if (req) {
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    }
    if (!token) {
      token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    }
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  }

  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const user = await dbGet<UserPublic>(
    "SELECT id, name, username, email, bio, avatar_color, created_at FROM users WHERE id = ?",
    [payload.sub]
  );
  return user;
}

export function buildSessionCookieOptions(req?: NextRequest) {
  const isHttps =
    req?.headers.get("x-forwarded-proto") === "https" ||
    req?.nextUrl?.protocol === "https:";
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: Boolean(isHttps),
  };
}

export function isJwtSecretConfigured(): boolean {
  return Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16);
}
