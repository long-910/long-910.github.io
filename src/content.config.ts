import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { normalizeTags } from "./lib/tags.mjs";

// Posts stay in `_posts/` (Jekyll naming: YYYY-MM-DD-slug.md) because the
// Zenn sync workflow writes there. The URL slug is the file name without the
// date prefix, matching the old Jekyll permalink `/posts/:title/`.
const stringList = z
  .union([z.string(), z.array(z.union([z.string(), z.number()]))])
  .nullish()
  .transform((v) => (v == null ? [] : (Array.isArray(v) ? v : [v]).map(String)));

// Dates without an explicit offset are Japan time (the old Jekyll `timezone: Asia/Tokyo`).
const jstDate = z.preprocess((v) => {
  if (typeof v === "string" && !/(Z|[+-]\d{2}:?\d{2})$/.test(v.trim())) {
    const s = v.trim().replace(" ", "T");
    return new Date(/T/.test(s) ? `${s}${s.length === 16 ? ":00" : ""}+09:00` : `${s}T00:00:00+09:00`);
  }
  return v;
}, z.coerce.date());

const posts = defineCollection({
  loader: glob({
    pattern: "*.{md,markdown}",
    base: "./_posts",
    generateId: ({ entry }) => entry.replace(/\.(md|markdown)$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, ""),
  }),
  schema: z
    .looseObject({
      title: z.string(),
      date: jstDate,
      last_modified_at: jstDate.optional(),
      description: z.string().nullish(),
      categories: stringList,
      category: stringList,
      tags: stringList,
      image: z.union([z.string(), z.looseObject({ path: z.string(), alt: z.string().optional() })]).optional(),
      media_subpath: z.string().nullish(),
      img_path: z.string().nullish(),
      pin: z.boolean().nullish(),
      hidden: z.boolean().nullish(),
      published: z.boolean().nullish(),
      comments: z.boolean().nullish(),
      evergreen: z.boolean().nullish(),
    })
    .transform((d) => ({
      ...d,
      categories: d.categories.length ? d.categories : d.category,
      tags: normalizeTags(d.tags),
      mediaSubpath: d.media_subpath ?? d.img_path,
    })),
});

// Static pages written in Markdown (Uses, VS Code Extensions, Privacy Policy).
const pages = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/pages" }),
  schema: z.looseObject({ title: z.string().optional(), description: z.string().nullish() }),
});

export const collections = { posts, pages };
