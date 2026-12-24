import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { createComment, listCommentsForPost } from "@/lib/comments";
import { getPostByIdOrSlug } from "@/lib/posts";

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
    return NextResponse.json({ comments });
  } catch (err) {
    console.error("List comments error:", err);
    return NextResponse.json({ error: "Failed to load comments." }, { status: 500 });
  }
}

export async function POST(req: NextRequest, context: RouteContext) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to join the discussion." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const text = typeof body.body === "string" ? body.body.trim() : "";
    const parentId =
      typeof body.parent_id === "string" && body.parent_id.trim()
        ? body.parent_id.trim()
        : null;

    if (text.length < 1 || text.length > 2000) {
      return NextResponse.json(
        { error: "Comment must be between 1 and 2000 characters." },
        { status: 400 }
      );
    }

    const result = await createComment({
      postIdOrSlug: id,
      authorId: user.id,
      body: text,
      parentId,
    });

    if (result.error === "post_not_found") {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }
    if (result.error === "parent_not_found") {
      return NextResponse.json(
        { error: "Parent comment not found." },
        { status: 400 }
      );
    }

    return NextResponse.json({ comment: result.comment }, { status: 201 });
  } catch (err) {
    console.error("Create comment error:", err);
    return NextResponse.json({ error: "Failed to post comment." }, { status: 500 });
  }
}
