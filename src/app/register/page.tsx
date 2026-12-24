"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { UserPlus } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const result = await register({
      name: name.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      password,
      bio: bio.trim(),
    });
    if (!result.ok) {
      setError(result.error || "Registration failed.");
      setLoading(false);
      return;
    }
    router.push(nextUrl);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-[#e5dfd3] bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#059669]">
            <UserPlus className="h-5 w-5" />
          </div>
          <h1 className="font-editorial text-3xl font-semibold text-stone-900">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Start publishing stories and participating in comment threads.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Full Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ada Lovelace"
              className="w-full rounded-xl border border-[#e5dfd3] bg-[#faf8f4] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1a4d2e] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Username
            </label>
            <input
              type="text"
              required
              pattern="[a-z0-9_]{3,24}"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="adalovelace"
              className="w-full rounded-xl border border-[#e5dfd3] bg-[#faf8f4] px-3.5 py-2.5 font-mono text-sm text-stone-900 focus:border-[#1a4d2e] focus:bg-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-stone-500">
              3-24 lowercase letters, numbers, or underscores.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ada@analyticalengine.dev"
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
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-[#e5dfd3] bg-[#faf8f4] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1a4d2e] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Short Bio (optional)
            </label>
            <input
              type="text"
              maxLength={280}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Software engineer exploring web architecture..."
              className="w-full rounded-xl border border-[#e5dfd3] bg-[#faf8f4] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1a4d2e] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#047857] disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600">
          Already have an account?{" "}
          <Link
            href={`/login?next=${encodeURIComponent(nextUrl)}`}
            className="font-semibold text-[#059669] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16">
          <div className="h-96 animate-pulse rounded-2xl bg-[#e5dfd3]/60" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
