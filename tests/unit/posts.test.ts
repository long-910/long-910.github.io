import { describe, expect, it } from "vitest";
import { slugify, plainText, fmtDate, yearOf, countBy } from "../../src/lib/posts";

describe("slugify (jekyll-archives compatible)", () => {
  it("keeps old tag URLs", () => {
    expect(slugify("GitHub Actions")).toBe("github-actions");
    expect(slugify("Claude Code")).toBe("claude-code");
    expect(slugify("C++")).toBe("c++");
    expect(slugify("生成AI")).toBe("生成ai");
    expect(slugify("  --x--  ")).toBe("x");
  });
});

describe("plainText", () => {
  it("strips Markdown, code, Zenn notes and horizontal rules", () => {
    const md = [
      "この記事はZennでも公開しています。",
      "---",
      "# 見出し",
      "本文の **強調** と [リンク](https://x.test)。",
      "```js\nconst secret = 1;\n```",
      ":::message",
      "- 箇条書き",
      ":::",
      "![画像](a.png)",
    ].join("\n");
    const t = plainText(md);
    expect(t).toBe("見出し 本文の 強調 と リンク。 箇条書き");
  });

  it("handles undefined", () => {
    expect(plainText(undefined)).toBe("");
  });
});

describe("dates are shown in Japan time", () => {
  it("rolls over at JST midnight", () => {
    const d = new Date("2025-12-31T15:30:00Z"); // 2026-01-01 00:30 JST
    expect(fmtDate(d)).toBe("2026.01.01");
    expect(fmtDate(d, "iso")).toBe("2026-01-01");
    expect(fmtDate(d, "md")).toBe("01.01");
    expect(yearOf(d)).toBe(2026);
  });
});

describe("countBy", () => {
  it("groups by slug and sorts by count", () => {
    expect(countBy(["ai", "AI", "rust", "ai"])).toEqual([
      { name: "ai", count: 3 },
      { name: "rust", count: 1 },
    ]);
  });
});
