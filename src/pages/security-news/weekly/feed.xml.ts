import type { APIRoute } from "astro";
import { weeks, WEEKLY_URL, WEEKLY_FEED_URL } from "../../../lib/security-news";
import { weeklyFeed } from "../../../lib/news-feed";

// Atom feed of the weekly digest: one entry per finished week.
export const GET: APIRoute = () =>
  new Response(weeklyFeed(weeks.slice(0, 20), WEEKLY_FEED_URL, WEEKLY_URL), {
    headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
  });
