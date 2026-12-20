// Site languages. Japanese is the default and has no URL prefix; English and
// Simplified Chinese live under /en/ and /zh/.
export const LANGS = ["ja", "en", "zh"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "ja";

export const LANG_META: Record<
  Lang,
  { label: string; short: string; htmlLang: string; hreflang: string; ogLocale: string }
> = {
  ja: { label: "日本語", short: "JA", htmlLang: "ja", hreflang: "ja", ogLocale: "ja_JP" },
  en: { label: "English", short: "EN", htmlLang: "en", hreflang: "en", ogLocale: "en_US" },
  zh: { label: "简体中文", short: "中文", htmlLang: "zh-Hans", hreflang: "zh-Hans", ogLocale: "zh_CN" },
};

/** Pages that exist in every language (Japanese path, without prefix). */
export const LOCALIZED_PAGES = ["/", "/about/", "/certifications/"] as const;

/** Single-URL pages with an in-page EN / JA / ZH toggle; `?lang=` picks the language. */
export const TOGGLE_PAGES = ["/extensions/", "/privacy-policy/"] as const;

export const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANGS as readonly string[]).includes(v);

/** Language of a URL path: `/en/...` → en, `/zh/...` → zh, anything else → ja. */
export function langFromPath(path: string): Lang {
  const m = /^\/(en|zh)(\/|$)/.exec(path);
  return m ? (m[1] as Lang) : DEFAULT_LANG;
}

/** The path without its language prefix: `/en/about/` → `/about/`. */
export function basePath(path: string): string {
  const p = path.replace(/^\/(en|zh)(?=\/|$)/, "");
  return p === "" ? "/" : p;
}

/** `/about/` in `lang`: `/en/about/`, `/zh/about/` or `/about/`. */
export function localizePath(path: string, lang: Lang): string {
  const base = basePath(path);
  return lang === DEFAULT_LANG ? base : `/${lang}${base}`;
}

const inList = (list: readonly string[], path: string) => list.includes(basePath(path));

/** hreflang alternates for a page that exists in every language, otherwise undefined. */
export function alternatesFor(path: string): Record<Lang, string> | undefined {
  if (!inList(LOCALIZED_PAGES, path)) return undefined;
  return Object.fromEntries(LANGS.map((l) => [l, localizePath(path, l)])) as Record<Lang, string>;
}

/**
 * Where the language switcher sends a visitor who is on `path` and picks `lang`:
 * the same page when it is translated (or has an in-page toggle), otherwise that language's home.
 */
export function switchTarget(path: string, lang: Lang): string {
  const base = basePath(path);
  if (inList(LOCALIZED_PAGES, base)) return localizePath(base, lang);
  if (inList(TOGGLE_PAGES, base)) return `${base}?lang=${lang}`;
  return localizePath("/", lang);
}

/** A link from a page in `lang` to `href` (a Japanese path): the translated page when there is one. */
export function localHref(href: string, lang: Lang): string {
  if (lang === DEFAULT_LANG || !href.startsWith("/")) return href;
  if (inList(LOCALIZED_PAGES, href)) return localizePath(href, lang);
  if (inList(TOGGLE_PAGES, href)) return `${href}?lang=${lang}`;
  return href;
}

// ===== UI strings =====
const UI = {
  ja: {
    skip: "本文へスキップ",
    searchLabel: "記事・タグを検索…",
    searchDialog: "サイト内検索",
    searchPlaceholder: "記事・タグを検索（例: claude, security）",
    searchEmpty: "「{q}」に一致する記事はありません",
    searchNoIndex: "検索インデックスは本番ビルドで生成されます",
    mainNav: "メイン",
    themeToggle: "ライト／ダーク切り替え",
    menu: "メニュー",
    language: "言語",
    privacy: "プライバシーポリシー",
    builtWith: "Built with",
  },
  en: {
    skip: "Skip to content",
    searchLabel: "Search posts and tags…",
    searchDialog: "Site search",
    searchPlaceholder: "Search posts and tags (e.g. claude, security)",
    searchEmpty: "No posts match “{q}”",
    searchNoIndex: "The search index is built in production builds",
    mainNav: "Main",
    themeToggle: "Toggle light / dark",
    menu: "Menu",
    language: "Language",
    privacy: "Privacy Policy",
    builtWith: "Built with",
  },
  zh: {
    skip: "跳到正文",
    searchLabel: "搜索文章和标签…",
    searchDialog: "站内搜索",
    searchPlaceholder: "搜索文章和标签（例如：claude、security）",
    searchEmpty: "没有与“{q}”匹配的文章",
    searchNoIndex: "搜索索引在正式构建时生成",
    mainNav: "主导航",
    themeToggle: "切换浅色／深色",
    menu: "菜单",
    language: "语言",
    privacy: "隐私政策",
    builtWith: "Built with",
  },
} satisfies Record<Lang, Record<string, string>>;

export type UIKey = keyof (typeof UI)["ja"];
export const t = (lang: Lang) => UI[lang];

/** Header navigation labels per language, keyed by link (falls back to the label in Header.astro). */
export const NAV_LABELS: Record<Lang, Record<string, string>> = {
  ja: {},
  en: {},
  zh: {
    "/archives/": "博客",
    "/series/": "系列",
    "/security-news/": "安全新闻",
    "/ctf/": "CTF",
    "/certifications/": "证书",
    "/extensions/": "扩展",
    "/uses/": "装备",
    "/about/": "关于",
  },
};
