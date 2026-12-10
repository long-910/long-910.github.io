// Shared rules for the WebP variants that scripts/sync-static.mjs generates into public/.
import { existsSync } from "node:fs";

/** Raster images worth converting: PNG/JPEG of at least 20 KB. */
export const CONVERTIBLE = /\.(png|jpe?g)$/i;
export const MIN_BYTES = 20 * 1024;
/** Converted images are scaled down to this width (the content column is ~760px; 2x for HiDPI). */
export const MAX_WIDTH = 1600;

/** `/images/a/b.png` → `/images/a/b.png.webp` (the extension is kept so b.png and b.jpg do not collide). */
export const webpUrl = (src) => `${src}.webp`;

/** Path in public/ for a site URL such as `/images/x.png` (null for external or non-local URLs). */
export function publicPath(src) {
  if (typeof src !== "string" || !src.startsWith("/") || src.startsWith("//")) return null;
  try {
    return `public${decodeURIComponent(src.split(/[?#]/)[0])}`;
  } catch {
    return null;
  }
}

/** WebP URL for a local image if sync-static generated one, else null. */
export function webpFor(src) {
  const file = publicPath(src);
  return file && CONVERTIBLE.test(file) && existsSync(`${file}.webp`) ? webpUrl(src) : null;
}
