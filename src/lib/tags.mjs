// Tag normalization. Posts are not edited (the Zenn sync workflow rewrites them),
// so tags are normalized when the collection is loaded.
//
// TAG_ALIASES maps a tag (lowercase) to the tag it is merged into. The old tag
// pages (/tags/<alias>/) redirect to the new ones (see astro.config.mjs).
/** @type {Record<string, string>} */
export const TAG_ALIASES = {
  githubactions: "github-actions",
  pentest: "pentesting",
  mac: "macos",
  networking: "network",
  開発効率化: "効率化",
};

/**
 * Lowercase ASCII tags (AI → ai, Linux → linux), keep Japanese tags as written (生成AI), apply aliases.
 * @param {string} tag
 * @returns {string}
 */
export function normalizeTag(tag) {
  const t = String(tag).trim();
  const key = /^[\x20-\x7e]+$/.test(t) ? t.toLowerCase() : t;
  return TAG_ALIASES[key.toLowerCase()] ?? key;
}

/**
 * @param {string[]} tags
 * @returns {string[]}
 */
export function normalizeTags(tags) {
  return [...new Set(tags.map(normalizeTag))];
}

/** Old tag URL → new tag URL, for every alias. Slugs follow slugify() in posts.ts. */
/** @returns {Record<string, string>} */
export function tagRedirects() {
  const slug = (/** @type {string} */ s) =>
    s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}._~!$&'()+,;=@]+/gu, "-")
      .replace(/^-+|-+$/g, "");
  return Object.fromEntries(
    Object.entries(TAG_ALIASES).map(([from, to]) => [`/tags/${slug(from)}/`, `/tags/${slug(to)}/`]),
  );
}
