import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { buildSessionCookieOptions, signSessionToken } from "@/lib/auth";
import { dbGet, dbRun, hashPassword } from "@/lib/db";
import type { UserPublic } from "@/lib/types";
import { AVATAR_COLORS, isValidEmail, isValidUsername } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const username =
      typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const bio = typeof body.bio === "string" ? body.bio.trim().slice(0, 280) : "";

    if (name.length < 2 || name.length > 60) {
      return NextResponse.json(
        { error: "Name must be between 2 and 60 characters." },
        { status: 400 }
      );
    }
    if (!isValidUsername(username)) {
      return NextResponse.json(
        {
          error:
            "Username must be 3-24 characters using lowercase letters, numbers, or underscores.",
        },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 6 || password.length > 128) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const existingEmail = await dbGet<{ id: string }>(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );
    if (existingEmail) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const existingUsername = await dbGet<{ id: string }>(
      "SELECT id FROM users WHERE username = ?",
      [username]
    );
    if (existingUsername) {
      return NextResponse.json(
        { error: "This username is already taken." },
        { status: 409 }
      );
    }

    const id = crypto.randomUUID();
    const passwordHash = hashPassword(password);
    const avatarColor =
      AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const createdAt = new Date().toISOString();

    await dbRun(
      `INSERT INTO users (id, name, username, email, password_hash, bio, avatar_color, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, username, email, passwordHash, bio, avatarColor, createdAt]
    );

    const user: UserPublic = {
      id,
      name,
      username,
      email,
      bio,
      avatar_color: avatarColor,
      created_at: createdAt,
    };

    const token = signSessionToken({ id, username });
    const res = NextResponse.json({ user, token }, { status: 201 });
    res.cookies.set({ ...buildSessionCookieOptions(req), value: token });
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Unable to complete registration." },
      { status: 500 }
    );
  }
}
