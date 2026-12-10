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

export const LINKS = [
  { name: "GitHub", url: "https://github.com/long-910", icon: "github" },
  { name: "X", url: "https://twitter.com/long_910", icon: "x" },
  { name: "Zenn", url: "https://zenn.dev/long910", icon: "zenn" },
  { name: "HackTheBox", url: "https://app.hackthebox.com/users/698457", icon: "htb" },
  { name: "Sponsor", url: "https://github.com/sponsors/long-910", icon: "heart" },
  { name: "RSS", url: "/feed.xml", icon: "rss" },
] as const;

export const STACK = ["Rust", "C++", "TypeScript", "Python", "RTOS", "Arm"];

export const EXTENSIONS = [
  {
    id: "vscode-claude-status",
    name: "Claude Status",
    desc: "Claude Code のトークン使用量とコストをステータスバーに表示",
  },
  {
    id: "vscode-binsleuth",
    name: "BinSleuth",
    desc: "セクションマップ・エントロピー・セキュリティフラグを VS Code で",
  },
  { id: "vscode-view-charset", name: "View Charset", desc: "ワークスペース内の全ファイルの文字コードを一覧表示" },
];

export const PROJECTS = [
  {
    name: "vscode-claude-status",
    desc: "Claude Code のトークン使用量とコストを VS Code ステータスバーに表示",
    lang: "TypeScript",
  },
  { name: "tmux-claude-status", desc: "Claude Code のトークン使用量を tmux ステータスバーに表示", lang: "Python" },
  { name: "BinSleuth", desc: "Rust 製の静的バイナリ解析ツール（ハードニング確認・エントロピー解析）", lang: "Rust" },
  { name: "vscode-binsleuth", desc: "BinSleuth の解析結果を VS Code 上で可視化", lang: "TypeScript" },
  {
    name: "vscode-htb-companion",
    desc: "Hack The Box を VS Code で。マシン・メモ・フラグ・AI ヒント",
    lang: "TypeScript",
  },
  { name: "vscode-view-charset", desc: "ワークスペース内ファイルの文字コードを表示", lang: "TypeScript" },
];

export const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  Python: "#3776ab",
  Rust: "#dea584",
};
