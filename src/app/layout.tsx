import type { Metadata } from "next";
import Link from "next/link";
import { Feather } from "lucide-react";
import { AuthProvider } from "@/components/AuthProvider";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inkwell — Stories, Ideas & Perspectives Worth Sharing",
  description:
    "Editorial blogging platform with user authentication, full CRUD posts, threaded comments, and RESTful APIs ready for Vercel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#f7faf8] text-[#0f1f17]">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-[#dce8e0] bg-white py-12">
            <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
              <div>
                <Link href="/" className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#059669] text-white">
                    <Feather className="h-4 w-4" />
                  </span>
                  <span className="font-editorial text-lg font-bold text-[#0f1f17]">
                    Inkwell
                  </span>
                </Link>
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  A calm, emerald-themed editorial home for writers, developers, and
                  curious readers sharing ideas worth discussing.
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f1f17]">
                  Platform
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-600">
                  <li>
                    <Link href="/" className="hover:text-[#059669]">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link href="/explore" className="hover:text-[#059669]">
                      Explore Blogs
                    </Link>
                  </li>
                  <li>
                    <Link href="/write" className="hover:text-[#059669]">
                      Write a Blog
                    </Link>
                  </li>
                  <li>
                    <Link href="/api-docs" className="hover:text-[#059669]">
                      REST API Explorer
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f1f17]">
                  Categories
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-600">
                  <li>
                    <Link
                      href="/explore?category=Backend%20%26%20APIs"
                      className="hover:text-[#059669]"
                    >
                      Backend &amp; APIs
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/explore?category=Databases"
                      className="hover:text-[#059669]"
                    >
                      Databases
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/explore?category=Frontend%20Craft"
                      className="hover:text-[#059669]"
                    >
                      Frontend Craft
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/explore?category=Cloud%20%26%20Vercel"
                      className="hover:text-[#059669]"
                    >
                      Cloud &amp; Vercel
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f1f17]">
                  Account &amp; Status
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-600">
                  <li>
                    <Link href="/login" className="hover:text-[#059669]">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link href="/register" className="hover:text-[#059669]">
                      Create Account
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-[#059669]">
                      Author Dashboard
                    </Link>
                  </li>
                  <li>
                    <a
                      href="/api/health"
                      target="_blank"
                      className="hover:text-[#059669]"
                    >
                      API &amp; Database Health
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-[#eef5f0] px-4 pt-6 text-xs text-slate-500 sm:flex-row sm:px-6">
              <span>© {new Date().getFullYear()} Inkwell Publishing Platform</span>
              <span>Built with Next.js REST APIs · Ready for Vercel</span>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
