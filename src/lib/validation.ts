export const COVER_THEMES = ["emerald", "sage", "pine", "mint", "teal"] as const;
export type CoverTheme = (typeof COVER_THEMES)[number];

export const CATEGORIES = [
  {
    name: "Engineering",
    description: "Software architecture, clean code, and full-stack system design.",
  },
  {
    name: "Backend & APIs",
    description: "RESTful endpoints, authentication, security boundaries, and payloads.",
  },
  {
    name: "Databases",
    description: "SQLite, PostgreSQL, schema modeling, indexing, and migrations.",
  },
  {
    name: "Frontend Craft",
    description: "React patterns, UI typography, accessibility, and interactions.",
  },
  {
    name: "Cloud & Vercel",
    description: "Serverless deployments, environment configs, and edge performance.",
  },
  {
    name: "Productivity",
    description: "Developer workflows, sustainable writing habits, and deep work.",
  },
] as const;

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

export const AVATAR_COLORS = [
  "#047857",
  "#065f46",
  "#0f766e",
  "#15803d",
  "#0d9488",
  "#166534",
] as const;

export function normalizeCategory(raw: unknown): string {
  if (typeof raw !== "string") return "Engineering";
  const match = CATEGORIES.find(
    (c) => c.name.toLowerCase() === raw.trim().toLowerCase()
  );
  return match ? match.name : "Engineering";
}

export function normalizeCoverTheme(raw: unknown): string {
  if (typeof raw !== "string") return "emerald";
  const cleaned = raw.trim().toLowerCase();
  if ((COVER_THEMES as readonly string[]).includes(cleaned)) return cleaned;
  // Backwards compatibility with earlier theme keys
  if (cleaned === "forest") return "emerald";
  if (cleaned === "terracotta") return "sage";
  if (cleaned === "ink") return "pine";
  if (cleaned === "ochre") return "mint";
  if (cleaned === "slate") return "teal";
  return "emerald";
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function parseTagsInput(raw: unknown): string[] {
  let list: string[] = [];
  if (Array.isArray(raw)) {
    list = raw.map((item) => String(item));
  } else if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) list = parsed.map((i) => String(i));
      } catch {
        list = trimmed.split(",");
      }
    } else {
      list = trimmed.split(",");
    }
  }
  const cleaned = list
    .map((tag) => tag.trim().toLowerCase().replace(/[^a-z0-9-]/g, ""))
    .filter((tag) => tag.length > 0 && tag.length <= 24);
  return Array.from(new Set(cleaned)).slice(0, 5);
}

export function estimateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function makeExcerpt(content: string, provided?: string): string {
  if (provided && provided.trim().length > 0) {
    return provided.trim().slice(0, 260);
  }
  const plain = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*`_~\[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= 180) return plain;
  return `${plain.slice(0, 177).trimEnd()}...`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9_]{3,24}$/.test(username);
}
