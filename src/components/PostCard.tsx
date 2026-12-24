import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, MessageSquare } from "lucide-react";
import { AuthorAvatar, CoverBanner, formatDisplayDate } from "@/components/CoverBanner";
import type { PostSummary } from "@/lib/types";

export function PostCard({
  post,
  featured = false,
}: {
  post: PostSummary;
  featured?: boolean;
}) {
  if (featured) {
    return (
      <article className="group overflow-hidden rounded-2xl border border-[#dce8e0] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md">
        <div className="grid md:grid-cols-12">
          <Link href={`/posts/${post.slug}`} className="relative min-h-[240px] md:col-span-6">
            <CoverBanner theme={post.cover_theme} className="h-full w-full" />
          </Link>
          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <Link
                  href={`/explore?category=${encodeURIComponent(post.category)}`}
                  className="rounded-full bg-[#ecfdf5] px-3 py-1 text-xs font-semibold text-[#047857] transition-colors hover:bg-[#d1fae5]"
                >
                  {post.category}
                </Link>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  {post.reading_time_minutes} min read
                </span>
              </div>

              <Link href={`/posts/${post.slug}`}>
                <h3 className="font-editorial text-2xl font-semibold leading-snug tracking-tight text-[#0f1f17] transition-colors group-hover:text-[#059669] sm:text-3xl">
                  {post.title}
                </h3>
              </Link>
              <p className="mt-3 line-clamp-3 text-base leading-relaxed text-slate-600">
                {post.excerpt}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#eef5f0] pt-4">
              <Link
                href={`/authors/${post.author.username}`}
                className="flex items-center gap-2.5 hover:opacity-90"
              >
                <AuthorAvatar
                  name={post.author.name}
                  color={post.author.avatar_color}
                  size="sm"
                />
                <div className="text-xs">
                  <p className="font-semibold text-[#0f1f17]">{post.author.name}</p>
                  <p className="text-slate-500">{formatDisplayDate(post.created_at)}</p>
                </div>
              </Link>

              <Link
                href={`/posts/${post.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dce8e0] bg-[#f7faf8] px-4 py-1.5 text-xs font-semibold text-[#047857] transition-colors hover:border-emerald-300 hover:bg-[#ecfdf5]"
              >
                Read More
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#dce8e0] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md">
      <Link href={`/posts/${post.slug}`} className="block h-40 overflow-hidden">
        <CoverBanner theme={post.cover_theme} className="h-full w-full" compact />
      </Link>
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <Link
              href={`/explore?category=${encodeURIComponent(post.category)}`}
              className="rounded-full bg-[#ecfdf5] px-2.5 py-0.5 text-xs font-semibold text-[#047857] hover:bg-[#d1fae5]"
            >
              {post.category}
            </Link>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              {post.reading_time_minutes} min read
            </span>
          </div>
          <Link href={`/posts/${post.slug}`}>
            <h3 className="font-editorial text-xl font-semibold leading-snug tracking-tight text-[#0f1f17] transition-colors group-hover:text-[#059669]">
              {post.title}
            </h3>
          </Link>
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
            {post.excerpt}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#eef5f0] pt-4">
          <Link
            href={`/authors/${post.author.username}`}
            className="flex items-center gap-2 hover:opacity-90"
          >
            <AuthorAvatar
              name={post.author.name}
              color={post.author.avatar_color}
              size="sm"
            />
            <div className="text-xs">
              <p className="font-semibold text-[#0f1f17]">{post.author.name}</p>
              <p className="text-slate-500">{formatDisplayDate(post.created_at)}</p>
            </div>
          </Link>
          <Link
            href={`/posts/${post.slug}#comments`}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#059669]"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            {post.comment_count}
          </Link>
        </div>
      </div>
    </article>
  );
}
