import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { validate } from "../../scripts/sync-security-news.mjs";
import { items, terms, termGroup, fmtDay, itemsForTerm } from "../../src/lib/security-news";

const read = (f: string) => JSON.parse(readFileSync(`src/data/security-news/${f}`, "utf8"));

describe("security news data", () => {
  it("passes the sync checks", () => {
    expect(validate(read("news.json"), read("glossary.json"))).toEqual([]);
  });

  it("lists news newest first", () => {
    const dates = items.map((it) => it.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("links every term used by a news item", () => {
    for (const t of terms) expect(Array.isArray(itemsForTerm(t.id))).toBe(true);
    expect(terms.some((t) => itemsForTerm(t.id).length > 0)).toBe(true);
  });
});

describe("validate", () => {
  it("rejects unknown terms and non-https sources", () => {
    const news = {
      categories: [{ id: "vuln", label: "脆弱性" }],
      tags: [],
      items: [
        {
          id: "a",
          date: "2026-12-01",
          title: "t",
          summary: "s",
          category: "vuln",
          severity: "high",
          terms: ["nope"],
          sources: [{ name: "x", url: "javascript:alert(1)" }],
        },
      ],
    };
    const errors = validate(news, { terms: [] });
    expect(errors.some((e: string) => e.includes("unknown term nope"))).toBe(true);
    expect(errors.some((e: string) => e.includes("https"))).toBe(true);
  });
});

describe("helpers", () => {
  it("groups terms by kana row or letter", () => {
    expect(termGroup({ id: "x", term: "x", kana: "えーぴーてぃー", definition: "", related: [] })).toBe("あ");
    expect(termGroup({ id: "x", term: "x", kana: "ぜろでい", definition: "", related: [] })).toBe("さ");
    expect(termGroup({ id: "x", term: "x", kana: "ん", definition: "", related: [] })).not.toBe("わ");
  });

  it("formats a JST day with its weekday", () => {
    expect(fmtDay("2026-12-09")).toBe("12/9 (水)");
  });
});

describe("term graph", () => {
  it("joins known terms only, once per pair", async () => {
    const { graph } = await import("../../src/lib/term-graph");
    const ids = new Set(terms.map((t) => t.id));
    expect(graph.nodes.map((n) => n.id).sort()).toEqual([...ids].sort());
    const seen = new Set<string>();
    for (const e of graph.edges) {
      expect(ids.has(e.source) && ids.has(e.target)).toBe(true);
      expect(e.source < e.target).toBe(true);
      expect(e.related || e.weight > 0).toBe(true);
      const k = `${e.source} ${e.target}`;
      expect(seen.has(k)).toBe(false);
      seen.add(k);
    }
  });

  it("lays every term out inside the unit square", async () => {
    const { graph } = await import("../../src/lib/term-graph");
    for (const n of graph.nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0);
      expect(n.x).toBeLessThanOrEqual(1);
      expect(n.y).toBeGreaterThanOrEqual(0);
      expect(n.y).toBeLessThanOrEqual(1);
    }
  });

  it("weights an edge by the news items two terms share", async () => {
    const { buildEdges } = await import("../../src/lib/term-graph");
    const t = (id: string, related: string[] = []) => ({ id, term: id, kana: id, definition: "x", related });
    const it = (id: string, ts: string[]) => ({ id, terms: ts }) as unknown as (typeof items)[number];
    const edges = buildEdges([t("a", ["b"]), t("b"), t("c")], [it("1", ["a", "c"]), it("2", ["c", "a", "zz"])]);
    expect(edges).toEqual([
      { source: "a", target: "b", related: true, weight: 0 },
      { source: "a", target: "c", related: false, weight: 2 },
    ]);
  });
});
