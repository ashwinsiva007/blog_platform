import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Pool as PgPool } from "pg";

export type StorageMode = "postgresql" | "sqlite-local" | "sqlite-tmp";

interface SqliteStatement {
  all(...params: unknown[]): Record<string, unknown>[];
  get(...params: unknown[]): Record<string, unknown> | undefined;
  run(...params: unknown[]): { changes: number | bigint };
}

interface SqliteDatabase {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatement;
}

interface DbState {
  mode: StorageMode;
  pgPool: PgPool | null;
  sqlite: SqliteDatabase | null;
  initialized: boolean;
  initPromise: Promise<void> | null;
}

const globalForDb = globalThis as unknown as { __inkwellDbState?: DbState };

function getDbState(): DbState {
  if (!globalForDb.__inkwellDbState) {
    globalForDb.__inkwellDbState = {
      mode: "sqlite-local",
      pgPool: null,
      sqlite: null,
      initialized: false,
      initPromise: null,
    };
  }
  return globalForDb.__inkwellDbState;
}

function getPostgresConnectionString(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    undefined
  );
}

function toPgPlaceholders(sql: string): string {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

async function openDatabase(): Promise<DbState> {
  const state = getDbState();
  if (state.pgPool || state.sqlite) return state;

  const pgUrl = getPostgresConnectionString();
  if (pgUrl) {
    const { Pool } = await import("pg");
    state.pgPool = new Pool({
      connectionString: pgUrl,
      ssl:
        pgUrl.includes("localhost") || pgUrl.includes("127.0.0.1")
          ? undefined
          : { rejectUnauthorized: false },
    });
    state.mode = "postgresql";
    return state;
  }

  const nodeSqlite = require("node:sqlite") as {
    DatabaseSync: new (location: string) => SqliteDatabase;
  };

  let dbPath = path.join(process.cwd(), "data", "blog.db");
  try {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const probeFile = path.join(path.dirname(dbPath), ".write-test");
    fs.writeFileSync(probeFile, "ok");
    fs.unlinkSync(probeFile);
    state.mode = "sqlite-local";
  } catch {
    dbPath = path.join("/tmp", "inkwell-blog.db");
    state.mode = "sqlite-tmp";
  }

  const db = new nodeSqlite.DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");
  state.sqlite = db;
  return state;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    bio TEXT NOT NULL DEFAULT '',
    avatar_color TEXT NOT NULL DEFAULT '#047857',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    excerpt TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Engineering',
    tags TEXT NOT NULL DEFAULT '[]',
    cover_theme TEXT NOT NULL DEFAULT 'emerald',
    published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id TEXT REFERENCES comments(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS subscribers (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_posts_author ON posts(author_id)`,
  `CREATE INDEX IF NOT EXISTS idx_posts_published_created ON posts(published, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_comments_post_created ON comments(post_id, created_at ASC)`,
];

async function runExec(state: DbState, sql: string): Promise<void> {
  if (state.pgPool) {
    await state.pgPool.query(sql);
  } else if (state.sqlite) {
    state.sqlite.exec(sql);
  }
}

export async function dbAll<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  await ensureDbReady();
  const state = getDbState();
  if (state.pgPool) {
    const result = await state.pgPool.query(toPgPlaceholders(sql), params);
    return result.rows as T[];
  }
  if (state.sqlite) {
    const stmt = state.sqlite.prepare(sql);
    return stmt.all(...(params as (string | number | null)[])) as T[];
  }
  throw new Error("Database not initialized");
}

export async function dbGet<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | null> {
  await ensureDbReady();
  const state = getDbState();
  if (state.pgPool) {
    const result = await state.pgPool.query(toPgPlaceholders(sql), params);
    return (result.rows[0] as T) ?? null;
  }
  if (state.sqlite) {
    const stmt = state.sqlite.prepare(sql);
    return (stmt.get(...(params as (string | number | null)[])) as T) ?? null;
  }
  throw new Error("Database not initialized");
}

export async function dbRun(
  sql: string,
  params: unknown[] = []
): Promise<{ rowCount: number }> {
  await ensureDbReady();
  const state = getDbState();
  if (state.pgPool) {
    const result = await state.pgPool.query(toPgPlaceholders(sql), params);
    return { rowCount: result.rowCount ?? 0 };
  }
  if (state.sqlite) {
    const stmt = state.sqlite.prepare(sql);
    const info = stmt.run(...(params as (string | number | null)[]));
    return { rowCount: Number(info.changes) };
  }
  throw new Error("Database not initialized");
}

async function seedInitialData(state: DbState): Promise<void> {
  const countSql = "SELECT COUNT(*) AS total FROM users";
  let userCount = 0;
  if (state.pgPool) {
    const res = await state.pgPool.query(countSql);
    userCount = Number(res.rows[0]?.total ?? 0);
  } else if (state.sqlite) {
    const row = state.sqlite.prepare(countSql).get() as { total?: number } | undefined;
    userCount = Number(row?.total ?? 0);
  }

  if (userCount > 0) return;

  const now = new Date();
  const hoursAgo = (h: number) =>
    new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();

  const elenaId = crypto.randomUUID();
  const marcusId = crypto.randomUUID();
  const priyaId = crypto.randomUUID();
  const danielId = crypto.randomUUID();
  const demoPass = hashPassword("password123");

  const insertUser = async (
    id: string,
    name: string,
    username: string,
    email: string,
    bio: string,
    color: string,
    createdAt: string
  ) => {
    const sql =
      "INSERT INTO users (id, name, username, email, password_hash, bio, avatar_color, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
    const params = [id, name, username, email, demoPass, bio, color, createdAt];
    if (state.pgPool) {
      await state.pgPool.query(toPgPlaceholders(sql), params);
    } else if (state.sqlite) {
      state.sqlite.prepare(sql).run(...(params as string[]));
    }
  };

  await insertUser(
    elenaId,
    "Elena Vance",
    "elenavance",
    "demo@inkwell.dev",
    "Full-stack architect writing about REST APIs, calm systems, and clean developer tools.",
    "#047857",
    hoursAgo(140)
  );
  await insertUser(
    marcusId,
    "Marcus Chen",
    "marcuschen",
    "marcus@inkwell.dev",
    "Backend engineer exploring serverless deployments, SQL indexing, and durable data layers.",
    "#0f766e",
    hoursAgo(120)
  );
  await insertUser(
    priyaId,
    "Priya Nair",
    "priyanair",
    "priya@inkwell.dev",
    "Design-minded frontend engineer focused on editorial typography, React clarity, and UX.",
    "#15803d",
    hoursAgo(100)
  );
  await insertUser(
    danielId,
    "Daniel Okafor",
    "danielokafor",
    "daniel@inkwell.dev",
    "Systems builder writing about API security, database modeling, and sustainable workflows.",
    "#065f46",
    hoursAgo(90)
  );

  const insertPost = async (
    id: string,
    authorId: string,
    title: string,
    slug: string,
    excerpt: string,
    content: string,
    category: string,
    tags: string[],
    coverTheme: string,
    createdAt: string
  ) => {
    const sql =
      "INSERT INTO posts (id, author_id, title, slug, excerpt, content, category, tags, cover_theme, published, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)";
    const params = [
      id,
      authorId,
      title,
      slug,
      excerpt,
      content,
      category,
      JSON.stringify(tags),
      coverTheme,
      createdAt,
      createdAt,
    ];
    if (state.pgPool) {
      await state.pgPool.query(toPgPlaceholders(sql), params);
    } else if (state.sqlite) {
      state.sqlite.prepare(sql).run(...(params as string[]));
    }
  };

  const p1 = crypto.randomUUID();
  const p2 = crypto.randomUUID();
  const p3 = crypto.randomUUID();
  const p4 = crypto.randomUUID();
  const p5 = crypto.randomUUID();
  const p6 = crypto.randomUUID();
  const p7 = crypto.randomUUID();
  const p8 = crypto.randomUUID();

  await insertPost(
    p1,
    elenaId,
    "Designing Calm Software & Predictable REST APIs",
    "designing-calm-software-and-predictable-rest-apis",
    "Resource naming, HTTP status semantics, and ownership boundaries that keep full-stack platforms serene and maintainable.",
    `# Designing Calm Software & Predictable REST APIs

A reliable API feels calm in the best way possible: every endpoint behaves the way a client expects without needing tribal knowledge.

## 1. Model Resources, Not Actions

Bind HTTP verbs to clear nouns:

- \`GET /api/posts\` — list and filter published articles
- \`POST /api/posts\` — create a new article (authenticated)
- \`PATCH /api/posts/:id\` — update fields on an existing article
- \`DELETE /api/posts/:id\` — remove an article and cascade its comments

## 2. Enforce Ownership at the Boundary

Authentication answers *who* is calling; authorization answers *whether they own the resource*. Returning \`401 Unauthorized\` for missing sessions and \`403 Forbidden\` when another user tries to edit your draft prevents subtle security leaks.

> Good API contracts make frontend state management dramatically simpler.`,
    "Backend & APIs",
    ["rest-api", "architecture", "backend"],
    "emerald",
    hoursAgo(8)
  );

  await insertPost(
    p2,
    marcusId,
    "From Local SQLite to Serverless Postgres on Vercel",
    "local-sqlite-to-serverless-postgres-vercel",
    "Why local file databases fail in ephemeral serverless functions—and how a thin repository adapter lets you develop locally and ship globally.",
    `# From Local SQLite to Serverless Postgres

Developing locally should take zero cloud setup, while production deployments on Vercel require durable shared storage.

## Why File-Based SQLite Needs Care on Serverless

In serverless platforms, each function invocation can run on a fresh ephemeral container. Writing to a local file works wonderfully on your laptop, yet diverges across cloud instances.

## The Dual-Driver Pattern

By isolating queries behind a parameterized wrapper:

1. **Local development** uses Node's built-in \`node:sqlite\` storing data in \`./data/blog.db\`.
2. **Vercel production** detects \`DATABASE_URL\` and switches seamlessly to a pooled PostgreSQL connection via \`pg\`.

\`\`\`ts
const pgUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
// Use PostgreSQL in production, SQLite locally
\`\`\``,
    "Cloud & Vercel",
    ["vercel", "postgres", "sqlite"],
    "teal",
    hoursAgo(16)
  );

  await insertPost(
    p3,
    danielId,
    "Building Nested Comment Threads Without Complex Queries",
    "building-nested-comment-threads-without-complex-queries",
    "How a self-referencing parent_id column and a single indexed SQL query power fast, threaded reader discussions.",
    `# Building Nested Comment Threads

Comments turn a static publication into a living conversation. You do not need recursive CTEs for every blog post to render clean replies.

## A Single Self-Referencing Column

Adding a nullable \`parent_id\` referencing \`comments(id)\` lets any comment attach to a parent thread while keeping \`ON DELETE CASCADE\` intact.

## Fetch Flat, Assemble in Memory

Fetching all comments for a post in one indexed \`ORDER BY created_at ASC\` query takes sub-millisecond time, and assembling the parent-child tree in TypeScript is \`O(n)\`:

- Top-level comments keep \`parent_id: null\`
- Replies attach cleanly to their parent's \`replies\` array
- Both comment authors and post owners can moderate threads`,
    "Databases",
    ["sql", "comments", "databases"],
    "pine",
    hoursAgo(28)
  );

  await insertPost(
    p4,
    priyaId,
    "Editorial Typography & Whitespace for Long-Form Reading",
    "editorial-typography-and-whitespace-for-long-form-reading",
    "Practical spacing scales, line-height ratios, and calm green contrast choices that keep technical readers engaged.",
    `# Editorial Typography & Whitespace

Good reading interfaces disappear behind the words. When margins, measure, and contrast work together, technical essays feel effortless to finish.

## Three Numbers That Matter

1. **Measure**: Keep article prose around 65–72 characters per line.
2. **Line height**: Aim for \`1.7\` to \`1.8\` on body paragraphs so dense explanations breathe.
3. **Color temperature**: Pair off-white botanical surfaces with deep forest ink rather than stark \`#000000\` on \`#ffffff\`.`,
    "Frontend Craft",
    ["typography", "ui", "design"],
    "mint",
    hoursAgo(42)
  );

  await insertPost(
    p5,
    elenaId,
    "Stateless Cookie Authentication vs Bearer Tokens",
    "stateless-cookie-auth-vs-bearer-tokens",
    "Supporting both HttpOnly browser cookies and API Bearer headers cleanly in one Next.js helper.",
    `# Stateless Cookie Authentication vs Bearer Tokens

Modern full-stack apps serve both interactive browsers and scripted API clients.

## Why Support Both?

- **HttpOnly cookies** protect browser sessions from XSS script access automatically.
- **Authorization: Bearer** headers make testing endpoints with \`curl\` or Postman straightforward.

By checking the \`Authorization\` header first and falling back to the signed session cookie, a single \`getCurrentUserFromRequest()\` function serves both worlds.`,
    "Backend & APIs",
    ["auth", "security", "jwt"],
    "sage",
    hoursAgo(54)
  );

  await insertPost(
    p6,
    marcusId,
    "Indexing Blog Queries for Instant Search and Tag Filtering",
    "indexing-blog-queries-for-instant-search",
    "Choosing composite indexes on (published, created_at) and foreign keys so feed pages stay fast as posts grow.",
    `# Indexing Blog Queries for Instant Search

Every blog feed runs the same core query: fetch published posts sorted newest-first, along with comment counts.

## Composite Indexes Pay Off Immediately

Creating \`idx_posts_published_created ON posts(published, created_at DESC)\` allows the query planner to scan only live stories in display order without full-table sorts.`,
    "Databases",
    ["sql", "indexing", "performance"],
    "emerald",
    hoursAgo(70)
  );

  await insertPost(
    p7,
    priyaId,
    "Designing a Distraction-Free Markdown Writing Studio",
    "designing-a-distraction-free-markdown-studio",
    "How instant Write/Preview tabs, palette swatches, and draft toggles help authors publish more consistently.",
    `# Designing a Distraction-Free Writing Studio

Writers abandon clunky CMS forms. A focused editor gives authors immediate visual confidence with zero clutter.

- Instant **Write / Preview** toggle powered by an XSS-safe Markdown renderer
- Automatic URL slug creation and excerpt generation
- One-click **Save draft** vs **Publish story** controls`,
    "Frontend Craft",
    ["markdown", "editor", "react"],
    "teal",
    hoursAgo(86)
  );

  await insertPost(
    p8,
    danielId,
    "A Sustainable Weekly Cadence for Writing Technical Essays",
    "sustainable-weekly-cadence-for-technical-essays",
    "Turning everyday debugging notes and architectural trade-offs into crisp, shareable engineering stories.",
    `# A Sustainable Weekly Cadence

The best technical posts rarely start as blank-page treatises—they start as notes from solving a real problem during the week.

## Capture While Context Is Fresh

Save a rough draft right after shipping a feature or fixing a tricky bug, then refine it over coffee with clean headings and concise code examples.`,
    "Productivity",
    ["writing", "engineering", "habits"],
    "mint",
    hoursAgo(105)
  );

  const insertComment = async (
    id: string,
    postId: string,
    authorId: string,
    parentId: string | null,
    body: string,
    createdAt: string
  ) => {
    const sql =
      "INSERT INTO comments (id, post_id, author_id, parent_id, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)";
    const params = [id, postId, authorId, parentId, body, createdAt, createdAt];
    if (state.pgPool) {
      await state.pgPool.query(toPgPlaceholders(sql), params);
    } else if (state.sqlite) {
      state.sqlite.prepare(sql).run(...(params as (string | null)[]));
    }
  };

  const c1 = crypto.randomUUID();
  const c2 = crypto.randomUUID();
  const c3 = crypto.randomUUID();
  const c4 = crypto.randomUUID();
  const c5 = crypto.randomUUID();

  await insertComment(
    c1,
    p1,
    marcusId,
    null,
    "Separating 401 vs 403 early saved us so much debugging time when building our client auth flow.",
    hoursAgo(6)
  );
  await insertComment(
    c2,
    p1,
    elenaId,
    c1,
    "Agreed—explicit status codes also make REST API testing with curl and automated checks far clearer.",
    hoursAgo(5)
  );
  await insertComment(
    c3,
    p2,
    danielId,
    null,
    "Zero-config local SQLite plus Postgres via DATABASE_URL is my favorite workflow for shipping full-stack apps to Vercel.",
    hoursAgo(12)
  );
  await insertComment(
    c4,
    p3,
    priyaId,
    null,
    "Fetching flat and building the tree in O(n) keeps the SQL readable and fast.",
    hoursAgo(20)
  );
  await insertComment(
    c5,
    p4,
    elenaId,
    null,
    "The calm green palette feels much easier on the eyes during long reading sessions.",
    hoursAgo(32)
  );
}

export async function ensureDbReady(): Promise<StorageMode> {
  const state = getDbState();
  if (state.initialized) return state.mode;

  if (!state.initPromise) {
    state.initPromise = (async () => {
      await openDatabase();
      for (const stmt of SCHEMA_STATEMENTS) {
        await runExec(state, stmt);
      }
      // Safe column migration for pre-existing databases
      try {
        await runExec(
          state,
          "ALTER TABLE posts ADD COLUMN category TEXT NOT NULL DEFAULT 'Engineering'"
        );
      } catch {
        // Column already exists
      }
      await seedInitialData(state);
      state.initialized = true;
    })().catch((err) => {
      state.initPromise = null;
      throw err;
    });
  }

  await state.initPromise;
  return state.mode;
}

export function getStorageMode(): StorageMode {
  return getDbState().mode;
}
