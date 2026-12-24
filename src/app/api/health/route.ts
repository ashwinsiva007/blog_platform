import { NextResponse } from "next/server";
import { isJwtSecretConfigured } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";

export async function GET() {
  try {
    const storageMode = await ensureDbReady();
    return NextResponse.json({
      status: "ok",
      storageMode,
      jwtConfigured: isJwtSecretConfigured(),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Health check error:", err);
    return NextResponse.json(
      { status: "error", error: "Database initialization failed" },
      { status: 500 }
    );
  }
}
