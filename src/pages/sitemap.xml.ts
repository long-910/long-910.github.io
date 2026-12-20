import { SERIES } from "../data/series";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getPosts, postUrl, slugify } from "../lib/posts";
import { SITE } from "../data/profile";
import { LANGS, LANG_META, LOCALIZED_PAGES, alternatesFor, localizePath, type Lang } from "../i18n";
import { updated as newsUpdated, weeks, weekUrl, WEEKLY_URL } from "../lib/security-news";

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const pages = await getCollection("pages");
  const urls: { loc: string; lastmod?: Date }[] = [
    ...LOCALIZED_PAGES.map((p) => ({ loc: p })),
    { loc: "/archives/" },
    { loc: "/security-news/", lastmod: newsUpdated },
    { loc: "/security-news/glossary/", lastmod: newsUpdated },
    { loc: "/security-news/glossary/graph/", lastmod: newsUpdated },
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
  const abs = (path: string) => new URL(encodeURI(path), SITE.url).href;
  // Translated pages list every language version (and x-default) so search engines pair them.
  const links = (loc: string) => {
    const alt = alternatesFor(loc);
    if (!alt) return "";
    const tags = Object.entries(alt).map(
      ([l, path]) => `<xhtml:link rel="alternate" hreflang="${LANG_META[l as Lang].hreflang}" href="${abs(path)}"/>`,
    );
    tags.push(`<xhtml:link rel="alternate" hreflang="x-default" href="${abs(alt.ja)}"/>`);
    return tags.join("");
  };
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map(
    (u) =>
      `  <url><loc>${abs(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod.toISOString()}</lastmod>` : ""}${links(u.loc)}</url>`,
  )
  .join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
