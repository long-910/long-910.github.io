import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import { remarkZennMessage } from "../../src/lib/remark-zenn-message.mjs";
import { remarkCodeTitle } from "../../src/lib/remark-code-title.mjs";
import { remarkMediaPath } from "../../src/lib/remark-media-path.mjs";
import { rehypeExternalLinks } from "../../src/lib/rehype-external-links.mjs";
import { rehypeMermaidWrap } from "../../src/lib/rehype-mermaid-wrap.mjs";

async function md(src: string, frontmatter: Record<string, unknown> = {}) {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkZennMessage)
    .use(remarkMediaPath)
    .use(remarkCodeTitle)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeMermaidWrap)
    .use(rehypeExternalLinks)
    .use(rehypeStringify)
    .process({ value: src, data: { astro: { frontmatter } } });
  return String(file);
}

describe("Zenn :::message / :::details", () => {
  it("converts a one-paragraph message", async () => {
    const html = await md(":::message\nこんにちは\n:::");
    expect(html).toContain('<aside class="callout callout-info">');
    expect(html).toContain("こんにちは");
    expect(html).not.toContain(":::");
  });

  it("converts an alert spanning several blocks", async () => {
    const html = await md(":::message alert\n\n注意 1\n\n- 項目\n\n:::");
    expect(html).toContain('class="callout callout-alert"');
    expect(html).toContain("<li>項目</li>");
    expect(html).not.toContain(":::");
  });

  it("handles a closing ::: swallowed by a list", async () => {
    const html = await md(":::message\n- a\n- b\n:::\n\nafter");
    expect(html).not.toContain(":::");
    expect(html).toMatch(/<aside[^>]*>[\s\S]*<li>b<\/li>[\s\S]*<\/aside>[\s\S]*after/);
  });

  it("converts details with a summary", async () => {
    const html = await md(":::details 開く\n中身\n:::");
    expect(html).toContain('<details class="zenn-details">');
    expect(html).toContain("<summary>開く</summary>");
  });
});

describe("code titles (```lang:filename)", () => {
  it("splits language and filename", async () => {
    const html = await md("```python:agent.py\nprint(1)\n```");
    expect(html).toContain('<div class="code-title">agent.py</div>');
    expect(html).toContain('class="language-python"');
  });

  it("escapes the filename", async () => {
    const html = await md("```js:<b>.js\n1\n```");
    expect(html).toContain('<div class="code-title">&#x3C;b>.js</div>');
    expect(html).not.toContain("<b>");
  });
});

describe("media_subpath", () => {
  it("prefixes relative images only", async () => {
    const html = await md("![a](shot.png) ![b](/abs.png) ![c](https://x.test/c.png)", {
      media_subpath: "/assets/img/posts/",
    });
    expect(html).toContain('src="/assets/img/posts/shot.png"');
    expect(html).toContain('src="/abs.png"');
    expect(html).toContain('src="https://x.test/c.png"');
  });
});

describe("links, images and tables", () => {
  it("opens external links in a new tab but not links to 910.jp", async () => {
    const html = await md("[ext](https://example.com) [own](https://910.jp/about/) [rel](/tags/)");
    expect(html).toContain('<a href="https://example.com" target="_blank" rel="noopener noreferrer">');
    expect(html).toContain('<a href="https://910.jp/about/">');
    expect(html).toContain('<a href="/tags/">');
  });

  it("lazy-loads images", async () => {
    expect(await md("![a](/x.png)")).toContain('loading="lazy" decoding="async"');
  });

  it("wraps tables once for horizontal scrolling", async () => {
    const html = await md("| a | b |\n|---|---|\n| 1 | 2 |");
    expect(html.match(/table-wrap/g)).toHaveLength(1);
    expect(html).toMatch(/<div class="table-wrap"><table>/);
  });
});

describe("mermaid wrapper", () => {
  it("wraps mermaid SVGs in div.mermaid", async () => {
    const html = await md('<svg id="mermaid-0" aria-roledescription="flowchart-v2"><g></g></svg>');
    expect(html).toMatch(/<div class="mermaid"><svg id="mermaid-0"/);
  });

  it("leaves other SVGs alone", async () => {
    expect(await md('<svg id="logo"></svg>')).not.toContain('class="mermaid"');
  });
});
