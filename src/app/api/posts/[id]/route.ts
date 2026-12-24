import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { listCommentsForPost } from "@/lib/comments";
import { deletePost, getPostByIdOrSlug, updatePost } from "@/lib/posts";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const viewer = await getCurrentUserFromRequest(req);
    const post = await getPostByIdOrSlug(id, viewer?.id);
    if (!post) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }
    const comments = await listCommentsForPost(post.id);
    return NextResponse.json({ post, comments });
  } catch (err) {
    console.error("Get post error:", err);
    return NextResponse.json({ error: "Failed to load post." }, { status: 500 });
  }
}

async function handleUpdate(req: NextRequest, context: RouteContext) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();

    if (body.title !== undefined) {
      const t = String(body.title).trim();
      if (t.length < 3 || t.length > 140) {
        return NextResponse.json(
          { error: "Title must be between 3 and 140 characters." },
          { status: 400 }
        );
      }
    }

    if (body.content !== undefined) {
      const c = String(body.content).trim();
      if (c.length < 10) {
        return NextResponse.json(
          { error: "Content must be at least 10 characters." },
          { status: 400 }
        );
      }
    }

    const result = await updatePost(id, user.id, {
      title: typeof body.title === "string" ? body.title : undefined,
      content: typeof body.content === "string" ? body.content : undefined,
      excerpt: typeof body.excerpt === "string" ? body.excerpt : undefined,
      category: typeof body.category === "string" ? body.category : undefined,
      tags: body.tags,
      coverTheme:
        typeof body.cover_theme === "string" ? body.cover_theme : undefined,
      published:
        typeof body.published === "boolean" ? body.published : undefined,
    });

    if (result.error === "not_found") {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }
    if (result.error === "forbidden") {
      return NextResponse.json(
        { error: "You can only edit your own posts." },
        { status: 403 }
      );
    }

    return NextResponse.json({ post: result.post });
  } catch (err) {
    console.error("Update post error:", err);
    return NextResponse.json({ error: "Failed to update post." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return handleUpdate(req, context);
}

export async function PUT(req: NextRequest, context: RouteContext) {
  return handleUpdate(req, context);
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const result = await deletePost(id, user.id);

    if (result.error === "not_found") {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }
    if (result.error === "forbidden") {
      return NextResponse.json(
        { error: "You can only delete your own posts." },
        { status: 403 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete post error:", err);
    return NextResponse.json({ error: "Failed to delete post." }, { status: 500 });
  }
}
