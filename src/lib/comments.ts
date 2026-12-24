import crypto from "node:crypto";
import { dbAll, dbGet, dbRun } from "@/lib/db";
import type { CommentItem } from "@/lib/types";

interface RawCommentRow {
  id: string;
  post_id: string;
  author_id: string;
  parent_id: string | null;
  body: string;
  created_at: string;
  updated_at: string;
  author_name: string;
  author_username: string;
  author_avatar_color: string;
}

function mapComment(row: RawCommentRow): CommentItem {
  return {
    id: row.id,
    post_id: row.post_id,
    author_id: row.author_id,
    parent_id: row.parent_id,
    body: row.body,
    created_at: row.created_at,
    updated_at: row.updated_at,
    author: {
      id: row.author_id,
      name: row.author_name,
      username: row.author_username,
      avatar_color: row.author_avatar_color,
    },
    replies: [],
  };
}

export async function listCommentsForPost(postId: string): Promise<CommentItem[]> {
  const rows = await dbAll<RawCommentRow>(
    `SELECT
      c.id, c.post_id, c.author_id, c.parent_id, c.body, c.created_at, c.updated_at,
      u.name AS author_name, u.username AS author_username, u.avatar_color AS author_avatar_color
    FROM comments c
    JOIN users u ON u.id = c.author_id
    WHERE c.post_id = ?
    ORDER BY c.created_at ASC`,
    [postId]
  );

  const byId = new Map<string, CommentItem>();
  const roots: CommentItem[] = [];

  for (const row of rows) {
    byId.set(row.id, mapComment(row));
  }

  for (const row of rows) {
    const item = byId.get(row.id)!;
    if (row.parent_id && byId.has(row.parent_id)) {
      byId.get(row.parent_id)!.replies!.push(item);
    } else {
      roots.push(item);
    }
  }

  return roots;
}

export async function createComment(input: {
  postIdOrSlug: string;
  authorId: string;
  body: string;
  parentId?: string | null;
}): Promise<{ comment?: CommentItem; error?: "post_not_found" | "parent_not_found" }> {
  const post = await dbGet<{ id: string; published: number; author_id: string }>(
    "SELECT id, published, author_id FROM posts WHERE id = ? OR slug = ?",
    [input.postIdOrSlug, input.postIdOrSlug]
  );

  if (!post || (Number(post.published) !== 1 && post.author_id !== input.authorId)) {
    return { error: "post_not_found" };
  }

  let parentId: string | null = null;
  if (input.parentId) {
    const parent = await dbGet<{ id: string; post_id: string }>(
      "SELECT id, post_id FROM comments WHERE id = ?",
      [input.parentId]
    );
    if (!parent || parent.post_id !== post.id) {
      return { error: "parent_not_found" };
    }
    parentId = parent.id;
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await dbRun(
    `INSERT INTO comments (id, post_id, author_id, parent_id, body, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, post.id, input.authorId, parentId, input.body.trim(), now, now]
  );

  const created = await dbGet<RawCommentRow>(
    `SELECT
      c.id, c.post_id, c.author_id, c.parent_id, c.body, c.created_at, c.updated_at,
      u.name AS author_name, u.username AS author_username, u.avatar_color AS author_avatar_color
    FROM comments c
    JOIN users u ON u.id = c.author_id
    WHERE c.id = ?`,
    [id]
  );

  return { comment: created ? mapComment(created) : undefined };
}

export async function updateComment(
  commentId: string,
  userId: string,
  body: string
): Promise<{ comment?: CommentItem; error?: "not_found" | "forbidden" }> {
  const existing = await dbGet<{ id: string; author_id: string }>(
    "SELECT id, author_id FROM comments WHERE id = ?",
    [commentId]
  );
  if (!existing) return { error: "not_found" };
  if (existing.author_id !== userId) return { error: "forbidden" };

  const updatedAt = new Date().toISOString();
  await dbRun("UPDATE comments SET body = ?, updated_at = ? WHERE id = ?", [
    body.trim(),
    updatedAt,
    commentId,
  ]);

  const row = await dbGet<RawCommentRow>(
    `SELECT
      c.id, c.post_id, c.author_id, c.parent_id, c.body, c.created_at, c.updated_at,
      u.name AS author_name, u.username AS author_username, u.avatar_color AS author_avatar_color
    FROM comments c
    JOIN users u ON u.id = c.author_id
    WHERE c.id = ?`,
    [commentId]
  );

  return { comment: row ? mapComment(row) : undefined };
}

export async function deleteComment(
  commentId: string,
  userId: string
): Promise<{ ok: boolean; error?: "not_found" | "forbidden" }> {
  const existing = await dbGet<{
    id: string;
    author_id: string;
    post_author_id: string;
  }>(
    `SELECT c.id, c.author_id, p.author_id AS post_author_id
     FROM comments c
     JOIN posts p ON p.id = c.post_id
     WHERE c.id = ?`,
    [commentId]
  );

  if (!existing) return { ok: false, error: "not_found" };
  if (existing.author_id !== userId && existing.post_author_id !== userId) {
    return { ok: false, error: "forbidden" };
  }

  await dbRun("DELETE FROM comments WHERE id = ?", [commentId]);
  return { ok: true };
}
