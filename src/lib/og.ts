// Social preview (OGP) images: 1200x630 PNG drawn with satori + resvg at build time.
// Used by /og/<post>.png (one per post) and /og/pages/<id>.png (home, About, security news, ...).
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { SITE } from "../data/profile";
import type { Theme } from "./posts";
import type { Lang } from "../i18n";

const require = createRequire(import.meta.url);
const font = (pkg: "jp" | "sc", w: string) =>
  readFileSync(require.resolve(`@expo-google-fonts/noto-sans-${pkg}/${w}/NotoSans${pkg.toUpperCase()}_${w}.ttf`));
const family = (pkg: "jp" | "sc") => {
  const name = `Noto Sans ${pkg.toUpperCase()}`;
  return [
    { name, data: font(pkg, "700Bold"), weight: 700 as const, style: "normal" as const },
    { name, data: font(pkg, "400Regular"), weight: 400 as const, style: "normal" as const },
  ];
};
const FONTS = family("jp");
// Simplified Chinese glyphs (关, 书, 驱 ...) are not in Noto Sans JP; loaded only for Chinese cards.
let fontsZh: ReturnType<typeof family> | undefined;
const fontsFor = (lang: Lang) => (lang === "zh" ? (fontsZh ??= [...family("sc"), ...FONTS]) : FONTS);
const avatar = `data:image/jpeg;base64,${readFileSync("assets/img/avatar.jpeg").toString("base64")}`;

const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}) => ({
  type,
  props: { style, children, ...extra },
});

export interface OgCard {
  theme: Pick<Theme, "label" | "from" | "to" | "ink" | "accent">;
  title: string;
  /** Smaller line under the title (page description) */
  lead?: string;
  /** Second line under the author's name (post date, item count, ...) */
  note?: string;
  /** Language of the text (picks the font; default ja) */
  lang?: Lang;
}

/** Font size that keeps a title of this length inside the card. */
export const titleSize = (title: string, hasLead = false) => {
  const s = title.length > 60 ? 50 : title.length > 36 ? 58 : 66;
  return hasLead ? Math.min(s, 64) : s;
};

export async function renderOg({ theme: t, title, lead, note, lang = "ja" }: OgCard): Promise<Response> {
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
      fontFamily: lang === "zh" ? "Noto Sans SC" : "Noto Sans JP",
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
      h("div", { display: "flex", flexDirection: "column", justifyContent: "center", width: 1056, height: 340 }, [
        h(
          "div",
          {
            display: "block",
            width: 1056,
            fontSize: titleSize(title, Boolean(lead)),
            fontWeight: 700,
            lineHeight: 1.35,
            overflow: "hidden",
          },
          title,
        ),
        ...(lead
          ? [
              h(
                "div",
                { display: "block", width: 1056, marginTop: 20, fontSize: 30, lineHeight: 1.5, opacity: 0.88 },
                lead,
              ),
            ]
          : []),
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
          ...(note ? [h("div", { fontSize: 22, opacity: 0.8 }, note)] : []),
        ]),
        h("div", { marginLeft: "auto", fontSize: 30, fontWeight: 700, color: t.accent }, SITE.domain),
      ]),
    ],
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- satori accepts plain element objects
  const svg = await satori(tree as any, { width: 1200, height: 630, fonts: fontsFor(lang) });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
