import type { APIRoute } from "astro";
import { items, NEWS_URL, NEWS_FEED_URL } from "../../lib/security-news";
import { newsFeed } from "../../lib/news-feed";

// Atom feed of the security news (newest 50 items).
export const GET: APIRoute = () =>
  new Response(newsFeed(items.slice(0, 50), NEWS_FEED_URL, NEWS_URL), {
    headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
  });
