// Lint posts and images before they are published.
//   errors   — broken front matter, missing local images, photos with GPS location data
//   warnings — tags that look like duplicates of each other (add them to src/lib/tags.mjs)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import sharp from "sharp";
import exifReader from "exif-reader";
import { normalizeTag } from "../src/lib/tags.mjs";

const errors = [];
const warnings = [];
const tagUses = new Map();

const asList = (v) => (v == null ? [] : Array.isArray(v) ? v.map(String) : [String(v)]);

for (const name of readdirSync("_posts").filter((f) => /\.(md|markdown)$/.test(f))) {
  const file = join("_posts", name);
  if (!/^\d{4}-\d{2}-\d{2}-[^\s]+\.(md|markdown)$/.test(name))
    errors.push(`${file}: file name must be YYYY-MM-DD-slug.md`);
  const src = readFileSync(file, "utf8");
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(src);
  if (!m) {
    errors.push(`${file}: missing front matter`);
    continue;
  }
  let fm;
  try {
    fm = load(m[1]) ?? {};
  } catch (e) {
    errors.push(`${file}: invalid front matter YAML (${e.message.split("\n")[0]})`);
    continue;
  }
  if (!fm.title) errors.push(`${file}: missing title`);
  if (
    !(fm.date instanceof Date) &&
    !/^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2})?)?( ?[+-]\d{2}:?\d{2}|Z)?$/.test(String(fm.date ?? ""))
  )
    errors.push(`${file}: missing or invalid date`);

  for (const t of asList(fm.tags)) {
    const tag = normalizeTag(t);
    if (!tagUses.has(tag)) tagUses.set(tag, []);
    tagUses.get(tag).push(name);
  }

  // Local images: Markdown, <img>, and the front matter cover.
  const base = (fm.media_subpath ?? fm.img_path ?? "").replace(/\/$/, "");
  const body = src.slice(m[0].length).replace(/```[\s\S]*?```/g, "");
  const refs = [
    ...[...body.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)/g)].map((x) => x[1]),
    ...[...body.matchAll(/<img[^>]+src=["']([^"']+)["']/g)].map((x) => x[1]),
  ];
  const cover = typeof fm.image === "string" ? fm.image : fm.image?.path;
  if (cover) refs.push(cover);
  for (const ref of refs) {
    if (/^([a-z]+:|\/\/|#|data:)/i.test(ref)) continue;
    const url = ref.startsWith("/") ? ref : `${base}/${ref}`;
    let path;
    try {
      path = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\//, "");
    } catch {
      path = url;
    }
    if (!existsSync(path) && !existsSync(join("static", path))) errors.push(`${file}: image not found: ${ref}`);
  }
}

// Tags that differ only in punctuation or a plural "s" are probably the same tag.
const key = (t) =>
  t
    .toLowerCase()
    .replace(/[-_.\s]/g, "")
    .replace(/s$/, "");
const groups = new Map();
for (const tag of tagUses.keys()) {
  if (!groups.has(key(tag))) groups.set(key(tag), []);
  groups.get(key(tag)).push(tag);
}
for (const tags of groups.values()) {
  if (tags.length > 1)
    warnings.push(
      `similar tags: ${tags.map((t) => `${t} (${tagUses.get(t).length})`).join(", ")} → add to TAG_ALIASES`,
    );
}

// Photos must not carry GPS location data.
function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(jpe?g|png|webp|tiff?|heic|avif)$/i.test(e.name)) yield p;
  }
}
for (const dir of ["images", "assets", "static"].filter(existsSync)) {
  for (const img of walk(dir)) {
    if (statSync(img).size < 200) continue; // Git LFS pointer that was not pulled
    try {
      const { exif } = await sharp(img).metadata();
      if (exif && Object.keys(exifReader(exif).GPSInfo ?? {}).length)
        errors.push(`${img}: contains GPS location data (strip EXIF before committing)`);
    } catch {
      /* not decodable (e.g. LFS pointer) */
    }
  }
}

for (const w of warnings) console.warn(`warning: ${w}`);
for (const e of errors) console.error(`error: ${e}`);
console.log(
  `[lint-content] ${readdirSync("_posts").length} posts: ${errors.length} errors, ${warnings.length} warnings`,
);
process.exit(errors.length ? 1 : 0);
