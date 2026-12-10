// schema.org structured data (JSON-LD) for search engines.
import { SITE, LINKS } from "../data/profile";
import { type Post, postUrl, excerpt, categoryUrl } from "./posts";

const abs = (path: string) => new URL(path, SITE.url).href;

export const person = {
  "@type": "Person",
  "@id": `${SITE.url}/#person`,
  name: SITE.author,
  alternateName: SITE.handle,
  url: abs("/about/"),
  image: abs(SITE.avatar),
  sameAs: LINKS.filter((l) => l.url.startsWith("http")).map((l) => l.url),
};

export const website = {
  "@type": "WebSite",
  "@id": `${SITE.url}/#website`,
  name: SITE.title,
  url: `${SITE.url}/`,
  inLanguage: SITE.lang,
  author: { "@id": person["@id"] },
};

export function homeLd() {
  return { "@context": "https://schema.org", "@graph": [website, person] };
}

export function postLd(post: Post, modified?: Date | null) {
  const url = abs(postUrl(post));
  const category = post.data.categories[0];
  const crumbs = [
    { name: "Home", item: `${SITE.url}/` },
    ...(category ? [{ name: category, item: abs(categoryUrl(category)) }] : []),
    { name: post.data.title, item: url },
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.data.title,
        description: excerpt(post, 140),
        url,
        mainEntityOfPage: url,
        image: abs(`/og/${post.id}.png`),
        datePublished: post.data.date.toISOString(),
        dateModified: (modified ?? post.data.date).toISOString(),
        inLanguage: SITE.lang,
        keywords: post.data.tags.join(", "),
        articleSection: category,
        author: { "@id": person["@id"] },
        publisher: { "@id": person["@id"] },
        isPartOf: { "@id": website["@id"] },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, ...c })),
      },
      person,
      website,
    ],
  };
}

/** Serialize for a <script type="application/ld+json"> (no `</script>` break-out). */
export const ldJson = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
