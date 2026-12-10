import type { APIRoute } from "astro";
import { render } from "astro:content";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { getPosts, postUrl, excerpt } from "../lib/posts";
import { SITE } from "../data/profile";

// Atom feed at the same URL as the old Jekyll site (/feed.xml).
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

export const GET: APIRoute = async () => {
  const posts = (await getPosts()).slice(0, 20);
  const container = await AstroContainer.create();
  const entries = await Promise.all(
    posts.map(async (p) => {
      const url = new URL(postUrl(p), SITE.url).href;
      const { Content } = await render(p);
      let html: string;
      try {
        html = await container.renderToString(Content);
      } catch {
        html = `<p>${esc(excerpt(p, 300))}</p>`;
      }
      return `  <entry>
    <title>${esc(p.data.title)}</title>
    <link href="${url}" rel="alternate" type="text/html" title="${esc(p.data.title)}"/>
    <id>${url}</id>
    <published>${p.data.date.toISOString()}</published>
    <updated>${(p.data.last_modified_at ?? p.data.date).toISOString()}</updated>
    <author><name>${esc(SITE.author)}</name></author>
${p.data.categories.map((c) => `    <category term="${esc(c)}"/>`).join("\n")}
${p.data.tags.map((t) => `    <category term="${esc(t)}"/>`).join("\n")}
    <summary>${esc(excerpt(p, 200))}</summary>
    <content type="html">${esc(html.replace(/(src|href)="\//g, `$1="${SITE.url}/`))}</content>
  </entry>`;
    }),
  );
  const updated = posts[0]?.data.date.toISOString() ?? new Date().toISOString();
  const body = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${SITE.url}/</id>
  <title>${esc(SITE.title)}</title>
  <subtitle>${esc(SITE.description)}</subtitle>
  <updated>${updated}</updated>
  <author><name>${esc(SITE.author)}</name><uri>${SITE.url}/</uri></author>
  <link rel="self" type="application/atom+xml" href="${SITE.url}/feed.xml"/>
  <link rel="alternate" type="text/html" hreflang="ja" href="${SITE.url}/"/>
  <icon>${SITE.url}/assets/img/favicons/favicon-32x32.png</icon>
${entries.join("\n")}
</feed>
`;
  return new Response(body, { headers: { "Content-Type": "application/atom+xml; charset=utf-8" } });
};
