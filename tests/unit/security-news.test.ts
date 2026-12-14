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
