import { SERIES } from "../data/series";
import type { Post } from "./posts";

export type SeriesInfo = {
  id: string;
  title: string;
  description: string;
  posts: Post[];
};

export const seriesUrl = (id: string) => `/series/${id}/`;

/** All series with their posts (oldest first). Throws on unknown or duplicate slugs. */
export function allSeries(posts: Post[]): SeriesInfo[] {
  const byId = new Map(posts.map((p) => [p.id, p]));
  const seen = new Set<string>();
  return SERIES.map((s) => {
    const list = s.posts.map((slug) => {
      const p = byId.get(slug);
      if (!p) throw new Error(`series "${s.id}": unknown post "${slug}"`);
      if (seen.has(slug)) throw new Error(`post "${slug}" is in more than one series`);
      seen.add(slug);
      return p;
    });
    list.sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
    return { id: s.id, title: s.title, description: s.description, posts: list };
  });
}

export function seriesOf(post: Post, posts: Post[]): SeriesInfo | undefined {
  return allSeries(posts).find((s) => s.posts.some((p) => p.id === post.id));
}
