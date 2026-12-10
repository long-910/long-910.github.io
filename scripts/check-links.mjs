// Internal link checker for the built site (replaces html-proofer in CI).
// Verifies that every root-relative href/src in dist/**/*.html resolves to a file.
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const DIST = "dist";
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name !== "pagefind") walk(p);
    } else if (name.endsWith(".html")) files.push(p);
  }
})(DIST);

const exists = (url) => {
  let path = decodeURIComponent(url.split(/[?#]/)[0]);
  if (path.endsWith("/")) path += "index.html";
  const full = join(DIST, path);
  return existsSync(full) && (statSync(full).isFile() || existsSync(join(full, "index.html")));
};

const broken = [];
let checked = 0;
for (const f of files) {
  const html = readFileSync(f, "utf8");
  for (const m of html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)) {
    const url = m[1];
    if (!url.startsWith("/") || url.startsWith("//")) continue;
    if (url.startsWith("/pagefind/")) continue;
    checked++;
    if (!exists(url)) broken.push(`${f.slice(DIST.length)} -> ${url}`);
  }
}
console.log(`[check-links] ${files.length} pages, ${checked} internal links checked`);
if (broken.length) {
  console.error(`[check-links] ${broken.length} broken link(s):\n` + [...new Set(broken)].join("\n"));
  process.exit(1);
}
