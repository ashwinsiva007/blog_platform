"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CornerDownRight, Edit3, MessageSquare, Send, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AuthorAvatar, formatDisplayDate } from "@/components/CoverBanner";
import type { CommentItem } from "@/lib/types";

function countAllComments(items: CommentItem[]): number {
  return items.reduce(
    (acc, item) => acc + 1 + (item.replies ? countAllComments(item.replies) : 0),
    0
  );
}

function insertReply(
  items: CommentItem[],
  parentId: string,
  newComment: CommentItem
): CommentItem[] {
  return items.map((item) => {
    if (item.id === parentId) {
      return {
        ...item,
        replies: [...(item.replies ?? []), newComment],
      };
    }
    if (item.replies && item.replies.length > 0) {
      return {
        ...item,
        replies: insertReply(item.replies, parentId, newComment),
      };
    }
    return item;
  });
}

function updateCommentInTree(
  items: CommentItem[],
  updated: CommentItem
): CommentItem[] {
  return items.map((item) => {
    if (item.id === updated.id) {
      return { ...updated, replies: item.replies };
    }
    if (item.replies && item.replies.length > 0) {
      return { ...item, replies: updateCommentInTree(item.replies, updated) };
    }
    return item;
  });
}

function removeCommentFromTree(items: CommentItem[], id: string): CommentItem[] {
  return items
    .filter((item) => item.id !== id)
    .map((item) => ({
      ...item,
      replies: item.replies ? removeCommentFromTree(item.replies, id) : [],
    }));
}

