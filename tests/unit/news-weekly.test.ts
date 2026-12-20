import { describe, expect, it } from "vitest";
import { buildWeeks, byImportance, items, weekEnd, weekStart, type NewsItem } from "../../src/lib/security-news";
import { newsFeed, weeklyFeed, itemHtml } from "../../src/lib/news-feed";

const item = (id: string, date: string, severity: NewsItem["severity"], tags: string[] = []): NewsItem => ({
  id,
  date,
  title: `title ${id}`,
  summary: "summary",
  category: "vuln",
  severity,
  tags,
  cves: [],
  terms: [],
  sources: [{ name: "Example", url: "https://example.com/a?b=1&c=2" }],
});

describe("weeks", () => {
  it("runs Monday to Sunday", () => {
    expect(weekStart("2026-12-14")).toBe("2026-12-14"); // Monday
    expect(weekStart("2026-12-17")).toBe("2026-12-14");
    expect(weekStart("2026-12-20")).toBe("2026-12-14"); // Sunday
    expect(weekStart("2026-12-21")).toBe("2026-12-21");
    expect(weekStart("2027-01-01")).toBe("2026-12-28");
    expect(weekEnd("2026-12-14")).toBe("2026-12-20");
  });

  it("orders by severity, then exploited, then newest", () => {
    const list = [
      item("a", "2026-12-15", "high"),
      item("b", "2026-12-14", "critical"),
      item("c", "2026-12-16", "high", ["kev"]),
      item("d", "2026-12-17", "high"),
    ].sort(byImportance);
    expect(list.map((x) => x.id)).toEqual(["b", "c", "d", "a"]);
  });

  it("picks critical and high items as the main news, at least 3", () => {
    const its = [
      item("m1", "2026-12-16", "medium"),
      item("h1", "2026-12-15", "high"),
      item("i1", "2026-12-14", "info"),
      item("m2", "2026-12-14", "medium"),
      item("x", "2026-12-08", "critical"),
    ];
    const [w, prev] = buildWeeks(its, "2026-12-16");
    expect(w.id).toBe("2026-12-14");
    expect(w.partial).toBe(true);
    expect(w.top.map((x) => x.id)).toEqual(["h1", "m1", "m2"]);
    expect(w.rest.map((x) => x.id)).toEqual(["i1"]);
    expect(prev.partial).toBe(false);
  });

  it("covers every item of the real data exactly once", () => {
    const ws = buildWeeks();
    const ids = ws.flatMap((w) => [...w.top, ...w.rest].map((x) => x.id));
    expect(ids.sort()).toEqual(items.map((x) => x.id).sort());
    for (const w of ws) expect(w.top.length).toBeLessThanOrEqual(8);
  });
});

describe("feeds", () => {
  it("escapes text and links", () => {
    const html = itemHtml({ ...item("a", "2026-12-14", "high"), summary: "<script>&" });
    expect(html).toContain("&lt;script&gt;&amp;");
    expect(html).toContain('href="https://example.com/a?b=1&amp;c=2"');
  });

  it("writes Atom with one entry per item and per finished week", () => {
    const its = [item("a", "2026-12-14", "high"), item("b", "2026-12-08", "critical")];
    const news = newsFeed(its, "/security-news/feed.xml", "/security-news/");
    expect(news.match(/<entry>/g)).toHaveLength(2);
    expect(news).toContain('<link href="https://910.jp/security-news/#a"');
    const weekly = weeklyFeed(
      buildWeeks(its, "2026-12-14"),
      "/security-news/weekly/feed.xml",
      "/security-news/weekly/",
    );
    expect(weekly.match(/<entry>/g)).toHaveLength(1); // the week of 12/14 is not over
    expect(weekly).toContain("/security-news/weekly/2026-12-07/");
  });
});
