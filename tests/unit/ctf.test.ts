import { describe, expect, it } from "vitest";
import { GENRES, PLATFORMS, STARTERS } from "../../src/data/ctf";
import { termById } from "../../src/lib/security-news";

const genreIds = new Set(GENRES.map((g) => g.id));
const platformIds = new Set(PLATFORMS.map((p) => p.id));

describe("ctf roadmap data", () => {
  it("links only glossary terms that exist", () => {
    for (const g of GENRES) for (const id of g.terms) expect(termById(id), `${g.id}: ${id}`).toBeDefined();
  });

  it("names only known practice platforms", () => {
    for (const g of GENRES) for (const id of g.practice) expect(platformIds.has(id), `${g.id}: ${id}`).toBe(true);
  });

  it("uses https links and known genres", () => {
    for (const p of PLATFORMS) {
      expect(new URL(p.url).protocol).toBe("https:");
      for (const id of Object.keys(p.covers)) expect(genreIds.has(id as never), `${p.id}: ${id}`).toBe(true);
    }
    for (const s of STARTERS) for (const id of s.to) expect(genreIds.has(id)).toBe(true);
  });

  it("has unique ids", () => {
    expect(genreIds.size).toBe(GENRES.length);
    expect(platformIds.size).toBe(PLATFORMS.length);
  });
});
