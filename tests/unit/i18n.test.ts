import { describe, expect, it } from "vitest";
import {
  LANGS,
  NAV_LABELS,
  alternatesFor,
  basePath,
  langFromPath,
  localHref,
  localizePath,
  switchTarget,
  t,
} from "../../src/i18n";
import { EXTENSIONS, PROJECTS, TAGLINE, descOf } from "../../src/data/profile";

describe("language from the URL", () => {
  it("reads the /en/ and /zh/ prefixes and defaults to Japanese", () => {
    expect(langFromPath("/")).toBe("ja");
    expect(langFromPath("/about/")).toBe("ja");
    expect(langFromPath("/en/")).toBe("en");
    expect(langFromPath("/zh/about/")).toBe("zh");
    expect(langFromPath("/english/")).toBe("ja");
  });

  it("strips the prefix", () => {
    expect(basePath("/en/")).toBe("/");
    expect(basePath("/zh/about/")).toBe("/about/");
    expect(basePath("/posts/uv-python/")).toBe("/posts/uv-python/");
  });

  it("builds paths in each language", () => {
    expect(localizePath("/about/", "ja")).toBe("/about/");
    expect(localizePath("/about/", "en")).toBe("/en/about/");
    expect(localizePath("/en/about/", "zh")).toBe("/zh/about/");
    expect(localizePath("/", "zh")).toBe("/zh/");
  });
});

describe("language switcher", () => {
  it("keeps the page when it is translated", () => {
    expect(switchTarget("/certifications/", "zh")).toBe("/zh/certifications/");
    expect(switchTarget("/en/about/", "ja")).toBe("/about/");
  });

  it("uses ?lang= on pages with an in-page toggle", () => {
    expect(switchTarget("/extensions/", "en")).toBe("/extensions/?lang=en");
  });

  it("goes to that language's home from Japanese-only pages", () => {
    expect(switchTarget("/security-news/", "en")).toBe("/en/");
    expect(switchTarget("/posts/uv-python/", "zh")).toBe("/zh/");
    expect(switchTarget("/posts/uv-python/", "ja")).toBe("/");
  });

  it("links translated pages from translated pages only", () => {
    expect(localHref("/about/", "zh")).toBe("/zh/about/");
    expect(localHref("/privacy-policy/", "en")).toBe("/privacy-policy/?lang=en");
    expect(localHref("/archives/", "en")).toBe("/archives/");
    expect(localHref("/about/", "ja")).toBe("/about/");
  });

  it("gives hreflang alternates for translated pages only", () => {
    expect(alternatesFor("/zh/")).toEqual({ ja: "/", en: "/en/", zh: "/zh/" });
    expect(alternatesFor("/security-news/")).toBeUndefined();
  });
});

describe("translations", () => {
  it("has every UI string in every language", () => {
    const keys = Object.keys(t("ja")).sort();
    for (const l of LANGS) {
      expect(Object.keys(t(l)).sort()).toEqual(keys);
      for (const v of Object.values(t(l))) expect(v).not.toBe("");
    }
  });

  it("has Chinese navigation labels for every main page", () => {
    for (const href of ["/archives/", "/series/", "/security-news/", "/certifications/", "/about/"])
      expect(NAV_LABELS.zh[href]).toBeTruthy();
  });

  it("translates the tagline and every extension and project", () => {
    for (const l of LANGS) expect(TAGLINE[l]).toBeTruthy();
    for (const item of [...EXTENSIONS, ...PROJECTS]) {
      expect(descOf(item, "en")).not.toBe(item.desc);
      expect(descOf(item, "zh")).not.toBe(item.desc);
      expect(descOf(item, "ja")).toBe(item.desc);
    }
  });
});
