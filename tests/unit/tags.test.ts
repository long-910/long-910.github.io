import { describe, expect, it } from "vitest";
import { normalizeTag, normalizeTags, tagRedirects, TAG_ALIASES } from "../../src/lib/tags.mjs";
import { slugify } from "../../src/lib/posts";

describe("normalizeTag", () => {
  it("lowercases ASCII tags", () => {
    expect(normalizeTag("AI")).toBe("ai");
    expect(normalizeTag("Linux")).toBe("linux");
    expect(normalizeTag(" SSH ")).toBe("ssh");
  });

  it("keeps tags with Japanese text as written", () => {
    expect(normalizeTag("生成AI")).toBe("生成AI");
  });

  it("merges aliases", () => {
    expect(normalizeTag("githubactions")).toBe("github-actions");
    expect(normalizeTag("GitHubActions")).toBe("github-actions");
    expect(normalizeTag("開発効率化")).toBe("効率化");
  });

  it("removes duplicates after normalizing", () => {
    expect(normalizeTags(["AI", "ai", "mac", "macos"])).toEqual(["ai", "macos"]);
  });
});

describe("tag aliases", () => {
  it("never point to another alias", () => {
    for (const to of Object.values(TAG_ALIASES)) expect(TAG_ALIASES[to]).toBeUndefined();
  });

  it("redirect old tag pages to the new ones", () => {
    const r = tagRedirects();
    expect(r["/tags/githubactions/"]).toBe("/tags/github-actions/");
    expect(r["/tags/開発効率化/"]).toBe("/tags/効率化/");
    for (const [from, to] of Object.entries(r)) expect(from).not.toBe(to);
  });

  it("use the same slug rules as the tag pages", () => {
    for (const [from, to] of Object.entries(TAG_ALIASES)) {
      expect(tagRedirects()[`/tags/${slugify(from)}/`]).toBe(`/tags/${slugify(to)}/`);
    }
  });
});
