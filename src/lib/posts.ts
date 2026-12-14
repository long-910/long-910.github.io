import { getCollection, type CollectionEntry } from "astro:content";
import { localUrl } from "./remote-assets.mjs";

export type Post = CollectionEntry<"posts">;

export async function getPosts(): Promise<Post[]> {
  const all = await getCollection("posts", ({ data }) => data.published !== false && data.hidden !== true);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const postUrl = (p: Post) => `/posts/${p.id}/`;

/** Same slug rules as jekyll-archives (Jekyll `slugify` default mode). */
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}._~!$&'()+,;=@]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export const tagUrl = (t: string) => `/tags/${slugify(t)}/`;
export const categoryUrl = (c: string) => `/categories/${slugify(c)}/`;

// ---------- visual theme per post (used for generated covers) ----------

export type Theme = { key: string; label: string; from: string; to: string; ink: string; accent: string };

const THEMES: Record<string, Theme> = {
  ai: { key: "ai", label: "AI × DEV", from: "#f97316", to: "#db2777", ink: "#ffffff", accent: "#fde68a" },
  security: { key: "security", label: "SECURITY", from: "#0b0f14", to: "#14532d", ink: "#d1fae5", accent: "#9fef00" },
  tools: { key: "tools", label: "DEV TOOLS", from: "#1e3a8a", to: "#0891b2", ink: "#ffffff", accent: "#a5f3fc" },
  embedded: {
    key: "embedded",
    label: "LINUX / EMBEDDED",
    from: "#334155",
    to: "#64748b",
    ink: "#ffffff",
    accent: "#e2e8f0",
  },
  life: { key: "life", label: "BLOG", from: "#7c3aed", to: "#c026d3", ink: "#ffffff", accent: "#f5d0fe" },
};

const RULES: [string, string[]][] = [
  [
    "security",
    [
      "security",
      "pentest",
      "pentesting",
      "owasp",
      "cve",
      "redteam",
      "soc",
      "hashcat",
      "johntheripper",
      "sqlmap",
      "password",
      "zerotrust",
      "cybersecurity",
      "ethical-hacking",
      "脆弱性",
      "promptinjection",
      "kalilinux",
      "parrotos",
      "privacy",
      "flipper",
      "binary",
      "reporting",
    ],
  ],
  [
    "ai",
    [
      "ai",
      "claude",
      "claudecode",
      "llm",
      "localllm",
      "lmstudio",
      "mcp",
      "cursor",
      "codex",
      "gemini",
      "anthropic",
      "aiagent",
      "aieditor",
      "githubcopilot",
      "vibecoding",
      "生成ai",
      "画像生成",
      "opencode",
      "trae",
      "agentteams",
      "backgroundagents",
      "コード生成",
      "gguf",
    ],
  ],
  [
    "embedded",
    ["linux", "ubuntu", "c", "hardware", "ssh", "wsl", "unix", "virtualization", "utm", "3dprinter", "openscad"],
  ],
  ["life", ["cafe", "photo", "motivation", "blog", "profile", "uses"]],
];

export function themeOf(p: Post): Theme {
  const tags = p.data.tags.map((t) => t.toLowerCase());
  const cats = p.data.categories.map((c) => c.toLowerCase());
  for (const [key, words] of RULES) {
    if (tags.some((t) => words.includes(t))) return THEMES[key];
  }
  if (cats.includes("blog") || cats.includes("cafe")) return THEMES.life;
  if (cats.includes("linux")) return THEMES.embedded;
  return THEMES.tools;
}

// ---------- text helpers ----------

export function plainText(md: string | undefined): string {
  if (!md) return "";
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^この記事は\[?Zenn\]?.*でも公開しています。?\s*$/gm, " ")
    .replace(/^:::.*$/gm, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*([-*_])\1{2,}\s*$/gm, " ")
    .replace(/^\s*[-*+>|]\s?/gm, "")
    .replace(/[`*_~]/g, "")
    .replace(/\{:[^}]*\}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function excerpt(p: Post, len = 120): string {
  if (p.data.description) return p.data.description;
  const t = plainText(p.body);
  return t.length > len ? `${t.slice(0, len)}…` : t;
}

/** Rough reading time: ~500 Japanese chars or ~200 English words per minute. */
export function readingMinutes(p: Post): number {
  const t = plainText(p.body);
  const cjk = (t.match(/[\u3000-\u9fff\uff00-\uffef]/g) || []).length;
  const words = t
    .replace(/[\u3000-\u9fff\uff00-\uffef]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(cjk / 500 + words / 200));
}

/** Specific (non-generic) cover image for a post, if it has one. */
export function customImage(p: Post): { src: string; alt: string } | null {
  const img = p.data.image;
  if (!img) return null;
  const path = typeof img === "string" ? img : img.path;
  const alt = typeof img === "string" ? p.data.title : ((img.alt as string | undefined) ?? p.data.title);
  if (!path || /logo-only\.svg$/.test(path)) return null;
  if (/^(https?:)?\/\//.test(path) || path.startsWith("/")) return { src: localUrl(path), alt };
  const base = p.data.mediaSubpath ?? "";
  return { src: `${base.replace(/\/$/, "")}/${path}`, alt };
}

const JST = "Asia/Tokyo";
export function fmtDate(d: Date, style: "dot" | "iso" | "md" = "dot"): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: JST,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
  if (style === "iso") return parts;
  if (style === "md") return parts.slice(5).replace("-", ".");
  return parts.replaceAll("-", ".");
}
/**
 * Whole years between `from` and `now` (0 if `from` is less than a year ago).
 * Used for the "this post is old" notice on post pages.
 */
export function yearsSince(from: Date, now: Date = new Date()): number {
  let years = now.getUTCFullYear() - from.getUTCFullYear();
  const anniversary = new Date(from);
  anniversary.setUTCFullYear(from.getUTCFullYear() + years);
  if (anniversary > now) years--;
  return Math.max(0, years);
}

/**
 * Age in whole years of a post's content, for the outdated-content notice: counted from
 * `last_modified_at` when the front matter sets it, else from the publication date. Git's
 * last commit date is not used: the Zenn sync rewrites files without changing their content.
 * `evergreen: true` in the front matter turns the notice off.
 */
export function staleYears(p: Post, now: Date = new Date()): number {
  if (p.data.evergreen) return 0;
  return yearsSince(p.data.last_modified_at ?? p.data.date, now);
}
export const yearOf = (d: Date) =>
  Number(new Intl.DateTimeFormat("en-CA", { timeZone: JST, year: "numeric" }).format(d));

export function countBy(values: string[]): { name: string; count: number }[] {
  const map = new Map<string, { name: string; count: number }>();
  for (const v of values) {
    const k = slugify(v);
    const e = map.get(k) ?? { name: v, count: 0 };
    e.count++;
    map.set(k, e);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
