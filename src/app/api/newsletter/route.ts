import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";
import { isValidEmail } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const existing = await dbGet<{ id: string }>(
      "SELECT id FROM subscribers WHERE email = ?",
      [email]
    );
    if (existing) {
      return NextResponse.json({
        ok: true,
        message: "You are already subscribed to the Sunday digest.",
      });
    }

    await dbRun(
      "INSERT INTO subscribers (id, email, created_at) VALUES (?, ?, ?)",
      [crypto.randomUUID(), email, new Date().toISOString()]
    );

    return NextResponse.json(
      { ok: true, message: "Subscribed! Look out for Sunday's editorial digest." },
      { status: 201 }
    );
  } catch (err) {
    console.error("Newsletter error:", err);
    return NextResponse.json(
      { error: "Unable to save subscription." },
      { status: 500 }
    );
  }
}
