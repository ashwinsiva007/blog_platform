import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PostEditor } from "@/components/PostEditor";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getPostByIdOrSlug } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUserFromRequest();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/posts/${id}/edit`)}`);
  }

  const post = await getPostByIdOrSlug(id, user.id);
  if (!post) {
    notFound();
  }

  if (post.author_id !== user.id) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#e5dfd3] bg-white p-8">
          <h1 className="font-editorial text-2xl font-semibold text-stone-900">
            Access restricted
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            You can only edit stories that you authored.
          </p>
          <Link
            href={`/posts/${post.slug}`}
            className="mt-5 inline-block rounded-lg bg-[#1a4d2e] px-4 py-2 text-sm font-medium text-white"
          >
            Back to story
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto mb-6 max-w-4xl">
        <Link
          href={`/posts/${post.slug}`}
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to story
        </Link>
        <h1 className="font-editorial text-3xl font-semibold text-stone-900">
          Edit story
        </h1>
      </div>
      <PostEditor mode="edit" initialPost={post} />
    </div>
  );
}
