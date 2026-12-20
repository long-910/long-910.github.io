// Social preview cards for pages that are not posts. Rendered by src/pages/og/pages/[id].png.ts;
// a page uses one with `image={ogPage("...")}` on BaseLayout (default: the home card of its language).
import { SITE, TAGLINE } from "../data/profile";
import { GENRES } from "../data/ctf";
import { counts } from "./security-news";
import type { Lang } from "../i18n";
import type { OgCard } from "./og";

const SITE_THEME = { label: SITE.domain, from: "#0f172a", to: "#1d4ed8", ink: "#ffffff", accent: "#93c5fd" };
const NEWS_THEME = { label: "SECURITY NEWS", from: "#0b0f14", to: "#14532d", ink: "#d1fae5", accent: "#9fef00" };
const CTF_THEME = { label: "CTF", from: "#111827", to: "#7f1d1d", ink: "#ffffff", accent: "#fca5a5" };

const ABOUT = { ja: "About", en: "About", zh: "关于" } satisfies Record<Lang, string>;
const CERTS = { ja: "保有資格", en: "Certifications", zh: "持有证书" } satisfies Record<Lang, string>;
const CERTS_LEAD = {
  ja: "C|EH Master、C|EH、Google Cybersecurity、GitHub Copilot (GH-300)、HSK 6級",
  en: "C|EH Master, C|EH, Google Cybersecurity, GitHub Copilot (GH-300), HSK Level 6",
  zh: "C|EH Master、C|EH、Google Cybersecurity、GitHub Copilot (GH-300)、HSK 六级",
} satisfies Record<Lang, string>;
const NOTE = { ja: "技術ブログ", en: "Tech blog", zh: "技术博客" } satisfies Record<Lang, string>;

const perLang = (id: string, card: (l: Lang) => OgCard) =>
  (["ja", "en", "zh"] as const).map((l) => [`${id}-${l}`, card(l)] as const);

export const OG_PAGES: Record<string, OgCard> = Object.fromEntries([
  ...perLang("home", (l) => ({ lang: l, theme: SITE_THEME, title: SITE.title, lead: TAGLINE[l], note: NOTE[l] })),
  ...perLang("about", (l) => ({ lang: l, theme: SITE_THEME, title: `${ABOUT[l]} — ${SITE.author}`, lead: TAGLINE[l] })),
  ...perLang("certifications", (l) => ({ lang: l, theme: SITE_THEME, title: CERTS[l], lead: CERTS_LEAD[l] })),
  [
    "security-news",
    {
      theme: NEWS_THEME,
      title: "毎朝のセキュリティニュース",
      lead: "脆弱性・インシデント・攻撃動向を毎日まとめ、深刻度と対応、用語のつながりと一緒に貯めています。",
      note: `${counts.items} 件収録 · ${counts.to} 更新`,
    },
  ],
  [
    "glossary",
    {
      theme: { ...NEWS_THEME, label: "GLOSSARY" },
      title: "セキュリティ用語集",
      lead: "ニュースに出てくる用語を、その用語が出てくるニュースと一緒に解説しています。",
      note: `${counts.terms} 語`,
    },
  ],
  [
    "glossary-graph",
    {
      theme: { ...NEWS_THEME, label: "GLOSSARY GRAPH" },
      title: "用語の関係図",
      lead: "セキュリティ用語どうしのつながりを、ニュースでの共起と関連語から図にしました。",
      note: `${counts.terms} 語`,
    },
  ],
  [
    "ctf",
    {
      theme: CTF_THEME,
      title: "CTF 学習ロードマップ",
      lead: `${GENRES.length} ジャンルの入門から上級まで、練習場所・ツール・用語をたどれます。`,
    },
  ],
]);

/** URL of a page's social preview image. */
export const ogPage = (id: keyof typeof OG_PAGES & string) => `/og/pages/${id}.png`;
