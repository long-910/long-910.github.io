import type { APIRoute, GetStaticPaths } from "astro";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { getPosts, themeOf, fmtDate, type Post } from "../../lib/posts";
import { SITE } from "../../data/profile";

// Social preview (OGP) image for each post: 1200x630 PNG with the title.
const require = createRequire(import.meta.url);
const font = (w: string) => readFileSync(require.resolve(`@expo-google-fonts/noto-sans-jp/${w}/NotoSansJP_${w}.ttf`));
const FONTS = [
  { name: "Noto Sans JP", data: font("700Bold"), weight: 700 as const, style: "normal" as const },
  { name: "Noto Sans JP", data: font("400Regular"), weight: 400 as const, style: "normal" as const },
];
const avatar = `data:image/jpeg;base64,${readFileSync("assets/img/avatar.jpeg").toString("base64")}`;

export const getStaticPaths: GetStaticPaths = async () =>
  (await getPosts()).map((post) => ({ params: { slug: post.id }, props: { post } }));

const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}) => ({
  type,
  props: { style, children, ...extra },
});

export const GET: APIRoute = async ({ props }) => {
  const post = (props as { post: Post }).post;
  const t = themeOf(post);
  const title = post.data.title;
  const size = title.length > 60 ? 50 : title.length > 36 ? 58 : 66;
  const tree = h(
    "div",
    {
      // satori sizes boxes as content-box: 1056 + 2*72 = 1200, 518 + 2*56 = 630
      width: 1056,
      height: 518,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "56px 72px",
      color: t.ink,
      fontFamily: "Noto Sans JP",
      backgroundColor: t.from,
      backgroundImage: `linear-gradient(135deg, ${t.from}, ${t.to})`,
    },
    [
      h("div", { display: "flex" }, [
        h(
          "div",
          {
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 3,
            padding: "6px 16px",
            borderRadius: 10,
            backgroundColor: "rgba(0,0,0,0.22)",
            color: t.accent,
          },
          t.label,
        ),
      ]),
      h("div", { display: "flex", alignItems: "center", width: 1056, height: 340 }, [
        h(
          "div",
          { display: "block", width: 1056, fontSize: size, fontWeight: 700, lineHeight: 1.35, overflow: "hidden" },
          title,
        ),
      ]),
      h("div", { display: "flex", alignItems: "center", fontSize: 28, width: 1056, height: 72 }, [
        h(
          "img",
          { width: 64, height: 64, borderRadius: 32, border: "3px solid rgba(255,255,255,0.7)", marginRight: 20 },
          undefined,
          { src: avatar, width: 64, height: 64 },
        ),
        h("div", { display: "flex", flexDirection: "column" }, [
          h("div", { fontWeight: 700 }, SITE.author),
          h("div", { fontSize: 22, opacity: 0.8 }, fmtDate(post.data.date)),
        ]),
        h("div", { marginLeft: "auto", fontSize: 30, fontWeight: 700, color: t.accent }, SITE.domain),
      ]),
    ],
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- satori accepts plain element objects
  const svg = await satori(tree as any, { width: 1200, height: 630, fonts: FONTS });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
