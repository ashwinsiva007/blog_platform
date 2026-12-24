"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, PenLine, Save, Send } from "lucide-react";
import { CoverBanner, THEME_STYLES } from "@/components/CoverBanner";
import { MarkdownView } from "@/components/MarkdownView";
import type { PostDetail } from "@/lib/types";
import { CATEGORIES, COVER_THEMES, normalizeCoverTheme } from "@/lib/validation";

export function PostEditor({
  mode,
  initialPost,
}: {
  mode: "create" | "edit";
  initialPost?: PostDetail;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt ?? "");
  const [category, setCategory] = useState(
    initialPost?.category ?? CATEGORIES[0].name
  );
  const [tagsInput, setTagsInput] = useState(
    initialPost?.tags?.join(", ") ?? ""
  );
  const [coverTheme, setCoverTheme] = useState(
    normalizeCoverTheme(initialPost?.cover_theme ?? "emerald")
  );
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [published, setPublished] = useState(
    initialPost ? initialPost.published : true
  );
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedTags = tagsInput
    .split(",")
    .map((t) => t.trim().toLowerCase().replace(/[^a-z0-9-]/g, ""))
    .filter(Boolean)
    .slice(0, 5);

  const handleSubmit = async (publishState: boolean) => {
    setError(null);
    if (title.trim().length < 3) {
      setError("Please enter a title of at least 3 characters.");
      return;
    }
    if (content.trim().length < 10) {
      setError("Please write at least 10 characters of post content.");
      return;
    }

    setSaving(true);
    try {
      const url =
        mode === "create"
          ? "/api/posts"
          : `/api/posts/${initialPost!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          excerpt: excerpt.trim(),
          category,
          content: content.trim(),
          tags: parsedTags,
          cover_theme: coverTheme,
          published: publishState,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save post.");
        setSaving(false);
        return;
      }

      const savedSlug = data.post?.slug || initialPost?.slug;
      if (publishState && savedSlug) {
        router.push(`/posts/${savedSlug}`);
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Network error while saving post.");
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="overflow-hidden rounded-2xl border border-[#dce8e0] bg-white shadow-xs">
        <div className="h-36 w-full">
          <CoverBanner theme={coverTheme} className="h-full w-full" />
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eef5f0] pb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Cover Palette
              </span>
              <div className="mt-2 flex items-center gap-2.5">
                {COVER_THEMES.map((themeKey) => {
                  const item = THEME_STYLES[themeKey];
                  const active = coverTheme === themeKey;
                  return (
                    <button
                      key={themeKey}
                      type="button"
                      onClick={() => setCoverTheme(themeKey)}
                      title={item.label}
                      className={`h-7 w-7 rounded-full border-2 transition-transform ${
                        active
                          ? "scale-110 border-[#0f1f17] ring-2 ring-emerald-500/30"
                          : "border-white hover:scale-105"
                      }`}
                      style={{ backgroundColor: item.swatch }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="inline-flex rounded-full border border-[#dce8e0] bg-[#f7faf8] p-1">
              <button
                type="button"
                onClick={() => setTab("write")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  tab === "write"
                    ? "bg-[#059669] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0f1f17]"
                }`}
              >
                <PenLine className="h-3.5 w-3.5" />
                Write
              </button>
              <button
                type="button"
                onClick={() => setTab("preview")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  tab === "preview"
                    ? "bg-[#059669] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0f1f17]"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {tab === "write" ? (
            <div className="space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Headline
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Write a clear, memorable title..."
                  maxLength={140}
                  className="font-editorial w-full rounded-xl border border-[#dce8e0] bg-[#f7faf8] px-4 py-3 text-2xl font-semibold text-[#0f1f17] placeholder:text-slate-400 focus:border-[#059669] focus:bg-white focus:outline-none sm:text-3xl"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#dce8e0] bg-[#f7faf8] px-3.5 py-2.5 text-sm text-[#0f1f17] focus:border-[#059669] focus:bg-white focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Subtitle / Excerpt
                  </label>
                  <input
                    type="text"
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Auto-generated if blank..."
                    maxLength={260}
                    className="w-full rounded-xl border border-[#dce8e0] bg-[#f7faf8] px-3.5 py-2.5 text-sm text-[#0f1f17] placeholder:text-slate-400 focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="nextjs, api, postgres"
                    className="w-full rounded-xl border border-[#dce8e0] bg-[#f7faf8] px-3.5 py-2.5 text-sm text-[#0f1f17] placeholder:text-slate-400 focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {parsedTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {parsedTags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-[#ecfdf5] px-2.5 py-0.5 text-xs font-medium text-[#047857]"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Story Content (Markdown supported)
                  </label>
                  <span className="font-mono text-[11px] text-slate-400">
                    # Heading · **bold** · `code` · &gt; quote
                  </span>
                </div>
                <textarea
                  rows={14}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Tell your story..."
                  className="w-full rounded-xl border border-[#dce8e0] bg-[#f7faf8] p-4 font-mono text-sm leading-relaxed text-[#0f1f17] placeholder:text-slate-400 focus:border-[#059669] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="min-h-[380px] rounded-xl border border-[#dce8e0] bg-[#f7faf8]/60 p-6">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#ecfdf5] px-3 py-0.5 text-xs font-semibold text-[#047857]">
                  {category}
                </span>
                {parsedTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <h1 className="font-editorial text-3xl font-semibold text-[#0f1f17] sm:text-4xl">
                {title.trim() || "Untitled Story"}
              </h1>
              {excerpt.trim() && (
                <p className="mt-3 text-lg text-slate-600">{excerpt.trim()}</p>
              )}
              <hr className="my-6 border-[#dce8e0]" />
              {content.trim() ? (
                <MarkdownView content={content} />
              ) : (
                <p className="text-sm italic text-slate-400">
                  Nothing written yet. Switch to Write to begin drafting.
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eef5f0] pt-5">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#059669] focus:ring-[#059669]"
              />
              Publish publicly on feed
            </label>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmit(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dce8e0] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-[#ecfdf5] disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                Save draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmit(published)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#047857] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {saving
                  ? "Saving..."
                  : mode === "create"
                  ? published
                    ? "Publish story"
                    : "Save story"
                  : "Update story"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
