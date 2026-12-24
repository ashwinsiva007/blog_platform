import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  Database,
  Layers,
  PenTool,
  Sparkles,
} from "lucide-react";
import { AuthorAvatar, HeroIllustration } from "@/components/CoverBanner";
import { NewsletterBanner } from "@/components/NewsletterBanner";
import { PostCard } from "@/components/PostCard";
import { getHomePortalData } from "@/lib/posts";

export const dynamic = "force-dynamic";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Engineering: <Cpu className="h-4.5 w-4.5 text-[#059669]" />,
  "Backend & APIs": <Code2 className="h-4.5 w-4.5 text-[#059669]" />,
  Databases: <Database className="h-4.5 w-4.5 text-[#059669]" />,
  "Frontend Craft": <Layers className="h-4.5 w-4.5 text-[#059669]" />,
  "Cloud & Vercel": <Sparkles className="h-4.5 w-4.5 text-[#059669]" />,
  Productivity: <BookOpen className="h-4.5 w-4.5 text-[#059669]" />,
};

export default async function HomePage() {
  const portal = await getHomePortalData();
  const [heroFeatured, ...secondaryFeatured] = portal.featured;

  return (
    <div>
      {/* 1. Split Hero Banner */}
      <section className="border-b border-[#dce8e0] bg-gradient-to-b from-white via-[#f7faf8] to-[#f0f7f2] py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#ecfdf5] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#047857]">
              Editorial Community Platform
            </span>
            <h1 className="font-editorial mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-[#0f1f17] sm:text-5xl lg:text-[3.35rem]">
              Ideas, Stories &amp; Perspectives Worth Sharing.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Discover thoughtful essays, explore technical deep dives, and share
              comments with an active community of builders and writers.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#047857]"
              >
                Explore Blogs
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/write"
                className="inline-flex items-center gap-2 rounded-full border border-[#dce8e0] bg-white px-5 py-3 text-sm font-semibold text-[#0f1f17] transition-colors hover:border-emerald-300 hover:bg-[#ecfdf5]"
              >
                <PenTool className="h-4 w-4 text-[#059669]" />
                Start Writing
              </Link>
            </div>

            <div className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-[#dce8e0] pt-6">
              <div>
                <p className="font-editorial text-2xl font-bold text-[#0f1f17]">
                  {portal.stats.totalPosts}+
                </p>
                <p className="text-xs font-medium text-slate-500">Published Stories</p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-bold text-[#0f1f17]">
                  {portal.stats.totalWriters}+
                </p>
                <p className="text-xs font-medium text-slate-500">Active Writers</p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-bold text-[#0f1f17]">
                  {portal.stats.totalCategories}
                </p>
                <p className="text-xs font-medium text-slate-500">Editorial Topics</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* 2. Editor's Picks — Featured Stories */}
      {portal.featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#059669]">
                Editor&apos;s Picks
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-[#0f1f17]">
                Featured Stories
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Handpicked essays and active discussions from our writers.
              </p>
            </div>
            <Link
              href="/explore?sort=popular"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dce8e0] bg-white px-4 py-2 text-xs font-semibold text-[#0f1f17] transition-colors hover:border-emerald-300 hover:bg-[#ecfdf5]"
            >
              View Popular
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-6">
            {heroFeatured && <PostCard post={heroFeatured} featured />}

            {secondaryFeatured.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2">
                {secondaryFeatured.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. Fresh Perspectives — Latest Blogs */}
      {portal.latest.length > 0 && (
        <section className="border-y border-[#dce8e0] bg-white py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#059669]">
                  Fresh Perspectives
                </span>
                <h2 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-[#0f1f17]">
                  Latest Blogs
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Recently published stories across the Inkwell community.
                </p>
              </div>
              <Link
                href="/explore"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dce8e0] bg-[#f7faf8] px-4 py-2 text-xs font-semibold text-[#0f1f17] transition-colors hover:border-emerald-300 hover:bg-[#ecfdf5]"
              >
                Explore All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {portal.latest.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Browse Topics — Popular Categories */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#059669]">
              Browse Topics
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-[#0f1f17]">
              Popular Categories
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Find stories tailored to your curiosity and craft.
            </p>
          </div>
          <Link
            href="/explore"
            className="text-xs font-semibold text-[#047857] hover:underline"
          >
            All Categories →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {portal.categories.map((cat) => (
            <Link
              key={cat.name}
              href={`/explore?category=${encodeURIComponent(cat.name)}`}
              className="group flex flex-col justify-between rounded-2xl border border-[#dce8e0] bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#ecfdf5] transition-colors group-hover:bg-[#d1fae5]">
                  {CATEGORY_ICONS[cat.name] ?? (
                    <BookOpen className="h-4.5 w-4.5 text-[#059669]" />
                  )}
                </div>
                <h3 className="font-editorial text-xl font-semibold text-[#0f1f17] group-hover:text-[#059669]">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {cat.description}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#eef5f0] pt-3 text-xs font-semibold text-[#047857]">
                <span>
                  {cat.count} {cat.count === 1 ? "article" : "articles"}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Community Authors */}
      {portal.authors.length > 0 && (
        <section className="border-t border-[#dce8e0] bg-white py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#059669]">
                Meet the Writers
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-[#0f1f17]">
                Community Contributors
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {portal.authors.map((author) => (
                <div
                  key={author.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#dce8e0] bg-[#f7faf8]/60 p-6 text-center transition-all hover:border-emerald-300 hover:bg-white hover:shadow-sm"
                >
                  <div>
                    <div className="mx-auto flex justify-center">
                      <AuthorAvatar
                        name={author.name}
                        color={author.avatar_color}
                        size="lg"
                      />
                    </div>
                    <h3 className="font-editorial mt-3 text-lg font-semibold text-[#0f1f17]">
                      {author.name}
                    </h3>
                    <p className="text-xs font-medium text-[#047857]">
                      @{author.username}
                    </p>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {author.bio ||
                        "Writer sharing engineering notes and ideas on Inkwell."}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-[#e5efe8] pt-4">
                    <div className="flex justify-center gap-4 text-xs text-slate-600">
                      <span>
                        <strong className="text-[#0f1f17]">{author.post_count}</strong>{" "}
                        posts
                      </span>
                      <span>
                        <strong className="text-[#0f1f17]">
                          {author.comment_count}
                        </strong>{" "}
                        comments
                      </span>
                    </div>
                    <Link
                      href={`/authors/${author.username}`}
                      className="block rounded-full border border-[#dce8e0] bg-white px-4 py-1.5 text-xs font-semibold text-[#0f1f17] transition-colors hover:border-emerald-300 hover:bg-[#ecfdf5] hover:text-[#047857]"
                    >
                      View Profile
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Weekly Editorial Digest */}
      <NewsletterBanner />
    </div>
  );
}
