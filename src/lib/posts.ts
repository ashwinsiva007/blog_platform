import crypto from "node:crypto";
import { dbAll, dbGet, dbRun } from "@/lib/db";
import type {
  AuthorSummary,
  CategorySummary,
  PostDetail,
  PostSummary,
} from "@/lib/types";
import {
  CATEGORIES,
  estimateReadingTime,
  makeExcerpt,
  normalizeCategory,
  normalizeCoverTheme,
  parseTagsInput,
  slugify,
} from "@/lib/validation";

interface RawPostRow {
  id: string;
  author_id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string;
  cover_theme: string;
  published: number;
  created_at: string;
  updated_at: string;
  comment_count: number | string;
  author_name: string;
  author_username: string;
  author_avatar_color: string;
  author_bio?: string;
  author_created_at?: string;
}

function parseStoredTags(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function mapSummary(row: RawPostRow): PostSummary {
  return {
    id: row.id,
    author_id: row.author_id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    category: row.category || "Engineering",
    tags: parseStoredTags(row.tags),
    cover_theme: normalizeCoverTheme(row.cover_theme),
    published: Number(row.published) === 1,
    created_at: row.created_at,
    updated_at: row.updated_at,
    reading_time_minutes: estimateReadingTime(row.content),
    comment_count: Number(row.comment_count ?? 0),
    author: {
      id: row.author_id,
      name: row.author_name,
      username: row.author_username,
      avatar_color: row.author_avatar_color,
    },
  };
}

function mapDetail(row: RawPostRow): PostDetail {
  return {
    ...mapSummary(row),
    content: row.content,
    author: {
      id: row.author_id,
      name: row.author_name,
      username: row.author_username,
      bio: row.author_bio ?? "",
      avatar_color: row.author_avatar_color,
      created_at: row.author_created_at ?? row.created_at,
    },
  };
}

export async function listPosts(options: {
  query?: string;
  tag?: string;
  category?: string;
  authorUsername?: string;
  authorId?: string;
  mineOnlyUserId?: string;
  sort?: "latest" | "popular";
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(1, options.limit ?? 12));
  const query = options.query?.trim().toLowerCase() ?? "";
  const tagFilter = options.tag?.trim().toLowerCase() ?? "";
  const categoryFilter = options.category?.trim().toLowerCase() ?? "";
  const authorUsernameFilter = options.authorUsername?.trim().toLowerCase() ?? "";

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (options.mineOnlyUserId) {
    conditions.push("p.author_id = ?");
    params.push(options.mineOnlyUserId);
  } else {
    conditions.push("p.published = 1");
    if (options.authorId) {
      conditions.push("p.author_id = ?");
      params.push(options.authorId);
    }
    if (authorUsernameFilter) {
      conditions.push("LOWER(u.username) = ?");
      params.push(authorUsernameFilter);
    }
  }

  if (categoryFilter) {
    conditions.push("LOWER(p.category) = ?");
    params.push(categoryFilter);
  }

  if (query) {
    conditions.push(
      "(LOWER(p.title) LIKE ? OR LOWER(p.excerpt) LIKE ? OR LOWER(p.content) LIKE ? OR LOWER(u.name) LIKE ? OR LOWER(p.category) LIKE ?)"
    );
    const pattern = `%${query}%`;
    params.push(pattern, pattern, pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const orderBy =
    options.sort === "popular"
      ? "ORDER BY comment_count DESC, p.created_at DESC"
      : "ORDER BY p.created_at DESC";

  const rows = await dbAll<RawPostRow>(
    `SELECT
      p.id, p.author_id, p.title, p.slug, p.excerpt, p.content, p.category, p.tags,
      p.cover_theme, p.published, p.created_at, p.updated_at,
      u.name AS author_name, u.username AS author_username, u.avatar_color AS author_avatar_color,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count
    FROM posts p
    JOIN users u ON u.id = p.author_id
    ${whereClause}
    ${orderBy}`,
    params
  );

  const tagCounts = new Map<string, number>();
  for (const row of rows) {
    for (const t of parseStoredTags(row.tags)) {
      tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1);
    }
  }

  const filtered = tagFilter
    ? rows.filter((row) => parseStoredTags(row.tags).includes(tagFilter))
    : rows;

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const paged = filtered.slice(start, start + limit).map(mapSummary);

  const popularTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));

  return {
    posts: paged,
    total,
    page: safePage,
    limit,
    totalPages,
    tags: popularTags,
  };
}

