<div align="center">

# 🪶 Inkwell — Full-Stack Blog Platform

**Write stories, spark threaded discussions, and explore a complete RESTful backend.**  
Built with **Next.js 15**, **React 19**, **Tailwind CSS v4**, and a **Dual SQLite / PostgreSQL** database layer.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-059669?style=for-the-badge&logo=vercel&logoColor=white)](https://blog-platform-nine-xi.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-15-059669?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-047857?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-065f46?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0d9488?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Database](https://img.shields.io/badge/SQLite_%2B_PostgreSQL-Dual_Driver-15803d?style=for-the-badge&logo=postgresql&logoColor=white)](#%EF%B8%8F-architecture--database)

<p>
  <a href="https://blog-platform-nine-xi.vercel.app/"><strong>🌐 Live Website</strong></a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-key-features">Features</a> •
  <a href="#-pages--ui-walkthrough">UI Walkthrough</a> •
  <a href="#%EF%B8%8F-architecture--database">Architecture</a> •
  <a href="#-restful-api-reference">REST API</a> •
  <a href="#-deploy-to-vercel">Deploy to Vercel</a>
</p>

</div>

---

## ✨ Why Inkwell?

Inkwell is a **full-stack publishing and discussion platform** designed for clarity—both in reading experience and codebase architecture:

- **Zero-Config Local Mode:** Runs immediately with Node's built-in `node:sqlite` (`./data/blog.db`)—no external database setup required to test locally.
- **Production Serverless Mode:** Set `DATABASE_URL` and Inkwell automatically switches to **PostgreSQL** (`pg`) for persistent cloud storage on **Vercel**.
- **Botanical Emerald UI/UX:** Calm off-white and sage surfaces (`#f7faf8`), crisp emerald accents (`#059669`), inline vector cover illustrations, and readable editorial typography.

---

## ⚡ Quick Start

> **Prerequisite:** **Node.js 22+** (includes built-in `node:sqlite`).

### 1. Clone & Install
```bash
git clone https://github.com/ashwinsiva007/blog_platform.git
cd blog_platform
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```

> **Windows PowerShell note:** If script execution is disabled (`npm.ps1 cannot be loaded`), run `npm.cmd install` and `npm.cmd run dev`.

### 3. Live Website & Quick Links
| Resource | URL | Notes |
| :--- | :--- | :--- |
| **Blog Home Portal** | https://blog-platform-nine-xi.vercel.app/ | Live Vercel deployment with 8 articles, 4 writers & 6 categories |
| **Demo Sign-In** | https://blog-platform-nine-xi.vercel.app/login | Click **Fill demo** (`demo@inkwell.dev` / `password123`) |
| **Explore Stories** | https://blog-platform-nine-xi.vercel.app/explore | Search, filter by category/tag & sort discussions |
| **Live API Explorer** | https://blog-platform-nine-xi.vercel.app/api-docs | Interactive endpoint reference & live JSON tester |

---

## 🎯 Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🔐 Authentication &amp; Profiles</h3>
      <ul>
        <li>User registration &amp; sign-in via email or username</li>
        <li>Password hashing with <code>crypto.scryptSync</code> + per-user random salt &amp; <code>timingSafeEqual</code></li>
        <li>Signed HMAC-SHA256 tokens via <code>HttpOnly</code> cookies and <code>Authorization: Bearer</code></li>
        <li>Public writer profile pages &amp; customizable author bio/avatar color</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>✍️ Content Management (CRUD)</h3>
      <ul>
        <li>Markdown story editor with instant <strong>Write / Preview</strong> toggle</li>
        <li>6 curated categories, up to 5 tags per post, and 5 emerald SVG cover palettes</li>
        <li>Save private <strong>Drafts</strong> or publish immediately; toggle anytime in Dashboard</li>
        <li>Strict ownership checks on edits &amp; deletes (<code>401</code> / <code>403</code>)</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>💬 Threaded Comment Section</h3>
      <ul>
        <li>Post comments on any published story</li>
        <li>Reply inline to create nested discussion threads (<code>parent_id</code>)</li>
        <li>Comment authors can edit or delete their own comments</li>
        <li>Post owners can moderate comments on their articles</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🔍 Discovery &amp; Digest</h3>
      <ul>
        <li>Navbar search bar &amp; <strong>Categories</strong> dropdown menu</li>
        <li>Full <code>/explore</code> library with keyword search, category &amp; tag filters, and <strong>Latest / Most Discussed</strong> sorting</li>
        <li>Weekly Editorial Digest email subscription saved to the database</li>
        <li>Built-in <code>/api-docs</code> explorer for learning &amp; testing REST calls</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🧭 Pages & UI Walkthrough

| Route | Screen | What You Can Do |
| :--- | :--- | :--- |
| `/` | **Home Portal** | Split hero with live stats, **Featured Stories**, **Latest Blogs**, **Popular Categories**, **Community Contributors**, and **Weekly Digest** |
| `/explore` | **Explore Library** | Search essays, filter by category/tag, paginate, and sort by Latest or Most Discussed |
| `/posts/[id]` | **Article Reader** | Read formatted Markdown, view author bio card, edit/delete (if owner), and participate in threaded comments |
| `/write` | **Writing Studio** | Choose cover palette & category, write Markdown, preview live, save draft or publish |
| `/posts/[id]/edit` | **Edit Story** | Update headline, category, tags, content, or visibility (author-only) |
| `/dashboard` | **Author Dashboard** | View story/comment metrics, toggle publish/draft status, delete posts, and update profile |
| `/authors/[username]` | **Writer Profile** | Browse an author's bio, post/comment stats, and published articles |
| `/login` & `/register` | **Auth Screens** | Sign in (with 1-click demo fill) or create a new writer account |
| `/api-docs` | **REST API Docs** | Inspect active DB driver via `/api/health` and run live `GET` tests |

---

## 🏗️ Architecture & Database

Inkwell automatically picks the right database backend based on your environment—zero code changes needed between local development and Vercel:

```mermaid
flowchart LR
    UI["Browser UI (React 19 / Next.js App Router)"] --> API["RESTful Route Handlers (/api/*)"]
    API --> Auth["Auth & Ownership Layer (scrypt + HMAC-SHA256)"]
    API --> Adapter["Dual DB Adapter (src/lib/db.ts)"]
    Adapter -- "Local Dev (no DATABASE_URL)" --> SQLite[("node:sqlite (./data/blog.db)")]
    Adapter -- "Vercel / Production (DATABASE_URL set)" --> Postgres[("PostgreSQL (pg Pool)")]
```

<details>
<summary><strong>📊 Database Schema Overview (4 Tables — Auto-Initialized on First Request)</strong></summary>

1. **`users`** — `id`, `name`, `username`, `email`, `password_hash`, `bio`, `avatar_color`, `created_at`
2. **`posts`** — `id`, `author_id` *(FK → users)*, `title`, `slug`, `excerpt`, `content`, `category`, `tags`, `cover_theme`, `published`, `created_at`, `updated_at`
3. **`comments`** — `id`, `post_id` *(FK → posts)*, `author_id` *(FK → users)*, `parent_id` *(FK → comments)*, `body`, `created_at`, `updated_at`
4. **`subscribers`** — `id`, `email`, `created_at`

</details>

---

## 🔌 RESTful API Reference

All endpoints accept and return JSON. Protected endpoints work seamlessly with browser cookies or `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Check API health, `storageMode`, and `jwtConfigured` |
| `POST` | `/api/auth/register` | Public | Register user, hash password, return user + token & cookie |
| `POST` | `/api/auth/login` | Public | Authenticate via email or username |
| `POST` | `/api/auth/logout` | Session | Clear session cookie |
| `GET` / `PATCH` | `/api/auth/me` | Auth | Get or update current user's name, bio, and avatar color |
| `GET` | `/api/posts` | Public / Auth | List posts (`?q=`, `?category=`, `?tag=`, `?sort=`, `?page=`, `?mine=1`) |
| `POST` | `/api/posts` | Auth | Create a published post or draft |
| `GET` | `/api/posts/:id` | Public | Fetch post by ID or slug with nested comments |
| `PATCH` / `PUT` | `/api/posts/:id` | Post Owner | Update post fields or toggle published status |
| `DELETE` | `/api/posts/:id` | Post Owner | Delete post and cascade its comments |
| `GET` / `POST` | `/api/posts/:id/comments` | Public / Auth | List threaded comments or add a comment / reply |
| `PATCH` / `DELETE` | `/api/comments/:id` | Author / Owner | Edit own comment or delete comment |
| `POST` | `/api/newsletter` | Public | Subscribe an email to the weekly editorial digest |

<details>
<summary><strong>🧪 Example API Requests (cURL)</strong></summary>

```bash
# 1. Check health & database driver
curl https://blog-platform-nine-xi.vercel.app/api/health

# 2. Sign in and copy the returned JWT token
curl -X POST https://blog-platform-nine-xi.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"identifier":"demo@inkwell.dev","password":"password123"}'

# 3. Create a post using Bearer token
curl -X POST https://blog-platform-nine-xi.vercel.app/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"title":"Hello Inkwell","category":"Engineering","tags":["nextjs","api"],"content":"# First Post\n\nBuilt with REST APIs!"}'
```

</details>

---

## 📁 Project Structure

<details>
<summary><strong>Click to expand directory layout</strong></summary>

```text
blog_platform/
├── .env.example                    # Environment variable template for Vercel/production
├── next.config.ts                  # External server packages config (pg, node:sqlite)
├── package.json
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── auth/               # register, login, logout, me
    │   │   ├── comments/[id]/      # PATCH & DELETE comment
    │   │   ├── health/             # GET /api/health
    │   │   ├── newsletter/         # POST /api/newsletter
    │   │   └── posts/              # GET/POST posts, GET/PATCH/DELETE [id], comments
    │   ├── api-docs/page.tsx       # Interactive REST API docs & live tester
    │   ├── authors/[username]/     # Writer profile page
    │   ├── dashboard/page.tsx      # Author dashboard & profile editor
    │   ├── explore/page.tsx        # Search, category/tag filter & sort page
    │   ├── login/ & register/      # Auth pages
    │   ├── posts/[id]/             # Article view & edit page
    │   ├── write/page.tsx          # Markdown story composer
    │   ├── globals.css             # Emerald editorial theme tokens
    │   ├── layout.tsx              # Root layout, Navbar & 4-column footer
    │   └── page.tsx                # Multi-section home portal
    ├── components/
    │   ├── AuthProvider.tsx        # Client auth state context
    │   ├── CommentSection.tsx      # Threaded comment composer, replies, edit & delete
    │   ├── CoverBanner.tsx         # Custom emerald SVG covers & hero illustration
    │   ├── MarkdownView.tsx        # XSS-safe Markdown renderer
    │   ├── Navbar.tsx              # Sticky nav with Categories dropdown & search
    │   ├── NewsletterBanner.tsx    # Weekly Editorial Digest signup
    │   ├── PostActions.tsx         # Owner Edit/Delete bar with confirmation
    │   ├── PostCard.tsx            # Featured & grid article cards
    │   └── PostEditor.tsx          # Markdown editor with Write/Preview & palette picker
    └── lib/
        ├── auth.ts                 # HMAC-SHA256 tokens & cookie/Bearer extraction
        ├── comments.ts             # Flat query + O(n) comment tree builder
        ├── db.ts                   # Dual SQLite / PostgreSQL adapter & auto-seeder
        ├── posts.ts                # Post CRUD, home portal, author profile queries
        ├── types.ts                # Shared TypeScript interfaces
        └── validation.ts           # Categories, themes, slugify, tag & email helpers
```

</details>

---

## 🚀 Deploy to Vercel

Local SQLite files are ephemeral in serverless environments. Follow these 3 steps for durable production hosting on **Vercel**:

1. **Create a PostgreSQL database** (using [Vercel Postgres](https://vercel.com/storage/postgres), [Neon](https://neon.tech/), or [Supabase](https://supabase.com/)) and copy its connection string.
2. **Import this GitHub repository** (`ashwinsiva007/blog_platform`) in your [Vercel Dashboard](https://vercel.com/new).
3. **Add Environment Variables** in **Project Settings → Environment Variables** (matching `.env.example`):
   - `JWT_SECRET` — a strong random secret string (at least 16 characters)
   - `DATABASE_URL` — your PostgreSQL connection string (`postgresql://...`)
4. Click **Deploy**. On the first request, Inkwell automatically connects via `pg`, creates all tables, and seeds starter stories.
