"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Code2, Database, Play, Server } from "lucide-react";

const ENDPOINTS = [
  { method: "GET", path: "/api/health", auth: "Public", desc: "Inspect database driver mode and service readiness" },
  { method: "POST", path: "/api/auth/register", auth: "Public", desc: "Register user, hash password (scrypt), issue JWT cookie" },
  { method: "POST", path: "/api/auth/login", auth: "Public", desc: "Authenticate with email or username + password" },
  { method: "POST", path: "/api/auth/logout", auth: "Session", desc: "Clear HTTP-only session cookie" },
  { method: "GET / PATCH", path: "/api/auth/me", auth: "Auth", desc: "Fetch or update current user profile" },
  { method: "GET", path: "/api/posts", auth: "Public / Auth", desc: "List published posts (supports ?q=, ?tag=, ?page=, ?mine=1)" },
  { method: "POST", path: "/api/posts", auth: "Auth", desc: "Create a new blog post or draft" },
  { method: "GET", path: "/api/posts/:id", auth: "Public", desc: "Fetch post detail by ID or slug plus threaded comments" },
  { method: "PATCH / PUT", path: "/api/posts/:id", auth: "Owner", desc: "Update post title, content, tags, cover theme, or publish status" },
  { method: "DELETE", path: "/api/posts/:id", auth: "Owner", desc: "Delete post and cascade its comments" },
  { method: "GET / POST", path: "/api/posts/:id/comments", auth: "Public / Auth", desc: "List threaded comments or create a comment / nested reply" },
  { method: "PATCH / DELETE", path: "/api/comments/:id", auth: "Author / Post Owner", desc: "Edit comment body or remove a comment" },
];

export default function ApiDocsPage() {
  const [health, setHealth] = useState<{
    status: string;
    storageMode: string;
    jwtConfigured: boolean;
    timestamp: string;
  } | null>(null);
  const [liveOutput, setLiveOutput] = useState<string>("");
  const [testingEndpoint, setTestingEndpoint] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => null);
  }, []);

  const runLiveTest = async (endpoint: string) => {
    setTestingEndpoint(endpoint);
    try {
      const res = await fetch(endpoint);
      const data = await res.json();
      setLiveOutput(JSON.stringify(data, null, 2));
    } catch (err) {
      setLiveOutput(String(err));
    } finally {
      setTestingEndpoint(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <div className="border-b border-[#e5dfd3] pb-6">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#f2eee6] px-3 py-1 text-xs font-medium text-stone-700">
          <Code2 className="h-3.5 w-3.5 text-[#1a4d2e]" />
          RESTful API Architecture
        </div>
        <h1 className="font-editorial text-3xl font-semibold text-stone-900 sm:text-4xl">
          Backend Endpoints &amp; Database Integration
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
          All frontend features are backed by standard JSON REST endpoints under{" "}
          <code className="rounded bg-[#f2eee6] px-1.5 py-0.5 font-mono text-xs">
            /api/*
          </code>
          . Authentication supports both HTTP-only cookies and{" "}
          <code className="rounded bg-[#f2eee6] px-1.5 py-0.5 font-mono text-xs">
            Authorization: Bearer &lt;token&gt;
          </code>{" "}
          headers.
        </p>
      </div>

      {/* Runtime Health Card */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e5dfd3] bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
            <Server className="h-4 w-4 text-[#1a4d2e]" />
            API Status
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-lg font-semibold text-stone-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            {health ? health.status.toUpperCase() : "Checking..."}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e5dfd3] bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
            <Database className="h-4 w-4 text-[#1a4d2e]" />
            Active Database Driver
          </div>
          <p className="mt-2 font-mono text-sm font-semibold text-stone-900">
            {health?.storageMode ?? "..."}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Uses local SQLite automatically; switches to PostgreSQL when{" "}
            <code>DATABASE_URL</code> is set.
          </p>
        </div>
        <div className="rounded-2xl border border-[#e5dfd3] bg-white p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Live Explorer
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => runLiveTest("/api/health")}
              className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#047857]"
            >
              <Play className="h-3 w-3" />
              {testingEndpoint === "/api/health" ? "..." : "GET /api/health"}
            </button>
            <button
              type="button"
              onClick={() => runLiveTest("/api/posts?limit=3")}
              className="inline-flex items-center gap-1 rounded-lg border border-[#e5dfd3] bg-[#faf8f4] px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-[#f2eee6]"
            >
              <Play className="h-3 w-3" />
              {testingEndpoint === "/api/posts?limit=3" ? "..." : "GET /api/posts"}
            </button>
          </div>
        </div>
      </div>

      {liveOutput && (
        <div className="overflow-hidden rounded-2xl border border-[#2c2a27] bg-[#1c1b19] shadow-sm">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-stone-400">
            <span className="font-mono">Live JSON Response</span>
            <button
              type="button"
              onClick={() => setLiveOutput("")}
              className="text-stone-400 hover:text-white"
            >
              Clear
            </button>
          </div>
          <pre className="max-h-80 overflow-auto p-4 font-mono text-xs leading-relaxed text-emerald-200">
            {liveOutput}
          </pre>
        </div>
      )}

      {/* Endpoints Table */}
      <div className="overflow-hidden rounded-2xl border border-[#e5dfd3] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#e5dfd3] bg-[#faf8f4] text-xs font-semibold uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Endpoint</th>
              <th className="px-4 py-3">Access</th>
              <th className="px-4 py-3">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f2eee6]">
            {ENDPOINTS.map((ep) => (
              <tr key={ep.path + ep.method} className="hover:bg-[#faf8f4]/70">
                <td className="px-4 py-3 font-mono text-xs font-semibold text-[#1a4d2e]">
                  {ep.method}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-stone-900">
                  {ep.path}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#f2eee6] px-2.5 py-0.5 text-xs font-medium text-stone-700">
                    {ep.auth}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-stone-600">{ep.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
