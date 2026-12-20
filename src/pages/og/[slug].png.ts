import type { APIRoute, GetStaticPaths } from "astro";
import { getPosts, themeOf, fmtDate, type Post } from "../../lib/posts";
import { renderOg } from "../../lib/og";

// Social preview (OGP) image for each post: 1200x630 PNG with the title.
export const getStaticPaths: GetStaticPaths = async () =>
  (await getPosts()).map((post) => ({ params: { slug: post.id }, props: { post } }));

export const GET: APIRoute = async ({ props }) => {
  const post = (props as { post: Post }).post;
  return renderOg({ theme: themeOf(post), title: post.data.title, note: fmtDate(post.data.date) });
};
