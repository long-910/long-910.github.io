// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import { remarkZennMessage } from "./src/lib/remark-zenn-message.mjs";
import { remarkMediaPath } from "./src/lib/remark-media-path.mjs";
import { remarkCodeTitle } from "./src/lib/remark-code-title.mjs";
import { rehypeExternalLinks } from "./src/lib/rehype-external-links.mjs";
import { rehypeImageSize } from "./src/lib/rehype-image-size.mjs";
import { tagRedirects } from "./src/lib/tags.mjs";
import rehypeMermaid from "rehype-mermaid";
import { rehypeMermaidWrap } from "./src/lib/rehype-mermaid-wrap.mjs";

export default defineConfig({
  site: "https://910.jp",
  trailingSlash: "always",
  build: { format: "directory" },
  // Static files (assets/, images/, CNAME, ...) are copied into public/ by scripts/sync-static.mjs
  publicDir: "public",
  // Merged tags keep their old URLs (src/lib/tags.mjs)
  redirects: tagRedirects(),
  markdown: {
    syntaxHighlight: { type: "shiki", excludeLangs: ["mermaid", "math"] },
    shikiConfig: {
      themes: { light: "github-light-default", dark: "github-dark-default" },
      defaultColor: false,
      wrap: false,
      transformers: [
        {
          // github-light-default comments (#6E7781) are below WCAG AA contrast on the code background.
          name: "comment-contrast",
          span(node) {
            const style = node.properties?.style;
            if (typeof style === "string")
              node.properties.style = style.replace("--shiki-light:#6E7781", "--shiki-light:#57606A");
          },
        },
      ],
      langAlias: { env: "dotenv", console: "shellsession", terminal: "shellsession", sh: "bash", zsh: "bash" },
    },
    processor: unified({
      remarkPlugins: [remarkZennMessage, remarkMediaPath, remarkCodeTitle],
      rehypePlugins: [
        // ```mermaid blocks become inline SVG at build time (uses Playwright's Chromium).
        [rehypeMermaid, { strategy: "inline-svg", mermaidConfig: { theme: "default" } }],
        rehypeMermaidWrap,
        rehypeExternalLinks,
        rehypeImageSize,
      ],
      smartypants: false,
    }),
  },
});
