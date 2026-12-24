"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit3, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export function PostActions({
  postId,
  postSlug,
  authorId,
}: {
  postId: string;
  postSlug: string;
  authorId: string;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user || user.id !== authorId) {
    return null;
  }

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to delete post.");
        setDeleting(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while deleting post.");
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/posts/${postSlug}/edit`}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5dfd3] bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-[#f2eee6]"
      >
        <Edit3 className="h-3.5 w-3.5" />
        Edit story
      </Link>

      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      ) : (
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1">
          <span className="text-xs font-medium text-red-800">Delete post?</span>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="rounded bg-red-700 px-2 py-0.5 text-xs font-medium text-white hover:bg-red-800 disabled:opacity-50"
          >
            {deleting ? "..." : "Confirm"}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="rounded px-2 py-0.5 text-xs font-medium text-stone-700 hover:bg-white"
          >
            Cancel
          </button>
        </div>
      )}

      {error && <span className="text-xs text-red-700">{error}</span>}
    </div>
  );
}
