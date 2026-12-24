# Inkwell — Full-Stack Blog Platform with Comments

> A modern, emerald-themed editorial blogging platform built with **Next.js App Router**, **React**, **Tailwind CSS**, **RESTful APIs**, and a dual **SQLite / PostgreSQL** database layer—ready for instant local development and one-click deployment on **Vercel**.

---

## Key Features

### 1. User Authentication & Profiles
- **Registration & Login** (`/register`, `/login`) with email or username sign-in
- **Secure Password Hashing** using Node's `crypto.scryptSync` with per-user random salts and `crypto.timingSafeEqual`
- **Stateless Signed Sessions** via HMAC-SHA256 `HttpOnly` cookies (also supports `Authorization: Bearer <token>` headers for API clients)
- **Author Profiles & Dashboard** (`/authors/[username]`, `/dashboard`) to customize display name, bio, and avatar color
- **Demo Author Account** included out of the box (`demo@inkwell.dev` / `password123`)

### 2. Full Blog Post Management (CRUD)
- **Create, Edit & Delete** Markdown stories (`/write`, `/posts/[id]/edit`) with live **Write / Preview** tabs
- **Categories & Tags** across 6 curated topics (`Engineering`, `Backend & APIs`, `Databases`, `Frontend Craft`, `Cloud & Vercel`, `Productivity`)
- **Drafts vs. Published Control** with instant publish/unpublish toggles in the Author Dashboard
- **Unique URL Slugs**, auto-generated excerpts, reading-time calculation, and SVG cover palettes
- **Ownership Protection** on `PATCH`, `PUT`, and `DELETE` (`401` unauthenticated, `403` non-owner)

### 3. Threaded Comment Section
- **Post Comments & Nested Replies** (`parent_id`) under any published article
- **Inline Edit & Delete** (comment authors can edit/delete their own comments; post authors can moderate comments on their posts)

### 4. Discovery, Search & Newsletter
- **Multi-Section Home Portal** (`/`): Split hero with live stats, Featured Stories, Latest Blogs, Popular Categories, Community Contributors, and Weekly Editorial Digest
- **Explore Library** (`/explore`): Search by keyword, filter by category or tag, and sort by **Latest** or **Most Discussed**
- **Newsletter Subscription** (`/api/newsletter`): Persists subscriber emails in the database

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router, Server & Client Components) |
| **UI & Styling** | React 19, Tailwind CSS v4, Lucide Icons |
| **Backend API** | Next.js Route Handlers (`/api/*`) |
| **Auth & Security** | Node `crypto` (`scryptSync`, HMAC-SHA256 JWT, `HttpOnly` cookies) |
| **Database (Local)** | Built-in `node:sqlite` (`./data/blog.db`, zero setup) |
| **Database (Production)** | PostgreSQL via `pg` (Vercel Postgres, Neon, or Supabase) |

---

## RESTful API Reference

All routes are documented interactively inside the app at **`/api-docs`**.

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Database driver status (`sqlite-local` or `postgresql`) & readiness |
| `POST` | `/api/auth/register` | Public | Register a new user and set session cookie |
| `POST` | `/api/auth/login` | Public | Sign in with email or username and password |
| `POST` | `/api/auth/logout` | Session | Clear session cookie |
| `GET`, `PATCH` | `/api/auth/me` | Authenticated | Fetch or update current user's profile |
| `GET` | `/api/posts` | Public / Auth | List posts (`?q=`, `?category=`, `?tag=`, `?sort=`, `?page=`, `?mine=1`) |
| `POST` | `/api/posts` | Authenticated | Create a new post or draft |
| `GET` | `/api/posts/:id` | Public | Fetch single post by ID or slug with threaded comments |
| `PATCH`, `PUT` | `/api/posts/:id` | Post Owner | Update post content, category, tags, or publish status |
| `DELETE` | `/api/posts/:id` | Post Owner | Delete post and cascade its comments |
| `GET`, `POST` | `/api/posts/:id/comments` | Public / Auth | List threaded comments or add a comment / nested reply |
| `PATCH`, `DELETE` | `/api/comments/:id` | Comment / Post Owner | Edit or delete a comment |
| `POST` | `/api/newsletter` | Public | Subscribe an email to the Weekly Editorial Digest |

---

## Project Structure

```text
src/
├── app/
│   ├── api/                  # RESTful API route handlers (auth, posts, comments, newsletter, health)
│   ├── api-docs/             # Interactive REST API reference & live tester
│   ├── authors/[username]/   # Public writer profile & published articles
│   ├── dashboard/            # Author studio (drafts, published stats, profile settings)
│   ├── explore/              # Search, category/tag filters, and sorting
│   ├── login/ & register/    # Authentication pages
│   ├── posts/[id]/           # Article reader, comments, and edit page
│   ├── write/                # Markdown story composer
│   ├── globals.css           # Emerald editorial theme styles
│   ├── layout.tsx            # Root layout, Navbar, and multi-column footer
│   └── page.tsx              # Multi-section home portal
├── components/               # AuthProvider, Navbar, PostCard, PostEditor, CommentSection, MarkdownView, CoverBanner
└── lib/                      # Dual SQLite/Postgres adapter, auth tokens, validation, posts & comments queries
```

---

## Getting Started Locally

### Prerequisites
- **Node.js 22+** (uses built-in `node:sqlite` for zero-config local persistence)

### 1. Install dependencies & run
```bash
npm install
npm run dev
```
*(On Windows PowerShell if script execution is restricted, use `npm.cmd install` and `npm.cmd run dev`.)*

### 2. Open in your browser
- **App:** http://localhost:3000
- **API Explorer:** http://localhost:3000/api-docs
- **Demo Credentials:** `demo@inkwell.dev` / `password123`

On first launch, the database (`./data/blog.db`) automatically initializes the `users`, `posts`, `comments`, and `subscribers` tables along with 8 starter essays across 4 authors and 6 categories.

---

## Deploying to Vercel

Local file storage is ephemeral in serverless environments, so configure PostgreSQL in Vercel for persistent production data:

1. Push your code to GitHub.
2. Import the repository in **Vercel** (`New Project`).
3. Add **Environment Variables** in **Vercel Project Settings → Environment Variables** (see `.env.example`):
   - `JWT_SECRET` — a strong random secret string (16+ characters)
   - `DATABASE_URL` — a PostgreSQL connection string (from **Vercel Postgres**, **Neon**, or **Supabase**)
4. Click **Deploy**. On the first request, Inkwell detects `DATABASE_URL`, connects via `pg`, creates all tables automatically, and seeds initial stories if the database is empty.
