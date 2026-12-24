"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Lock,
  MessageSquare,
  PenSquare,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AuthorAvatar, formatDisplayDate } from "@/components/CoverBanner";
import type { PostSummary } from "@/lib/types";
import { AVATAR_COLORS } from "@/lib/validation";

export default function DashboardPage() {
  const { user, loading: authLoading, setUser } = useAuth();
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [profileName, setProfileName] = useState("");
  const [profileBio, setProfileBio] = useState("");
  const [profileColor, setProfileColor] = useState<string>(AVATAR_COLORS[0]);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const loadMyPosts = useCallback(async () => {
    setLoadingPosts(true);
    try {
      const res = await fetch("/api/posts?mine=1&limit=50", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts ?? []);
      }
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfileBio(user.bio);
      setProfileColor(user.avatar_color);
      void loadMyPosts();
    } else if (!authLoading) {
      setLoadingPosts(false);
    }
  }, [user, authLoading, loadMyPosts]);

  const togglePublish = async (post: PostSummary) => {
    setBusyId(post.id);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !post.published }),
      });
      if (res.ok) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === post.id ? { ...p, published: !post.published } : p
          )
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (postId: string) => {
    setBusyId(postId);
    try {
      const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p.id !== postId));
      }
    } finally {
      setBusyId(null);
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profileName,
          bio: profileBio,
          avatar_color: profileColor,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        setProfileMsg("Profile updated.");
      } else {
        setProfileMsg(data.error || "Could not update profile.");
      }
    } finally {
      setProfileSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl bg-[#e5dfd3]/60" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#e5dfd3] bg-white p-8 shadow-xs">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f2eee6] text-[#1a4d2e]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-editorial text-2xl font-semibold text-stone-900">
            Author Dashboard
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Sign in to view your published articles, manage drafts, and customize your author bio.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/login?next=/dashboard"
              className="rounded-lg bg-[#1a4d2e] px-4 py-2 text-sm font-medium text-white hover:bg-[#143d24]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const publishedCount = posts.filter((p) => p.published).length;
  const draftCount = posts.length - publishedCount;
  const totalComments = posts.reduce((sum, p) => sum + p.comment_count, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5dfd3] pb-6">
        <div className="flex items-center gap-3.5">
          <AuthorAvatar name={user.name} color={user.avatar_color} size="lg" />
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-stone-900">
              {user.name}
            </h1>
            <p className="text-sm text-stone-500">
              @{user.username} · {user.email}
            </p>
          </div>
        </div>
        <Link
          href="/write"
          className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#047857]"
        >
          <PenSquare className="h-4 w-4" />
          Write new story
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e5dfd3] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Published Stories
          </p>
          <p className="font-editorial mt-2 text-3xl font-semibold text-stone-900">
            {publishedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e5dfd3] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Saved Drafts
          </p>
          <p className="font-editorial mt-2 text-3xl font-semibold text-stone-900">
            {draftCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e5dfd3] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Comments Received
          </p>
          <p className="font-editorial mt-2 text-3xl font-semibold text-stone-900">
            {totalComments}
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Stories List */}
        <section className="space-y-4 lg:col-span-8">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#1a4d2e]" />
            <h2 className="font-editorial text-2xl font-semibold text-stone-900">
              Your Stories ({posts.length})
            </h2>
          </div>

          {loadingPosts ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-28 animate-pulse rounded-2xl bg-[#e5dfd3]/60"
                />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d8d0c1] bg-white/70 p-10 text-center">
              <p className="text-sm text-stone-600">
                You haven&apos;t written any stories yet.
              </p>
              <Link
                href="/write"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#1a4d2e] px-4 py-2 text-sm font-medium text-white"
              >
                <PenSquare className="h-4 w-4" />
                Write your first story
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e5dfd3] bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          post.published
                            ? "bg-emerald-50 text-[#1a4d2e]"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {post.published ? "Published" : "Draft"}
                      </span>
                      <span className="text-xs text-stone-500">
                        {formatDisplayDate(post.created_at)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-stone-500">
                        <MessageSquare className="h-3 w-3" />
                        {post.comment_count}
                      </span>
                    </div>
                    <Link
                      href={`/posts/${post.slug}`}
                      className="font-editorial block truncate text-xl font-semibold text-stone-900 hover:text-[#1a4d2e]"
                    >
                      {post.title}
                    </Link>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === post.id}
                      onClick={() => togglePublish(post)}
                      title={post.published ? "Move to drafts" : "Publish"}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e5dfd3] px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-[#f2eee6] disabled:opacity-50"
                    >
                      {post.published ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Unpublish
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Publish
                        </>
                      )}
                    </button>
                    <Link
                      href={`/posts/${post.slug}/edit`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e5dfd3] px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-[#f2eee6]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={busyId === post.id}
                      onClick={() => handleDelete(post.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Profile Settings */}
        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-[#e5dfd3] bg-white p-6">
            <h2 className="font-editorial text-xl font-semibold text-stone-900">
              Author Profile
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Shown at the bottom of your published stories.
            </p>

            <form onSubmit={saveProfile} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full rounded-xl border border-[#e5dfd3] bg-[#faf8f4] px-3.5 py-2 text-sm text-stone-900 focus:border-[#1a4d2e] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Bio
                </label>
                <textarea
                  rows={3}
                  maxLength={280}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  placeholder="Tell readers what you write about..."
                  className="w-full rounded-xl border border-[#e5dfd3] bg-[#faf8f4] p-3 text-sm text-stone-900 focus:border-[#1a4d2e] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Avatar Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setProfileColor(c)}
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-white transition-transform ${
                        profileColor === c ? "scale-110 ring-2 ring-stone-900/30" : ""
                      }`}
                      style={{ backgroundColor: c }}
                    >
                      {profileColor === c && <Check className="h-3.5 w-3.5" />}
                    </button>
                  ))}
                </div>
              </div>

              {profileMsg && (
                <p className="rounded-lg bg-[#f2eee6] px-3 py-2 text-xs font-medium text-stone-800">
                  {profileMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={profileSaving}
                className="w-full rounded-full bg-[#059669] px-4 py-2 text-sm font-semibold text-white hover:bg-[#047857] disabled:opacity-50"
              >
                {profileSaving ? "Saving..." : "Save profile"}
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
