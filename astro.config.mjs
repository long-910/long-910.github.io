// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import { remarkZennMessage } from "./src/lib/remark-zenn-message.mjs";
import { remarkMediaPath } from "./src/lib/remark-media-path.mjs";
import { remarkCodeTitle } from "./src/lib/remark-code-title.mjs";
import { rehypeExternalLinks } from "./src/lib/rehype-external-links.mjs";

export default defineConfig({
  site: "https://910.jp",
  trailingSlash: "always",
  build: { format: "directory" },
  // Static files (assets/, images/, CNAME, ...) are copied into public/ by scripts/sync-static.mjs
  publicDir: "public",
  markdown: {
    syntaxHighlight: { type: "shiki", excludeLangs: ["mermaid", "math"] },
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
      wrap: false,
      langAlias: { env: "dotenv", console: "shellsession", terminal: "shellsession", sh: "bash", zsh: "bash" },
    },
    processor: unified({
      remarkPlugins: [remarkZennMessage, remarkMediaPath, remarkCodeTitle],
      rehypePlugins: [rehypeExternalLinks],
      smartypants: false,
    }),
  },
});
