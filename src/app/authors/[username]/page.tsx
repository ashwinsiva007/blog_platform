import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, MessageSquare } from "lucide-react";
import { AuthorAvatar, formatDisplayDate } from "@/components/CoverBanner";
import { PostCard } from "@/components/PostCard";
import { getAuthorProfileByUsername } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default async function AuthorProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getAuthorProfileByUsername(username);

  if (!profile) {
    notFound();
  }

  const { author, posts } = profile;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#059669]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>

      <div className="mb-10 flex flex-col justify-between gap-6 rounded-3xl border border-[#dce8e0] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <AuthorAvatar name={author.name} color={author.avatar_color} size="lg" />
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-[#0f1f17]">
              {author.name}
            </h1>
            <p className="text-sm font-medium text-[#047857]">@{author.username}</p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
              {author.bio || "Contributor on Inkwell."}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Member since {formatDisplayDate(author.created_at)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 gap-4">
          <div className="rounded-2xl border border-[#dce8e0] bg-[#f7faf8] px-5 py-3 text-center">
            <div className="flex items-center justify-center gap-1 text-xs font-medium text-slate-500">
              <BookOpen className="h-3.5 w-3.5 text-[#059669]" />
              Posts
            </div>
            <p className="font-editorial mt-1 text-2xl font-bold text-[#0f1f17]">
              {author.post_count}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dce8e0] bg-[#f7faf8] px-5 py-3 text-center">
            <div className="flex items-center justify-center gap-1 text-xs font-medium text-slate-500">
              <MessageSquare className="h-3.5 w-3.5 text-[#059669]" />
              Comments
            </div>
            <p className="font-editorial mt-1 text-2xl font-bold text-[#0f1f17]">
              {author.comment_count}
            </p>
          </div>
        </div>
      </div>

      <h2 className="font-editorial mb-6 text-2xl font-semibold text-[#0f1f17]">
        Published Stories ({posts.length})
      </h2>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c8dcd0] bg-white p-10 text-center text-sm text-slate-500">
          This author hasn&apos;t published any stories yet.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
