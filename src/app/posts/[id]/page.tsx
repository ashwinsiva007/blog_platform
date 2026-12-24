import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, MessageSquare } from "lucide-react";
import { CommentSection } from "@/components/CommentSection";
import { AuthorAvatar, CoverBanner, formatDisplayDate } from "@/components/CoverBanner";
import { MarkdownView } from "@/components/MarkdownView";
import { PostActions } from "@/components/PostActions";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { listCommentsForPost } from "@/lib/comments";
import { getPostByIdOrSlug } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const viewer = await getCurrentUserFromRequest();
  const post = await getPostByIdOrSlug(id, viewer?.id);

  if (!post) {
    notFound();
  }

  const comments = await listCommentsForPost(post.id);

  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all stories
        </Link>

        <PostActions
          postId={post.id}
          postSlug={post.slug}
          authorId={post.author_id}
        />
      </div>

      {!post.published && (
        <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-900">
          Draft preview — only visible to you until published.
        </div>
      )}

      <header className="mb-8">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Link
            href={`/explore?category=${encodeURIComponent(post.category)}`}
            className="rounded-full bg-[#ecfdf5] px-3 py-1 text-xs font-semibold text-[#047857] hover:bg-[#d1fae5]"
          >
            {post.category}
          </Link>
          {post.tags.map((tag) => (
            <Link
              key={tag}
              href={`/explore?tag=${encodeURIComponent(tag)}`}
              className="rounded-full border border-[#dce8e0] bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:border-emerald-300 hover:text-[#047857]"
            >
              #{tag}
            </Link>
          ))}
        </div>

        <h1 className="font-editorial text-3xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-5xl">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="mt-4 text-lg leading-relaxed text-stone-600 sm:text-xl">
            {post.excerpt}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-[#e5dfd3] py-4">
          <div className="flex items-center gap-3">
            <AuthorAvatar
              name={post.author.name}
              color={post.author.avatar_color}
              size="md"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-stone-900">
                  {post.author.name}
                </span>
                <span className="text-xs text-stone-500">
                  @{post.author.username}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Published {formatDisplayDate(post.created_at)}
                {post.updated_at !== post.created_at
                  ? ` · Updated ${formatDisplayDate(post.updated_at)}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-stone-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {post.reading_time_minutes} min read
            </span>
            <a
              href="#comments"
              className="inline-flex items-center gap-1 hover:text-stone-900"
            >
              <MessageSquare className="h-4 w-4" />
              {post.comment_count} comments
            </a>
          </div>
        </div>
      </header>

      <div className="mb-10 h-52 overflow-hidden rounded-2xl border border-[#e5dfd3] shadow-xs sm:h-64">
        <CoverBanner theme={post.cover_theme} className="h-full w-full" />
      </div>

      <MarkdownView content={post.content} />

      {/* Author Bio Box */}
      <aside className="mt-12 flex flex-col justify-between gap-4 rounded-2xl border border-[#dce8e0] bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <AuthorAvatar
            name={post.author.name}
            color={post.author.avatar_color}
            size="lg"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#059669]">
              Written by
            </p>
            <h3 className="font-editorial text-xl font-semibold text-[#0f1f17]">
              {post.author.name}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {post.author.bio ||
                "Contributor sharing notes on software engineering and full-stack craft."}
            </p>
          </div>
        </div>
        <Link
          href={`/authors/${post.author.username}`}
          className="shrink-0 rounded-full border border-[#dce8e0] bg-[#f7faf8] px-4 py-2 text-xs font-semibold text-[#047857] hover:border-emerald-300 hover:bg-[#ecfdf5]"
        >
          View Profile
        </Link>
      </aside>

      <CommentSection
        postId={post.id}
        postSlug={post.slug}
        postAuthorId={post.author_id}
        initialComments={comments}
      />
    </article>
  );
}