export async function getHomePortalData() {
  const [allRes, authorsRows] = await Promise.all([
    listPosts({ limit: 50, sort: "latest" }),
    dbAll<{
      id: string;
      name: string;
      username: string;
      bio: string;
      avatar_color: string;
      created_at: string;
      post_count: number | string;
      comment_count: number | string;
    }>(
      `SELECT
        u.id, u.name, u.username, u.bio, u.avatar_color, u.created_at,
        (SELECT COUNT(*) FROM posts p WHERE p.author_id = u.id AND p.published = 1) AS post_count,
        (SELECT COUNT(*) FROM comments c WHERE c.author_id = u.id) AS comment_count
      FROM users u
      ORDER BY post_count DESC, u.created_at ASC`
    ),
  ]);

  const allPosts = allRes.posts;
  const featured = [...allPosts]
    .sort((a, b) => b.comment_count - a.comment_count || b.created_at.localeCompare(a.created_at))
    .slice(0, 3);

  const latest = allPosts.slice(0, 6);

  const categoryCountMap = new Map<string, number>();
  for (const post of allPosts) {
    categoryCountMap.set(post.category, (categoryCountMap.get(post.category) ?? 0) + 1);
  }

  const categories: CategorySummary[] = CATEGORIES.map((c) => ({
    name: c.name,
    description: c.description,
    count: categoryCountMap.get(c.name) ?? 0,
  }));

  const authors: AuthorSummary[] = authorsRows.map((row) => ({
    id: row.id,
    name: row.name,
    username: row.username,
    bio: row.bio,
    avatar_color: row.avatar_color,
    created_at: row.created_at,
    post_count: Number(row.post_count ?? 0),
    comment_count: Number(row.comment_count ?? 0),
  }));

  return {
    featured,
    latest,
    categories,
    authors: authors.slice(0, 4),
    tags: allRes.tags,
    stats: {
      totalPosts: allRes.total,
      totalWriters: authors.length,
      totalCategories: categories.filter((c) => c.count > 0).length || categories.length,
    },
  };
}

export async function getAuthorProfileByUsername(username: string) {
  const row = await dbGet<{
    id: string;
    name: string;
    username: string;
    bio: string;
    avatar_color: string;
    created_at: string;
    post_count: number | string;
    comment_count: number | string;
  }>(
    `SELECT
      u.id, u.name, u.username, u.bio, u.avatar_color, u.created_at,
      (SELECT COUNT(*) FROM posts p WHERE p.author_id = u.id AND p.published = 1) AS post_count,
      (SELECT COUNT(*) FROM comments c WHERE c.author_id = u.id) AS comment_count
    FROM users u
    WHERE LOWER(u.username) = ?`,
    [username.toLowerCase()]
  );

  if (!row) return null;
  const postsRes = await listPosts({ authorId: row.id, limit: 30 });
  return {
    author: {
      id: row.id,
      name: row.name,
      username: row.username,
      bio: row.bio,
      avatar_color: row.avatar_color,
      created_at: row.created_at,
      post_count: Number(row.post_count ?? 0),
      comment_count: Number(row.comment_count ?? 0),
    } satisfies AuthorSummary,
    posts: postsRes.posts,
  };
}

export async function getPostByIdOrSlug(
  idOrSlug: string,
  viewerUserId?: string | null
): Promise<PostDetail | null> {
  const row = await dbGet<RawPostRow>(
    `SELECT
      p.id, p.author_id, p.title, p.slug, p.excerpt, p.content, p.category, p.tags,
      p.cover_theme, p.published, p.created_at, p.updated_at,
      u.name AS author_name, u.username AS author_username,
      u.avatar_color AS author_avatar_color, u.bio AS author_bio, u.created_at AS author_created_at,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count
    FROM posts p
    JOIN users u ON u.id = p.author_id
    WHERE p.id = ? OR p.slug = ?`,
    [idOrSlug, idOrSlug]
  );

  if (!row) return null;
  if (Number(row.published) !== 1 && row.author_id !== viewerUserId) {
    return null;
  }
  return mapDetail(row);
}

