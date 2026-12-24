"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

const DIGEST_TAGS = [
  "rest-api",
  "postgres",
  "vercel",
  "architecture",
  "comments",
  "writing",
];

export function NewsletterBanner() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "ok" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("busy");
    setMessage(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to subscribe.");
      } else {
        setStatus("ok");
        setMessage(data.message || "Subscribed!");
        setEmail("");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <section className="border-t border-[#dce8e0] bg-gradient-to-b from-[#f0f7f2] to-[#f7faf8] py-16">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <span className="inline-block rounded-full border border-emerald-200 bg-[#ecfdf5] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#047857]">
          Weekly Editorial Digest
        </span>
        <h2 className="font-editorial mt-4 text-3xl font-semibold tracking-tight text-[#0f1f17] sm:text-4xl">
          Thoughtful stories, delivered every Sunday.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Join curious readers receiving our top engineering essays, database deep dives,
          and community discussions—zero noise, unsubscribe anytime.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-7 flex max-w-md flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 rounded-full border border-[#dce8e0] bg-white px-5 py-3 text-sm text-[#0f1f17] placeholder:text-slate-400 focus:border-[#059669] focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "busy"}
            className="rounded-full bg-[#059669] px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#047857] disabled:opacity-50"
          >
            {status === "busy" ? "Joining..." : "Subscribe"}
          </button>
        </form>

        {message && (
          <p
            className={`mt-3 inline-flex items-center gap-1.5 text-xs font-medium ${
              status === "ok" ? "text-[#047857]" : "text-red-700"
            }`}
          >
            {status === "ok" && <CheckCircle2 className="h-3.5 w-3.5" />}
            {message}
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {DIGEST_TAGS.map((tag) => (
            <Link
              key={tag}
              href={`/explore?tag=${encodeURIComponent(tag)}`}
              className="rounded-full border border-[#dce8e0] bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-emerald-300 hover:text-[#047857]"
            >
              #{tag}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
