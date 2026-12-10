// External images that are downloaded at build time (by scripts/sync-static.mjs)
// and served from this site instead of being hotlinked: certification badges
// and post cover images. If a download fails the original URL is used.
import { existsSync, readFileSync } from "node:fs";

export const REMOTE_DIR = "assets/remote";
export const MANIFEST = `public/${REMOTE_DIR}/manifest.json`;

/** @type {Record<string, string> | null} */
let manifest = null;

/**
 * Local URL for a downloaded external image, or the original URL.
 * @param {string} url
 * @returns {string}
 */
export function localUrl(url) {
  if (!/^https?:\/\//.test(url)) return url;
  if (manifest === null) manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
  return manifest?.[url] ?? url;
}
