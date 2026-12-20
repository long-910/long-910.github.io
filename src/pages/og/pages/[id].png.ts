import type { APIRoute, GetStaticPaths } from "astro";
import { renderOg, type OgCard } from "../../../lib/og";
import { OG_PAGES } from "../../../lib/og-pages";

// Social preview (OGP) images for pages that are not posts (src/lib/og-pages.ts).
export const getStaticPaths: GetStaticPaths = () =>
  Object.entries(OG_PAGES).map(([id, card]) => ({ params: { id }, props: { card } }));

export const GET: APIRoute = ({ props }) => renderOg((props as { card: OgCard }).card);
