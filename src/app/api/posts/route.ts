import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { createPost, listPosts } from "@/lib/posts";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const query = searchParams.get("q") ?? undefined;
    const tag = searchParams.get("tag") ?? undefined;
    const category = searchParams.get("category") ?? undefined;
    const authorUsername = searchParams.get("author") ?? undefined;
    const authorId = searchParams.get("authorId") ?? undefined;
    const sort = searchParams.get("sort") === "popular" ? "popular" : "latest";
    const mine = searchParams.get("mine") === "1";
    const page = Number(searchParams.get("page") ?? "1") || 1;
    const limit = Number(searchParams.get("limit") ?? "12") || 12;

    let mineOnlyUserId: string | undefined;
    if (mine) {
      const user = await getCurrentUserFromRequest(req);
      if (!user) {
        return NextResponse.json(
          { error: "Authentication required to list your drafts." },
          { status: 401 }
        );
      }
      mineOnlyUserId = user.id;
    }

    const result = await listPosts({
      query,
      tag,
      category,
      authorUsername,
      authorId,
      mineOnlyUserId,
      sort,
      page,
      limit,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("List posts error:", err);
    return NextResponse.json({ error: "Failed to load posts." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to publish a post." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const excerpt = typeof body.excerpt === "string" ? body.excerpt : undefined;
    const category = typeof body.category === "string" ? body.category : "Engineering";
    const tags = body.tags;
    const coverTheme =
      typeof body.cover_theme === "string" ? body.cover_theme : "emerald";
    const published = body.published !== false;

    if (title.length < 3 || title.length > 140) {
      return NextResponse.json(
        { error: "Title must be between 3 and 140 characters." },
        { status: 400 }
      );
    }
    if (content.length < 10) {
      return NextResponse.json(
        { error: "Post content must be at least 10 characters." },
        { status: 400 }
      );
    }

    const post = await createPost({
      authorId: user.id,
      title,
      content,
      excerpt,
      category,
      tags,
      coverTheme,
      published,
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    console.error("Create post error:", err);
    return NextResponse.json({ error: "Failed to create post." }, { status: 500 });
  }
}
