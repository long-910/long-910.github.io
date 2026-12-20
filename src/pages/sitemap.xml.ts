import { SERIES } from "../data/series";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getPosts, postUrl, slugify } from "../lib/posts";
import { SITE } from "../data/profile";
import { LANGS, LOCALIZED_PAGES, localizePath } from "../i18n";
import { weeks, weekUrl, WEEKLY_URL } from "../lib/security-news";

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const pages = await getCollection("pages");
  const urls: { loc: string; lastmod?: Date }[] = [
    { loc: "/" },
    { loc: "/archives/" },
    { loc: "/about/" },
    { loc: "/certifications/" },
    { loc: "/security-news/" },
    { loc: "/security-news/glossary/" },
    { loc: "/security-news/glossary/graph/" },
    { loc: "/ctf/" },
    { loc: "/tags/" },
    { loc: "/series/" },
    ...SERIES.map((s) => ({ loc: `/series/${s.id}/` })),
    { loc: WEEKLY_URL },
    ...weeks.map((w) => ({ loc: weekUrl(w.id) })),
    // English and Chinese versions of the translated pages
    ...LANGS.filter((l) => l !== "ja").flatMap((l) => LOCALIZED_PAGES.map((p) => ({ loc: localizePath(p, l) }))),
    { loc: "/categories/" },
    ...pages.map((p) => ({ loc: `/${p.id}/` })),
    ...posts.map((p) => ({ loc: postUrl(p), lastmod: p.data.last_modified_at ?? p.data.date })),
    ...[...new Set(posts.flatMap((p) => p.data.tags.map(slugify)))].map((t) => ({ loc: `/tags/${t}/` })),
    ...[...new Set(posts.flatMap((p) => p.data.categories.map(slugify)))].map((c) => ({ loc: `/categories/${c}/` })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${new URL(encodeURI(u.loc), SITE.url).href}</loc>${u.lastmod ? `<lastmod>${u.lastmod.toISOString()}</lastmod>` : ""}</url>`,
  )
  .join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
