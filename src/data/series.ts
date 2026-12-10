// Post series. Posts are listed oldest first; a post can belong to one series.
// Slugs are post ids (file name without the date). Unknown slugs fail the build.
export const SERIES = [
  {
    id: "claude-code",
    title: "Claude Code 実践ガイド",
    description: "Hooks・Skill・Agent Teams・MCP など、Claude Code を日々の開発で使い倒すための記事。",
    posts: [
      "claude-code-hooks",
      "claude-code-skills",
      "claude-code-agent-teams",
      "claude-code-remote-control",
      "claude-code-usage-limit",
      "mcp-introduction",
      "mcp-servers-practical",
      "claude-code-3d-printing",
    ],
  },
  {
    id: "security-study",
    title: "セキュリティ学習ノート",
    description: "CEH の学習から始めた、攻撃手法・ツール・検証環境・レポーティングまでの記録。",
    posts: [
      "ceh-terminology-guide",
      "ceh-tools-guide",
      "security-terms-overview",
      "kali-vs-parrot",
      "parrot-os-utm-mac-guide",
      "hashcat-mac-m5",
      "john-the-ripper-mac-m5",
      "sqlmap-introduction",
      "owasp-zap",
      "sysreptor",
    ],
  },
  {
    id: "my-tools",
    title: "自作ツール開発記",
    description: "VS Code 拡張機能、CLI、Web アプリなど、自分で作って公開したツールの紹介と開発記録。",
    posts: [
      "vscode-claude-status",
      "claude-tmux-status",
      "binsleuth",
      "graphhub-introduction",
      "github-leak-check",
      "chrome-reclip-impl",
      "merge-pdf",
      "python-csv-merge-tool",
    ],
  },
  {
    id: "blog-automation",
    title: "Zenn × GitHub ブログ自動化",
    description: "Zenn を起点に、GitHub Pages・Qiita・はてな・note へ記事を自動で届ける仕組み。",
    posts: ["zenn-github-integration", "zenn-github-pages-sync-ci", "multi-platform-blog-strategy"],
  },
] as const;
