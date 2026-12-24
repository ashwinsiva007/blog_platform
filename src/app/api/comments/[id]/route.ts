import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { deleteComment, updateComment } from "@/lib/comments";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const text = typeof body.body === "string" ? body.body.trim() : "";

    if (text.length < 1 || text.length > 2000) {
      return NextResponse.json(
        { error: "Comment must be between 1 and 2000 characters." },
        { status: 400 }
      );
    }

    const result = await updateComment(id, user.id, text);
    if (result.error === "not_found") {
      return NextResponse.json({ error: "Comment not found." }, { status: 404 });
    }
    if (result.error === "forbidden") {
      return NextResponse.json(
        { error: "You can only edit your own comments." },
        { status: 403 }
      );
    }

    return NextResponse.json({ comment: result.comment });
  } catch (err) {
    console.error("Update comment error:", err);
    return NextResponse.json({ error: "Failed to update comment." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const result = await deleteComment(id, user.id);

    if (result.error === "not_found") {
      return NextResponse.json({ error: "Comment not found." }, { status: 404 });
    }
    if (result.error === "forbidden") {
      return NextResponse.json(
        { error: "You can only delete your own comments." },
        { status: 403 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete comment error:", err);
    return NextResponse.json({ error: "Failed to delete comment." }, { status: 500 });
  }
}
