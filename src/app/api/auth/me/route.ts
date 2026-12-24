import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import type { UserPublic } from "@/lib/types";
import { AVATAR_COLORS } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name =
      typeof body.name === "string" ? body.name.trim() : user.name;
    const bio =
      typeof body.bio === "string" ? body.bio.trim().slice(0, 280) : user.bio;
    const avatarColor =
      typeof body.avatar_color === "string" &&
      (AVATAR_COLORS as readonly string[]).includes(body.avatar_color)
        ? body.avatar_color
        : user.avatar_color;

    if (name.length < 2 || name.length > 60) {
      return NextResponse.json(
        { error: "Name must be between 2 and 60 characters." },
        { status: 400 }
      );
    }

    await dbRun(
      "UPDATE users SET name = ?, bio = ?, avatar_color = ? WHERE id = ?",
      [name, bio, avatarColor, user.id]
    );

    const updated = await dbGet<UserPublic>(
      "SELECT id, name, username, email, bio, avatar_color, created_at FROM users WHERE id = ?",
      [user.id]
    );

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Update profile error:", err);
    return NextResponse.json({ error: "Unable to update profile." }, { status: 500 });
  }
}
