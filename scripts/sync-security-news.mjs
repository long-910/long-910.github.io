// Copy the security news data (data/news.json, data/glossary.json) from a checkout of
// the private long-910/security-news repository into src/data/security-news/.
//
//   node scripts/sync-security-news.mjs ../security-news
//
// The files are checked before they are copied, so a broken export never reaches the site.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const OUT = "src/data/security-news";

export function validate(news, glossary) {
  const errors = [];
  const cats = new Set(news.categories?.map((c) => c.id));
  const tags = new Set(news.tags?.map((t) => t.id));
  const terms = new Set(glossary.terms?.map((t) => t.id));
  const ids = new Set();
  if (!Array.isArray(news.items) || !news.items.length) errors.push("news.json: no items");
  for (const it of news.items ?? []) {
    const where = `item ${it.id}`;
    if (ids.has(it.id)) errors.push(`${where}: duplicate id`);
    ids.add(it.id);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(it.date ?? "")) errors.push(`${where}: bad date`);
    if (!it.title || !it.summary) errors.push(`${where}: missing title or summary`);
    if (!cats.has(it.category)) errors.push(`${where}: unknown category ${it.category}`);
    if (!["critical", "high", "medium", "info"].includes(it.severity)) errors.push(`${where}: bad severity`);
    for (const t of it.tags ?? []) if (!tags.has(t)) errors.push(`${where}: unknown tag ${t}`);
    for (const t of it.terms ?? []) if (!terms.has(t)) errors.push(`${where}: unknown term ${t}`);
    for (const s of it.sources ?? [])
      if (!/^https:\/\//.test(s.url ?? "")) errors.push(`${where}: source is not an https URL`);
  }
  for (const t of glossary.terms ?? []) {
    if (!t.term || !t.definition) errors.push(`term ${t.id}: missing term or definition`);
    for (const r of t.related ?? []) if (!terms.has(r)) errors.push(`term ${t.id}: unknown related term ${r}`);
  }
  return errors;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const src = process.argv[2];
  if (!src) {
    console.error("usage: node scripts/sync-security-news.mjs <path to security-news checkout>");
    process.exit(2);
  }
  const read = (f) => JSON.parse(readFileSync(join(resolve(src), "data", f), "utf8"));
  const news = read("news.json");
  const glossary = read("glossary.json");
  const errors = validate(news, glossary);
  if (errors.length) {
    console.error(`[sync-security-news] ${errors.length} problem(s):\n` + errors.join("\n"));
    process.exit(1);
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "news.json"), JSON.stringify(news, null, 2) + "\n");
  writeFileSync(join(OUT, "glossary.json"), JSON.stringify(glossary, null, 2) + "\n");
  console.log(
    `[sync-security-news] ${news.items.length} items, ${glossary.terms.length} terms (updated ${news.updated})`,
  );
}
