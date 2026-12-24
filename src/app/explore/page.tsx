import React from "react";
import Link from "next/link";
import { PenSquare, Search, Tag } from "lucide-react";
import { PostCard } from "@/components/PostCard";
import { listPosts } from "@/lib/posts";
import { CATEGORIES } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    tag?: string;
    category?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const tag = params.tag?.trim() ?? "";
  const category = params.category?.trim() ?? "";
  const sort = params.sort === "popular" ? "popular" : "latest";
  const page = Number(params.page ?? "1") || 1;

  const data = await listPosts({
    query: q || undefined,
    tag: tag || undefined,
    category: category || undefined,
    sort,
    page,
    limit: 9,
  });

  const buildHref = (overrides: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    const nextQ = overrides.q !== undefined ? String(overrides.q) : q;
    const nextTag = overrides.tag !== undefined ? String(overrides.tag) : tag;
    const nextCat =
      overrides.category !== undefined ? String(overrides.category) : category;
    const nextSort = overrides.sort !== undefined ? String(overrides.sort) : sort;
    const nextPage = overrides.page !== undefined ? String(overrides.page) : "";

    if (nextQ) sp.set("q", nextQ);
    if (nextTag) sp.set("tag", nextTag);
    if (nextCat) sp.set("category", nextCat);
    if (nextSort && nextSort !== "latest") sp.set("sort", nextSort);
    if (nextPage && nextPage !== "1") sp.set("page", nextPage);
    const qs = sp.toString();
    return qs ? `/explore?${qs}` : "/explore";
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[#dce8e0] pb-8 md:flex-row md:items-end">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#059669]">
            Browse Library
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-[#0f1f17] sm:text-4xl">
            {category ? category : tag ? `#${tag}` : "Explore All Stories"}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Filter essays by category, tag, keyword, or discussion activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form action="/explore" method="GET" className="relative w-full sm:w-64">
            {category && <input type="hidden" name="category" value={category} />}
            {tag && <input type="hidden" name="tag" value={tag} />}
            {sort !== "latest" && <input type="hidden" name="sort" value={sort} />}
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search stories..."
              className="w-full rounded-full border border-[#dce8e0] bg-white py-2 pr-4 pl-9 text-sm text-[#0f1f17] focus:border-[#059669] focus:outline-none"
            />
          </form>

          <div className="inline-flex rounded-full border border-[#dce8e0] bg-white p-1 text-xs font-semibold">
            <Link
              href={buildHref({ sort: "latest", page: 1 })}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                sort === "latest"
                  ? "bg-[#059669] text-white"
                  : "text-slate-600 hover:text-[#0f1f17]"
              }`}
            >
              Latest
            </Link>
            <Link
              href={buildHref({ sort: "popular", page: 1 })}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                sort === "popular"
                  ? "bg-[#059669] text-white"
                  : "text-slate-600 hover:text-[#0f1f17]"
              }`}
            >
              Most Discussed
            </Link>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Categories:
        </span>
        <Link
          href={buildHref({ category: "", page: 1 })}
          className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
            !category
              ? "bg-[#059669] text-white"
              : "border border-[#dce8e0] bg-white text-slate-700 hover:bg-[#ecfdf5]"
          }`}
        >
          All
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.name}
            href={buildHref({ category: c.name, page: 1 })}
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
              category.toLowerCase() === c.name.toLowerCase()
                ? "bg-[#059669] text-white"
                : "border border-[#dce8e0] bg-white text-slate-700 hover:bg-[#ecfdf5]"
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {/* Tag Pills */}
      {data.tags.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Tag className="h-3.5 w-3.5" />
            Tags:
          </span>
          {data.tags.slice(0, 12).map((t) => {
            const active = tag === t.name;
            return (
              <Link
                key={t.name}
                href={buildHref({ tag: active ? "" : t.name, page: 1 })}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#047857] text-white"
                    : "bg-[#ecfdf5] text-[#047857] hover:bg-[#d1fae5]"
                }`}
              >
                #{t.name} ({t.count})
              </Link>
            );
          })}
        </div>
      )}

      {(q || tag || category) && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-[#ecfdf5]/70 px-4 py-2.5 text-sm text-[#064e3b]">
          <span>
            Showing {data.total} {data.total === 1 ? "story" : "stories"}
            {category ? ` in ${category}` : ""}
            {tag ? ` tagged #${tag}` : ""}
            {q ? ` matching "${q}"` : ""}
          </span>
          <Link href="/explore" className="font-semibold text-[#047857] hover:underline">
            Clear filters
          </Link>
        </div>
      )}

      {data.posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c8dcd0] bg-white px-6 py-16 text-center">
          <h2 className="font-editorial text-2xl font-semibold text-[#0f1f17]">
            No matching stories found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Try resetting your filters or write the first story on this topic.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/explore"
              className="rounded-full border border-[#dce8e0] bg-white px-5 py-2 text-sm font-semibold text-[#0f1f17] hover:bg-[#ecfdf5]"
            >
              Reset filters
            </Link>
            <Link
              href="/write"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-5 py-2 text-sm font-semibold text-white hover:bg-[#047857]"
            >
              <PenSquare className="h-4 w-4" />
              Write a Blog
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              {data.page > 1 && (
                <Link
                  href={buildHref({ page: data.page - 1 })}
                  className="rounded-full border border-[#dce8e0] bg-white px-4 py-2 text-xs font-semibold text-[#0f1f17] hover:bg-[#ecfdf5]"
                >
                  Previous
                </Link>
              )}
              <span className="text-xs font-medium text-slate-500">
                Page {data.page} of {data.totalPages}
              </span>
              {data.page < data.totalPages && (
                <Link
                  href={buildHref({ page: data.page + 1 })}
                  className="rounded-full border border-[#dce8e0] bg-white px-4 py-2 text-xs font-semibold text-[#0f1f17] hover:bg-[#ecfdf5]"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
