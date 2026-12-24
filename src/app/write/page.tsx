"use client";

import React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { PostEditor } from "@/components/PostEditor";

export default function WritePostPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl bg-[#e5dfd3]/60" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#e5dfd3] bg-white p-8 shadow-xs">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#ecfdf5] text-[#059669]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-editorial text-2xl font-semibold text-stone-900">
            Sign in to publish stories
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Create an author account or sign in to write, save drafts, and manage your posts.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/login?next=/write"
              className="rounded-lg border border-[#e5dfd3] px-4 py-2 text-sm font-medium text-stone-700 hover:bg-[#f2eee6]"
            >
              Sign in
            </Link>
            <Link
              href="/register?next=/write"
              className="rounded-full bg-[#059669] px-5 py-2 text-sm font-semibold text-white hover:bg-[#047857]"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto mb-6 max-w-4xl">
        <h1 className="font-editorial text-3xl font-semibold text-stone-900">
          Write a new story
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Draft in Markdown, preview your formatting, and publish directly to the feed.
        </p>
      </div>
      <PostEditor mode="create" />
    </div>
  );
}
