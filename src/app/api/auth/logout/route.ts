import { NextRequest, NextResponse } from "next/server";
import { buildSessionCookieOptions } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set({
    ...buildSessionCookieOptions(req),
    value: "",
    maxAge: 0,
  });
  return res;
}
