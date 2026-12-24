import { NextRequest, NextResponse } from "next/server";
import { buildSessionCookieOptions, signSessionToken } from "@/lib/auth";
import { dbGet, verifyPassword } from "@/lib/db";
import type { UserPublic } from "@/lib/types";

interface UserWithPassword extends UserPublic {
  password_hash: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier =
      typeof body.identifier === "string"
        ? body.identifier.trim().toLowerCase()
        : typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Email/username and password are required." },
        { status: 400 }
      );
    }

    const row = await dbGet<UserWithPassword>(
      `SELECT id, name, username, email, bio, avatar_color, created_at, password_hash
       FROM users
       WHERE LOWER(email) = ? OR LOWER(username) = ?`,
      [identifier, identifier]
    );

    if (!row || !verifyPassword(password, row.password_hash)) {
      return NextResponse.json(
        { error: "Invalid credentials. Please check your email and password." },
        { status: 401 }
      );
    }

    const user: UserPublic = {
      id: row.id,
      name: row.name,
      username: row.username,
      email: row.email,
      bio: row.bio,
      avatar_color: row.avatar_color,
      created_at: row.created_at,
    };

    const token = signSessionToken({ id: user.id, username: user.username });
    const res = NextResponse.json({ user, token }, { status: 200 });
    res.cookies.set({ ...buildSessionCookieOptions(req), value: token });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Unable to sign in." }, { status: 500 });
  }
}
