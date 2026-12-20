// Security news digest and glossary, synced from the private long-910/security-news
// repository by scripts/sync-security-news.mjs.
import newsData from "../data/security-news/news.json";
import glossaryData from "../data/security-news/glossary.json";

export type Severity = "critical" | "high" | "medium" | "info";

export interface NewsItem {
  id: string;
  date: string;
  title: string;
  summary: string;
  category: string;
  severity: Severity;
  tags: string[];
  cves: { id: string; cvss?: number | null }[];
  impact?: string;
  action?: string;
  terms: string[];
  sources: { name: string; url: string }[];
  unverified?: boolean;
  unverified_note?: string;
}

export interface Term {
  id: string;
  term: string;
  en?: string;
  kana: string;
  definition: string;
  related: string[];
}

interface Label {
  id: string;
  label: string;
}

const news = newsData as unknown as {
  updated: string;
  categories: Label[];
  tags: Label[];
  items: NewsItem[];
};

export const NEWS_URL = "/security-news/";
export const GLOSSARY_URL = "/security-news/glossary/";

export const updated = new Date(news.updated);
export const categories = news.categories;
export const tags = news.tags;

/** Newest first; items of the same day keep the order of the source file. */
export const items: NewsItem[] = news.items
  .map((it, i) => ({ it, i }))
  .sort((a, b) => b.it.date.localeCompare(a.it.date) || a.i - b.i)
  .map(({ it }) => ({
    ...it,
    tags: it.tags ?? [],
    cves: it.cves ?? [],
    terms: it.terms ?? [],
    sources: it.sources ?? [],
  }));

/** Glossary in Japanese reading order (kana), then by term. */
export const terms: Term[] = [...(glossaryData as unknown as { terms: Term[] }).terms]
  .map((t) => ({ ...t, related: t.related ?? [] }))
  .sort((a, b) => a.kana.localeCompare(b.kana, "ja") || a.term.localeCompare(b.term, "ja"));

const termMap = new Map(terms.map((t) => [t.id, t]));
const catMap = new Map(categories.map((c) => [c.id, c.label]));
const tagMap = new Map(tags.map((t) => [t.id, t.label]));

export const termById = (id: string) => termMap.get(id);
export const categoryLabel = (id: string) => catMap.get(id) ?? id;
export const tagLabel = (id: string) => tagMap.get(id) ?? id;

export const SEVERITIES: { id: Severity; label: string }[] = [
  { id: "critical", label: "緊急" },
  { id: "high", label: "高" },
  { id: "medium", label: "中" },
  { id: "info", label: "情報" },
];
export const severityLabel = (s: Severity) => SEVERITIES.find((x) => x.id === s)?.label ?? s;

export const termUrl = (id: string) => `${GLOSSARY_URL}#${id}`;
export const itemUrl = (id: string) => `${NEWS_URL}#${id}`;

/** Items that mention a term. */
export const itemsForTerm = (id: string) => items.filter((it) => it.terms.includes(id));

/** Heading group of a glossary term: a kana row (あ, か, …) or A–Z. */
export function termGroup(t: Term): string {
  const c = t.kana.normalize("NFKC").charAt(0);
  const rows = "あかさたなはまやらわ";
  const starts = "ぁかさたなはまやらわん";
  for (let i = 0; i < rows.length; i++) if (c >= starts[i] && c < starts[i + 1]) return rows[i];
  return c.toUpperCase();
}

/** "2026-12-09" → "12/9 (水)" */
export function fmtDay(date: string): string {
  // Noon UTC is the same calendar day in JST, so getUTCDay() is the JST weekday.
  const wd = "日月火水木金土"[new Date(`${date}T12:00:00Z`).getUTCDay()];
  const [, m, day] = date.split("-").map(Number);
  return `${m}/${day} (${wd})`;
}

export const counts = {
  items: items.length,
  terms: terms.length,
  from: items.at(-1)?.date ?? "",
  to: items[0]?.date ?? "",
};

// ===== Weekly digest (/security-news/weekly/) =====

export const WEEKLY_URL = `${NEWS_URL}weekly/`;
export const NEWS_FEED_URL = `${NEWS_URL}feed.xml`;
export const WEEKLY_FEED_URL = `${WEEKLY_URL}feed.xml`;

const SEV_RANK: Record<Severity, number> = { critical: 0, high: 1, medium: 2, info: 3 };
const exploited = (it: NewsItem) => it.tags.includes("exploited") || it.tags.includes("kev");
const day = (date: string) => new Date(`${date}T12:00:00Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Monday of the week that contains `date` ("2026-12-17" → "2026-12-14"). Weeks run Monday to Sunday (JST dates). */
export function weekStart(date: string): string {
  const d = day(date);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return iso(d);
}

/** Sunday of the week that starts on `start`. */
export function weekEnd(start: string): string {
  const d = day(start);
  d.setUTCDate(d.getUTCDate() + 6);
  return iso(d);
}

/** Most important first: severity, then exploited / KEV, then newest. */
export function byImportance(a: NewsItem, b: NewsItem): number {
  return (
    SEV_RANK[a.severity] - SEV_RANK[b.severity] ||
    Number(exploited(b)) - Number(exploited(a)) ||
    b.date.localeCompare(a.date)
  );
}

export interface Week {
  /** Monday, also the URL segment: /security-news/weekly/2026-12-14/ */
  id: string;
  start: string;
  end: string;
  items: NewsItem[];
  /** Main news of the week: critical and high items (at least 3, at most 8), most important first */
  top: NewsItem[];
  /** The rest, newest first */
  rest: NewsItem[];
  /** The week is not over yet (as of the newest news day) */
  partial: boolean;
}

const TOP_MIN = 3;
const TOP_MAX = 8;

export function buildWeeks(its: NewsItem[] = items, newest = its[0]?.date ?? ""): Week[] {
  const groups = new Map<string, NewsItem[]>();
  for (const it of its) {
    const id = weekStart(it.date);
    groups.set(id, [...(groups.get(id) ?? []), it]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([id, list]) => {
      const ranked = [...list].sort(byImportance);
      const major = ranked.filter((it) => SEV_RANK[it.severity] <= SEV_RANK.high).length;
      const top = ranked.slice(0, Math.min(TOP_MAX, Math.max(TOP_MIN, major)));
      const rest = list.filter((it) => !top.includes(it));
      const end = weekEnd(id);
      return { id, start: id, end, items: list, top, rest, partial: newest < end };
    });
}

export const weeks = buildWeeks();
export const weekUrl = (id: string) => `${WEEKLY_URL}${id}/`;
