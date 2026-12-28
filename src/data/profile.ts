import type { Lang } from "../i18n";

export const SITE = {
  title: "Small Long",
  domain: "910.jp",
  url: "https://910.jp",
  author: "small long",
  handle: "long-910",
  description:
    "Tech blog by long-910 — automotive embedded software, security (CEH Master / HackTheBox), AI-assisted development with Claude Code, and VS Code extensions by publisher long-kudo.",
  tagline: "車載組込み（ADAS / 自動運転）エンジニア。セキュリティと AI 駆動開発について書いています。",
  avatar: "/assets/img/avatar.jpeg",
  googleAnalytics: "G-ZHJ7ZHB09B",
  utterancesRepo: "long-910/long-910.github.io",
  lang: "ja",
};

/** Site description (meta description of the home page) in each language. */
export const DESCRIPTION: Record<Lang, string> = {
  ja: "long-910 の技術ブログ。車載組込みソフトウェア、セキュリティ（CEH Master / HackTheBox）、Claude Code を使った AI 駆動開発、VS Code 拡張（publisher long-kudo）について書いています。",
  en: SITE.description,
  zh: "long-910 的技术博客，内容涵盖车载嵌入式软件、安全（CEH Master / HackTheBox）、使用 Claude Code 的 AI 驱动开发，以及 VS Code 扩展（发布者 long-kudo）。",
};

/** SITE.tagline in each language. */
export const TAGLINE: Record<Lang, string> = {
  ja: SITE.tagline,
  en: "Automotive embedded (ADAS / autonomous driving) engineer. I write about security and AI-driven development.",
  zh: "车载嵌入式（ADAS / 自动驾驶）工程师，撰写安全与 AI 驱动开发相关的文章。",
};

/** An item's description in `lang` (`desc` is Japanese; `desc_en` / `desc_zh` are the translations). */
export const descOf = (item: { desc: string; desc_en?: string; desc_zh?: string }, lang: Lang) =>
  (lang === "en" ? item.desc_en : lang === "zh" ? item.desc_zh : undefined) ?? item.desc;

export const LINKS = [
  { name: "GitHub", url: "https://github.com/long-910", icon: "github" },
  { name: "X", url: "https://twitter.com/long_910", icon: "x" },
  { name: "Zenn", url: "https://zenn.dev/long910", icon: "zenn" },
  { name: "HackTheBox", url: "https://app.hackthebox.com/users/698457", icon: "htb" },
  { name: "Sponsor", url: "https://github.com/sponsors/long-910", icon: "heart" },
  { name: "RSS", url: "/feed.xml", icon: "rss" },
] as const;

export const EXTENSIONS = [
  {
    id: "vscode-claude-status",
    name: "Claude Status",
    desc: "Claude Code のトークン使用量とコストをステータスバーに表示",
    desc_en: "Shows Claude Code token usage and cost in the VS Code status bar.",
    desc_zh: "在 VS Code 状态栏显示 Claude Code 的 Token 用量和费用。",
  },
  {
    id: "vscode-binsleuth",
    name: "BinSleuth",
    desc: "セクションマップ・エントロピー・セキュリティフラグを VS Code で",
    desc_en: "Binary analysis in VS Code: section map, entropy heatmap and security flags.",
    desc_zh: "在 VS Code 中进行二进制分析：节区图、熵热力图和安全标志。",
  },
  {
    id: "vscode-view-charset",
    name: "View Charset",
    desc: "ワークスペース内の全ファイルの文字コードを一覧表示",
    desc_en: "Lists the character encoding of every file in your workspace.",
    desc_zh: "列出工作区内所有文件的字符编码。",
  },
];

/** Screenshot of vscode-claude-status, shown on the home and About pages. */
export const SHOWCASE = { src: "/assets/img/extensions/claude-status-webview.png", width: 2876, height: 1894 };

/** The first project is shown large, with SHOWCASE. */
export const PROJECTS = [
  {
    name: "vscode-claude-status",
    desc: "Claude Code のトークン使用量とコストを VS Code ステータスバーに表示",
    desc_en: "Shows Claude Code token usage and cost in the VS Code status bar",
    desc_zh: "在 VS Code 状态栏显示 Claude Code 的 Token 用量和费用",
    lang: "TypeScript",
  },
  {
    name: "tmux-claude-status",
    desc: "Claude Code のトークン使用量を tmux ステータスバーに表示",
    desc_en: "Shows Claude Code token usage in the tmux status bar",
    desc_zh: "在 tmux 状态栏显示 Claude Code 的 Token 用量",
    lang: "Python",
  },
  {
    name: "BinSleuth",
    desc: "Rust 製の静的バイナリ解析ツール（ハードニング確認・エントロピー解析）",
    desc_en: "Static binary analysis tool written in Rust (hardening checks, entropy analysis)",
    desc_zh: "Rust 编写的静态二进制分析工具（加固检查、熵分析）",
    lang: "Rust",
  },
  {
    name: "vscode-binsleuth",
    desc: "BinSleuth の解析結果を VS Code 上で可視化",
    desc_en: "Visualizes BinSleuth results in VS Code",
    desc_zh: "在 VS Code 中可视化 BinSleuth 的分析结果",
    lang: "TypeScript",
  },
  {
    name: "vscode-htb-companion",
    desc: "Hack The Box を VS Code で。マシン・メモ・フラグ・AI ヒント",
    desc_en: "Hack The Box in VS Code: machines, notes, flags and AI hints",
    desc_zh: "在 VS Code 中玩 Hack The Box：靶机、笔记、Flag 和 AI 提示",
    lang: "TypeScript",
  },
  {
    name: "vscode-view-charset",
    desc: "ワークスペース内ファイルの文字コードを表示",
    desc_en: "Shows the character encoding of files in your workspace",
    desc_zh: "显示工作区内文件的字符编码",
    lang: "TypeScript",
  },
];

export const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  Python: "#3776ab",
  Rust: "#dea584",
};