async function ensureUniqueSlug(baseTitle: string, excludePostId?: string): Promise<string> {
  const base = slugify(baseTitle) || `post-${crypto.randomBytes(3).toString("hex")}`;
  let candidate = base;
  let counter = 2;

  while (true) {
    const existing = await dbGet<{ id: string }>(
      "SELECT id FROM posts WHERE slug = ?",
      [candidate]
    );
    if (!existing || (excludePostId && existing.id === excludePostId)) {
      return candidate;
    }
    candidate = `${base}-${counter}`;
    counter += 1;
    if (counter > 20) {
      return `${base}-${crypto.randomBytes(3).toString("hex")}`;
    }
  }
}

export async function createPost(input: {
  authorId: string;
  title: string;
  content: string;
  excerpt?: string;
  category?: string;
  tags?: unknown;
  coverTheme?: string;
  published?: boolean;
}): Promise<PostDetail> {
  const id = crypto.randomUUID();
  const title = input.title.trim();
  const content = input.content.trim();
  const slug = await ensureUniqueSlug(title);
  const excerpt = makeExcerpt(content, input.excerpt);
  const category = normalizeCategory(input.category);
  const tags = parseTagsInput(input.tags);
  const coverTheme = normalizeCoverTheme(input.coverTheme);
  const publishedInt = input.published === false ? 0 : 1;
  const now = new Date().toISOString();

  await dbRun(
    `INSERT INTO posts (id, author_id, title, slug, excerpt, content, category, tags, cover_theme, published, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.authorId,
      title,
      slug,
      excerpt,
      content,
      category,
      JSON.stringify(tags),
      coverTheme,
      publishedInt,
      now,
      now,
    ]
  );

  const created = await getPostByIdOrSlug(id, input.authorId);
  if (!created) throw new Error("Failed to load created post");
  return created;
}

export async function updatePost(
  idOrSlug: string,
  userId: string,
  input: {
    title?: string;
    content?: string;
    excerpt?: string;
    category?: string;
    tags?: unknown;
    coverTheme?: string;
    published?: boolean;
  }
): Promise<{ post?: PostDetail; error?: "not_found" | "forbidden" }> {
  const existing = await dbGet<{
    id: string;
    author_id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    category: string;
    tags: string;
    cover_theme: string;
    published: number;
  }>(
    "SELECT id, author_id, title, slug, excerpt, content, category, tags, cover_theme, published FROM posts WHERE id = ? OR slug = ?",
    [idOrSlug, idOrSlug]
  );

  if (!existing) return { error: "not_found" };
  if (existing.author_id !== userId) return { error: "forbidden" };

  const title = input.title !== undefined ? input.title.trim() : existing.title;
  const content = input.content !== undefined ? input.content.trim() : existing.content;
  const slug =
    input.title !== undefined && title !== existing.title
      ? await ensureUniqueSlug(title, existing.id)
      : existing.slug;
  const excerpt =
    input.excerpt !== undefined
      ? makeExcerpt(content, input.excerpt)
      : input.content !== undefined
      ? makeExcerpt(content)
      : existing.excerpt;
  const category =
    input.category !== undefined
      ? normalizeCategory(input.category)
      : existing.category || "Engineering";
  const tags =
    input.tags !== undefined ? parseTagsInput(input.tags) : parseStoredTags(existing.tags);
  const coverTheme = input.coverTheme
    ? normalizeCoverTheme(input.coverTheme)
    : normalizeCoverTheme(existing.cover_theme);
  const publishedInt =
    input.published !== undefined ? (input.published ? 1 : 0) : existing.published;
  const updatedAt = new Date().toISOString();

  await dbRun(
    `UPDATE posts
     SET title = ?, slug = ?, excerpt = ?, content = ?, category = ?, tags = ?, cover_theme = ?, published = ?, updated_at = ?
     WHERE id = ?`,
    [
      title,
      slug,
      excerpt,
      content,
      category,
      JSON.stringify(tags),
      coverTheme,
      publishedInt,
      updatedAt,
      existing.id,
    ]
  );

  const updated = await getPostByIdOrSlug(existing.id, userId);
  return { post: updated ?? undefined };
}

export async function deletePost(
  idOrSlug: string,
  userId: string
): Promise<{ ok: boolean; error?: "not_found" | "forbidden" }> {
  const existing = await dbGet<{ id: string; author_id: string }>(
    "SELECT id, author_id FROM posts WHERE id = ? OR slug = ?",
    [idOrSlug, idOrSlug]
  );
  if (!existing) return { ok: false, error: "not_found" };
  if (existing.author_id !== userId) return { ok: false, error: "forbidden" };

  await dbRun("DELETE FROM posts WHERE id = ?", [existing.id]);
  return { ok: true };
}
