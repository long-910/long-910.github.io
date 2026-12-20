// Atom feeds for the security news: every item (/security-news/feed.xml) and the weekly digest
// (/security-news/weekly/feed.xml).
import { SITE } from "../data/profile";
import {
  type NewsItem,
  type Week,
  categoryLabel,
  severityLabel,
  itemUrl,
  weekUrl,
  fmtDay,
  updated,
} from "./security-news";

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
const abs = (path: string) => new URL(path, SITE.url).href;
/** News of a day is published in the morning (JST). */
const published = (date: string) => `${date}T08:00:00+09:00`;

/** HTML body of one news item (escaped again by the caller for <content type="html">). */
export function itemHtml(it: NewsItem): string {
  const facts = [
    it.cves.length > 0 &&
      `<li>CVE: ${it.cves.map((c) => esc(c.id) + (c.cvss != null ? ` (CVSS ${c.cvss})` : "")).join(", ")}</li>`,
    it.impact && `<li>影響: ${esc(it.impact)}</li>`,
    it.action && `<li>対応: ${esc(it.action)}</li>`,
  ].filter(Boolean);
  return [
    `<p>【${esc(severityLabel(it.severity))}】${esc(categoryLabel(it.category))}${it.unverified ? "（公式発表未確認）" : ""}</p>`,
    `<p>${esc(it.summary)}</p>`,
    facts.length > 0 ? `<ul>${facts.join("")}</ul>` : "",
    `<p>出典: ${it.sources.map((s) => `<a href="${esc(s.url)}">${esc(s.name)}</a>`).join(" / ")}</p>`,
  ].join("");
}

function feed(
  opts: { path: string; title: string; subtitle: string; alternate: string; updated: string },
  entries: string[],
) {
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="ja">
  <id>${abs(opts.path)}</id>
  <title>${esc(opts.title)}</title>
  <subtitle>${esc(opts.subtitle)}</subtitle>
  <updated>${opts.updated}</updated>
  <author><name>${esc(SITE.author)}</name><uri>${SITE.url}/</uri></author>
  <link rel="self" type="application/atom+xml" href="${abs(opts.path)}"/>
  <link rel="alternate" type="text/html" hreflang="ja" href="${abs(opts.alternate)}"/>
  <icon>${SITE.url}/assets/img/favicons/favicon-32x32.png</icon>
${entries.join("\n")}
</feed>
`;
}

export function newsFeed(its: NewsItem[], path: string, alternate: string): string {
  const entries = its.map((it) => {
    const url = abs(itemUrl(it.id));
    return `  <entry>
    <title>${esc(it.title)}</title>
    <link href="${url}" rel="alternate" type="text/html"/>
    <id>tag:${SITE.domain},2026:security-news/${esc(it.id)}</id>
    <published>${published(it.date)}</published>
    <updated>${published(it.date)}</updated>
    <author><name>${esc(SITE.author)}</name></author>
    <category term="${esc(it.category)}" label="${esc(categoryLabel(it.category))}"/>
${it.tags.map((t) => `    <category term="${esc(t)}"/>`).join("\n")}
    <summary>${esc(it.summary)}</summary>
    <content type="html">${esc(itemHtml(it))}</content>
  </entry>`;
  });
  return feed(
    {
      path,
      alternate,
      title: `Security News | ${SITE.title}`,
      subtitle: "毎朝のセキュリティニュースの要点（脆弱性・インシデント・攻撃動向）",
      updated: updated.toISOString(),
    },
    entries,
  );
}

/** Heading of a week: "12/14 (月) 〜 12/20 (日)" */
export const weekLabel = (w: Week) => `${fmtDay(w.start)} 〜 ${fmtDay(w.end)}`;

export function weeklyFeed(ws: Week[], path: string, alternate: string): string {
  const done = ws.filter((w) => !w.partial);
  const entries = done.map((w) => {
    const url = abs(weekUrl(w.id));
    const title = `今週の主要セキュリティニュース（${weekLabel(w)}）`;
    const html = [
      `<p>${w.items.length} 件のうち主要な ${w.top.length} 件。</p>`,
      `<ol>${w.top
        .map(
          (it) =>
            `<li><a href="${abs(itemUrl(it.id))}">${esc(it.title)}</a>（${esc(severityLabel(it.severity))}）<br>${esc(it.summary)}</li>`,
        )
        .join("")}</ol>`,
      w.rest.length > 0 ? `<p>ほか ${w.rest.length} 件は <a href="${url}">週間まとめ</a> に載せています。</p>` : "",
    ].join("");
    return `  <entry>
    <title>${esc(title)}</title>
    <link href="${url}" rel="alternate" type="text/html"/>
    <id>tag:${SITE.domain},2026:security-news/weekly/${w.id}</id>
    <published>${w.end}T08:00:00+09:00</published>
    <updated>${w.end}T08:00:00+09:00</updated>
    <author><name>${esc(SITE.author)}</name></author>
    <summary>${esc(w.top.map((it) => it.title).join(" / "))}</summary>
    <content type="html">${esc(html)}</content>
  </entry>`;
  });
  return feed(
    {
      path,
      alternate,
      title: `Security News 週間まとめ | ${SITE.title}`,
      subtitle: "1週間のセキュリティニュースから主要なものを選んだまとめ（毎週日曜）",
      updated: done[0] ? `${done[0].end}T08:00:00+09:00` : updated.toISOString(),
    },
    entries,
  );
}
