// Add a Content-Security-Policy <meta> to every page in dist/ (GitHub Pages
// cannot send HTTP headers). Inline scripts are allowed by their SHA-256 hash,
// so `'unsafe-inline'` is not needed for scripts.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DIST = "dist";

// External origins the site actually uses.
const SCRIPT = [
  "https://www.googletagmanager.com", // Google Analytics (production only)
  "https://utteranc.es", // comments
  "https://platform.twitter.com", // embedded posts
];
const FRAME = ["https://utteranc.es", "https://platform.twitter.com", "https://syndication.twitter.com"];
const CONNECT = [
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://www.googletagmanager.com",
];

export function policy(hashes) {
  return [
    "default-src 'self'",
    // 'wasm-unsafe-eval': Pagefind search runs WebAssembly
    `script-src 'self' 'wasm-unsafe-eval' ${[...hashes].map((h) => `'sha256-${h}'`).join(" ")} ${SCRIPT.join(" ")}`,
    // Styles: Astro scoped styles, Shiki and Mermaid SVGs use inline styles
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' ${CONNECT.join(" ")}`,
    `frame-src ${FRAME.join(" ")}`,
    "media-src 'self' https:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ]
    .join("; ")
    .replace(/ {2,}/g, " ");
}

/** Hashes of executable inline scripts (not JSON-LD or other data blocks). */
export function inlineScriptHashes(html) {
  const hashes = new Set();
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const [, attrs, body] = m;
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const type = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1]?.toLowerCase();
    if (type && type !== "module" && type !== "text/javascript") continue;
    hashes.add(createHash("sha256").update(body, "utf8").digest("base64"));
  }
  return hashes;
}

function* htmlFiles(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let n = 0;
  for (const file of htmlFiles(DIST)) {
    const html = readFileSync(file, "utf8");
    if (html.includes('http-equiv="Content-Security-Policy"')) continue;
    const meta =
      `<meta http-equiv="Content-Security-Policy" content="${policy(inlineScriptHashes(html))}">` +
      `<meta name="referrer" content="strict-origin-when-cross-origin">`;
    const out = html.replace(/<meta charset="utf-8"\s*\/?>/i, (m) => m + meta);
    if (out === html) continue; // redirect pages etc. without <meta charset>
    writeFileSync(file, out);
    n++;
  }
  console.log(`[csp] added Content-Security-Policy to ${n} pages`);
}