function CommentNode({
  comment,
  postId,
  postAuthorId,
  depth = 0,
  onReplyAdded,
  onEdited,
  onDeleted,
}: {
  comment: CommentItem;
  postId: string;
  postAuthorId: string;
  depth?: number;
  onReplyAdded: (parentId: string, newComment: CommentItem) => void;
  onEdited: (updated: CommentItem) => void;
  onDeleted: (commentId: string) => void;
}) {
  const { user } = useAuth();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.body);
  const [editBusy, setEditBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCommentAuthor = user?.id === comment.author_id;
  const isPostAuthor = user?.id === postAuthorId;
  const canDelete = isCommentAuthor || isPostAuthor;
  const wasEdited = comment.updated_at !== comment.created_at;

  const submitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setReplyBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: replyText.trim(), parent_id: comment.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to post reply.");
      } else {
        onReplyAdded(comment.id, data.comment);
        setReplyText("");
        setReplyOpen(false);
      }
    } catch {
      setError("Network error while posting reply.");
    } finally {
      setReplyBusy(false);
    }
  };

  const submitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editText.trim()) return;
    setEditBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/comments/${comment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: editText.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update comment.");
      } else {
        onEdited(data.comment);
        setEditing(false);
      }
    } catch {
      setError("Network error while updating comment.");
    } finally {
      setEditBusy(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/comments/${comment.id}`, { method: "DELETE" });
      if (res.ok) {
        onDeleted(comment.id);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to delete comment.");
      }
    } catch {
      setError("Network error while deleting comment.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={depth > 0 ? "mt-4 border-l-2 border-[#dce8e0] pl-4 sm:pl-5" : ""}>
      <div className="rounded-xl border border-[#dce8e0] bg-white p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AuthorAvatar
              name={comment.author.name}
              color={comment.author.avatar_color}
              size="sm"
            />
            <div>
              <div className="flex flex-wrap items-center gap-1.5 text-sm">
                <span className="font-semibold text-stone-900">
                  {comment.author.name}
                </span>
                <span className="text-stone-400">@{comment.author.username}</span>
                {comment.author_id === postAuthorId && (
                  <span className="rounded-full bg-[#ecfdf5] px-2 py-0.5 text-[11px] font-semibold text-[#047857]">
                    Author
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500">
                {formatDisplayDate(comment.created_at)}
                {wasEdited ? " · edited" : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {user && depth < 3 && (
              <button
                type="button"
                onClick={() => {
                  setReplyOpen((v) => !v);
                  setError(null);
                }}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-stone-600 hover:bg-[#f2eee6] hover:text-stone-900"
              >
                <CornerDownRight className="h-3.5 w-3.5" />
                Reply
              </button>
            )}
            {isCommentAuthor && !editing && (
              <button
                type="button"
                onClick={() => {
                  setEditText(comment.body);
                  setEditing(true);
                  setError(null);
                }}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-stone-600 hover:bg-[#f2eee6] hover:text-stone-900"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? "..." : "Delete"}
              </button>
            )}
          </div>
        </div>

        {error && (
          <p className="mt-2 rounded-lg bg-red-50 px-3 py-1.5 text-xs text-red-700">
            {error}
          </p>
        )}

        {editing ? (
          <form onSubmit={submitEdit} className="mt-3 space-y-2">
            <textarea
              rows={3}
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-[#faf8f4] p-3 text-sm text-stone-900 focus:border-[#1a4d2e] focus:outline-none"
              required
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border border-[#e5dfd3] px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-[#f2eee6]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={editBusy}
                className="rounded-lg bg-[#059669] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#047857] disabled:opacity-50"
              >
                {editBusy ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-3 whitespace-pre-wrap text-[0.95rem] leading-relaxed text-stone-700">
            {comment.body}
          </p>
        )}

        {replyOpen && (
          <form onSubmit={submitReply} className="mt-4 space-y-2 border-t border-[#f2eee6] pt-3">
            <textarea
              rows={2}
              placeholder={`Reply to ${comment.author.name}...`}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="w-full rounded-lg border border-[#e5dfd3] bg-[#faf8f4] p-3 text-sm text-stone-900 focus:border-[#1a4d2e] focus:outline-none"
              required
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReplyOpen(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-[#f2eee6]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={replyBusy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#047857] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {replyBusy ? "Posting..." : "Post reply"}
              </button>
            </div>
          </form>
        )}
      </div>

      {comment.replies && comment.replies.length > 0 && (
        <div className="space-y-3">
          {comment.replies.map((reply) => (
            <CommentNode
              key={reply.id}
              comment={reply}
              postId={postId}
              postAuthorId={postAuthorId}
              depth={depth + 1}
              onReplyAdded={onReplyAdded}
              onEdited={onEdited}
              onDeleted={onDeleted}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function CommentSection({
  postId,
  postSlug,
  postAuthorId,
  initialComments,
}: {
  postId: string;
  postSlug: string;
  postAuthorId: string;
  initialComments: CommentItem[];
}) {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentItem[]>(initialComments);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalCount = countAllComments(comments);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: body.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit comment.");
      } else {
        setComments((prev) => [...prev, data.comment]);
        setBody("");
      }
    } catch {
      setError("Network error while submitting comment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="comments" className="mt-14 border-t border-[#dce8e0] pt-10">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-5 w-5 text-[#059669]" />
          <h2 className="font-editorial text-2xl font-semibold text-stone-900">
            Discussion ({totalCount})
          </h2>
        </div>
      </div>

      {user ? (
        <form
          onSubmit={handleCreate}
          className="mb-8 rounded-2xl border border-[#e5dfd3] bg-white p-5 shadow-xs"
        >
          <div className="mb-3 flex items-center gap-2.5">
            <AuthorAvatar name={user.name} color={user.avatar_color} size="sm" />
            <span className="text-sm font-medium text-stone-800">
              Commenting as {user.name}
            </span>
          </div>
          <textarea
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share a thoughtful perspective, question, or feedback..."
            className="w-full rounded-xl border border-[#e5dfd3] bg-[#faf8f4] p-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1a4d2e] focus:bg-white focus:outline-none"
            required
          />
          {error && (
            <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-stone-400">
              {body.length}/2000 characters
            </span>
            <button
              type="submit"
              disabled={submitting || !body.trim()}
              className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#047857] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Posting..." : "Post comment"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#dce8e0] bg-[#ecfdf5]/60 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-editorial text-lg font-semibold text-[#0f1f17]">
              Join the conversation
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Sign in or create an account to post comments and reply to authors.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              href={`/login?next=${encodeURIComponent(`/posts/${postSlug}#comments`)}`}
              className="rounded-full border border-[#dce8e0] bg-white px-4 py-2 text-sm font-medium text-[#0f1f17] hover:bg-emerald-50"
            >
              Sign in
            </Link>
            <Link
              href={`/register?next=${encodeURIComponent(`/posts/${postSlug}#comments`)}`}
              className="rounded-full bg-[#059669] px-4 py-2 text-sm font-medium text-white hover:bg-[#047857]"
            >
              Create account
            </Link>
          </div>
        </div>
      )}

      {comments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8d0c1] bg-white/60 py-10 text-center">
          <p className="text-sm text-stone-500">
            No comments yet. Start the discussion above!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <CommentNode
              key={comment.id}
              comment={comment}
              postId={postId}
              postAuthorId={postAuthorId}
              onReplyAdded={(parentId, newComment) =>
                setComments((prev) => insertReply(prev, parentId, newComment))
              }
              onEdited={(updated) =>
                setComments((prev) => updateCommentInTree(prev, updated))
              }
              onDeleted={(id) =>
                setComments((prev) => removeCommentFromTree(prev, id))
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
