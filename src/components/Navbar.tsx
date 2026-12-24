"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Feather,
  LayoutDashboard,
  LogOut,
  PenSquare,
  Search,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AuthorAvatar } from "@/components/CoverBanner";
import { CATEGORIES } from "@/lib/validation";

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [catOpen, setCatOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    if (pathname === "/write" || pathname === "/dashboard" || pathname.endsWith("/edit")) {
      router.push("/");
    }
    router.refresh();
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#dce8e0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-5">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#059669] text-white shadow-xs transition-transform group-hover:scale-105">
              <Feather className="h-4.5 w-4.5" />
            </span>
            <span className="font-editorial text-xl font-bold tracking-tight text-[#0f1f17]">
              Inkwell
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              href="/"
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                pathname === "/"
                  ? "bg-[#ecfdf5] text-[#047857]"
                  : "text-slate-600 hover:bg-emerald-50/70 hover:text-[#0f1f17]"
              }`}
            >
              Home
            </Link>
            <Link
              href="/explore"
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                pathname === "/explore"
                  ? "bg-[#ecfdf5] text-[#047857]"
                  : "text-slate-600 hover:bg-emerald-50/70 hover:text-[#0f1f17]"
              }`}
            >
              Explore
            </Link>

            {/* Categories Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCatOpen(true)}
              onMouseLeave={() => setCatOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCatOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-emerald-50/70 hover:text-[#0f1f17]"
              >
                Categories
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {catOpen && (
                <div className="absolute top-full left-0 w-64 pt-1.5">
                  <div className="rounded-2xl border border-[#dce8e0] bg-white p-2 shadow-lg">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.name}
                        href={`/explore?category=${encodeURIComponent(cat.name)}`}
                        onClick={() => setCatOpen(false)}
                        className="block rounded-xl px-3 py-2 text-sm transition-colors hover:bg-[#ecfdf5]"
                      >
                        <span className="block font-semibold text-[#0f1f17]">
                          {cat.name}
                        </span>
                        <span className="line-clamp-1 text-xs text-slate-500">
                          {cat.description}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Center Search */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative hidden max-w-xs flex-1 lg:block"
        >
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search stories, tags..."
            className="w-full rounded-full border border-[#dce8e0] bg-[#f7faf8] py-1.5 pr-4 pl-9 text-sm text-[#0f1f17] placeholder:text-slate-400 focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-full bg-emerald-100/70" />
          ) : user ? (
            <>
              <Link
                href="/write"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#047857]"
              >
                <PenSquare className="h-4 w-4" />
                <span className="hidden sm:inline">Write a Blog</span>
              </Link>
              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  pathname === "/dashboard"
                    ? "border-emerald-300 bg-[#ecfdf5] text-[#047857]"
                    : "border-[#dce8e0] bg-white text-slate-700 hover:border-emerald-300"
                }`}
              >
                <LayoutDashboard className="h-4 w-4 sm:hidden" />
                <AuthorAvatar name={user.name} color={user.avatar_color} size="sm" />
                <span className="hidden max-w-[100px] truncate sm:inline">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center justify-center rounded-full border border-transparent p-2 text-slate-500 transition-colors hover:border-[#dce8e0] hover:bg-[#f7faf8] hover:text-[#0f1f17]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/write"
                className="hidden items-center gap-1.5 rounded-full bg-[#059669] px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#047857] sm:inline-flex"
              >
                <PenSquare className="h-4 w-4" />
                Write a Blog
              </Link>
              <Link
                href="/login"
                className="rounded-full px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#ecfdf5] hover:text-[#047857]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-[#dce8e0] bg-white px-4 py-2 text-sm font-medium text-[#0f1f17] transition-colors hover:border-emerald-300 hover:bg-[#ecfdf5]"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
