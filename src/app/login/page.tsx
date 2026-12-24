"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, LogIn, Sparkles } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const result = await login(identifier, password);
    if (!result.ok) {
      setError(result.error || "Sign in failed.");
      setLoading(false);
      return;
    }
    router.push(nextUrl);
    router.refresh();
  };

  const fillDemo = () => {
    setIdentifier("demo@inkwell.dev");
    setPassword("password123");
    setError(null);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-[#e5dfd3] bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#059669]">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="font-editorial text-3xl font-semibold text-stone-900">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Sign in to publish essays, edit drafts, and join discussions.
          </p>
        </div>

        <div className="mb-5 rounded-xl border border-[#e5dfd3] bg-[#faf8f4] p-3.5 text-xs text-stone-700">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-stone-900">Demo Author Account</p>
              <p className="mt-0.5 font-mono text-[11px] text-stone-600">
                demo@inkwell.dev / password123
              </p>
            </div>
            <button
              type="button"
              onClick={fillDemo}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ecfdf5] px-3 py-1.5 font-medium text-[#047857] hover:bg-[#d1fae5]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Fill demo
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Email or Username
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com or username"
              className="w-full rounded-xl border border-[#e5dfd3] bg-[#faf8f4] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1a4d2e] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#e5dfd3] bg-[#faf8f4] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1a4d2e] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#047857] disabled:opacity-50"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600">
          New to Inkwell?{" "}
          <Link
            href={`/register?next=${encodeURIComponent(nextUrl)}`}
            className="font-semibold text-[#059669] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16">
          <div className="h-96 animate-pulse rounded-2xl bg-[#e5dfd3]/60" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
