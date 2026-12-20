import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";

const PAGES = [
  "/",
  "/archives/",
  "/tags/",
  "/tags/security/",
  "/categories/",
  "/about/",
  "/certifications/",
  "/security-news/",
  "/security-news/glossary/",
  "/security-news/glossary/graph/",
  "/security-news/weekly/",
  "/security-news/weekly/2026-12-14/",
  "/ctf/",
  "/extensions/",
  "/uses/",
  "/privacy-policy/",
  "/series/",
  "/series/claude-code/",
  "/en/",
  "/en/about/",
  "/en/certifications/",
  "/zh/",
  "/zh/about/",
  "/zh/certifications/",
  "/posts/uv-python/",
  "/posts/claude-code-3d-printing/",
];

for (const path of PAGES) {
  test(`${path} renders @mobile`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("header.site-header, header").first()).toBeVisible();
    await expect(page.locator("h1").first()).toBeVisible();
    // no horizontal scrolling caused by the layout
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  for (const theme of ["dark", "light"] as const) {
    test(`${path} has no serious accessibility violations (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const { violations } = await new AxeBuilder({ page })
        .exclude(".mermaid") // generated diagrams
        .analyze();
      const serious = violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map(
          (v) =>
            `${v.id}: ${v.nodes
              .map((n) => n.target.join(" "))
              .slice(0, 3)
              .join(", ")}`,
        );
      expect(serious).toEqual([]);
    });
  }
}

test("theme toggle switches and persists", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  const before = await html.getAttribute("data-theme");
  await page.locator("[data-theme-toggle]").click();
  const after = await html.getAttribute("data-theme");
  expect(after).not.toBe(before);
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", after!);
});

test("search finds posts", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  await page.keyboard.type("claude");
  await expect(page.locator(".search-dialog a").first()).toBeVisible();
  expect(await page.locator(".search-dialog a").count()).toBeGreaterThan(3);
});

test("post page: toc, copy button, mermaid and webp images", async ({ page }) => {
  await page.goto("/posts/uv-python/");
  await expect(page.locator("aside.toc a").first()).toBeVisible();
  await expect(page.locator("#post-content pre .copy-btn").first()).toBeAttached();
  await expect(page.locator("#post-content .mermaid svg").first()).toBeVisible();
  await page.goto("/posts/claude-code-3d-printing/");
  await expect(page.locator('#post-content picture source[type="image/webp"]').first()).toBeAttached();
  await expect(page.locator("#post-content img").first()).toHaveAttribute("width", /\d+/);
});

test("post page has structured data", async ({ page }) => {
  await page.goto("/posts/uv-python/");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  const types = ld["@graph"].map((n: { "@type": string }) => n["@type"]);
  expect(types).toEqual(expect.arrayContaining(["BlogPosting", "BreadcrumbList"]));
});

test("language switch on the extensions page", async ({ page }) => {
  await page.goto("/extensions/");
  await page.locator('.lang-switch button[data-lang="ja"]').click();
  await expect(page.locator("#content-ja")).toBeVisible();
  await expect(page.locator("#content-en")).toBeHidden();
  await page.reload();
  await expect(page.locator("#content-ja")).toBeVisible();
});

test("language menu switches to the same page in Chinese and back", async ({ page }) => {
  await page.goto("/about/");
  await page.locator("[data-lang-menu] summary").click();
  await page.locator('[data-lang-menu] a[hreflang="zh-Hans"]').click();
  await expect(page).toHaveURL(/\/zh\/about\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
  await expect(page.locator("h1")).toBeVisible();
  await page.locator("[data-lang-menu] summary").click();
  await page.locator('[data-lang-menu] a[hreflang="ja"]').click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
});

test("translated pages list their language versions", async ({ page }) => {
  await page.goto("/en/certifications/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  for (const [hl, href] of [
    ["ja", "https://910.jp/certifications/"],
    ["en", "https://910.jp/en/certifications/"],
    ["zh-Hans", "https://910.jp/zh/certifications/"],
  ])
    await expect(page.locator(`link[rel="alternate"][hreflang="${hl}"]`)).toHaveAttribute("href", href);
});

test("?lang= picks the language on the extensions page", async ({ page }) => {
  await page.goto("/extensions/?lang=zh");
  await expect(page.locator("#content-zh")).toBeVisible();
  await expect(page.locator("#content-ja")).toBeHidden();
});

test("merged tags redirect to the new tag page", async ({ page }) => {
  await page.goto("/tags/githubactions/");
  await expect(page).toHaveURL(/\/tags\/github-actions\/$/);
});

test("old pagination URLs redirect to the archive", async ({ page }) => {
  await page.goto("/page2/");
  await expect(page).toHaveURL(/\/archives\/$/);
});

test("unknown pages show the 404 page", async ({ page }) => {
  const res = await page.goto("/no-such-page/");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toBeVisible();
});

test("mobile menu opens @mobile", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  await page.locator(".menu-btn").click();
  await expect(page.locator("#site-nav")).toBeVisible();
});

test("archive filter narrows the list", async ({ page }) => {
  await page.goto("/archives/");
  const visible = page.locator(".archive li:not([hidden])");
  const total = await visible.count();
  await page.locator("#archive-filter").fill("claude code");
  await expect.poll(() => visible.count()).toBeLessThan(total);
  expect(await visible.count()).toBeGreaterThan(0);
  await page.locator("#archive-filter").fill("security");
  await expect.poll(() => visible.count()).toBeGreaterThan(5);
});

test("series box links the posts of a series", async ({ page }) => {
  await page.goto("/posts/claude-code-skills/");
  const box = page.locator(".series-box");
  await expect(box).toBeVisible();
  await expect(box.locator("[aria-current=page]")).toHaveText(/Skill/);
  await expect(box.locator("a[href='/series/claude-code/']")).toBeVisible();
});

test("English page declares its language and alternates", async ({ page }) => {
  await page.goto("/en/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("link[rel=alternate][hreflang=ja]")).toHaveAttribute("href", "https://910.jp/");
});

test("heading anchors are added to posts", async ({ page }) => {
  await page.goto("/posts/uv-python/");
  const a = page.locator("#post-content h2 .heading-anchor").first();
  await expect(a).toHaveAttribute("href", /^#.+/);
});

test("security news filters by tag and keyword, and links to the glossary", async ({ page }) => {
  await page.goto("/security-news/");
  const items = page.locator(".news .item");
  const total = await items.count();
  expect(total).toBeGreaterThan(0);
  await page.locator(".news .item [data-tag-link]").first().click();
  await expect(page).toHaveURL(/[?&]tag=/);
  const visible = page.locator(".news .item:not([hidden])");
  expect(await visible.count()).toBeLessThanOrEqual(total);
  await page.locator("#news-filter input[name=q]").fill("zzzz-no-such-news");
  await expect(page.locator("#news-empty")).toBeVisible();
  await page.locator("#news-filter button[type=reset]").click();
  await expect(visible).toHaveCount(total);
  const term = page.locator(".news .item a.chip.term").first();
  const href = await term.getAttribute("href");
  expect(href).toMatch(/^\/security-news\/glossary\/#/);
  await page.goto(href!);
  await expect(page.locator(`.glossary .term${href!.slice(href!.indexOf("#"))}`)).toBeVisible();
});

test("term graph selects a term and shows its definition and news", async ({ page }) => {
  await page.goto("/security-news/glossary/graph/");
  const node = page.locator('#term-graph .node[data-rank="0"]').first();
  const id = await node.getAttribute("data-id");
  // Click the circle itself: the node's box also covers its label, and the middle of
  // that box can fall on a neighbouring term once the layout changes with new data.
  await node.locator(".dot").click();
  await expect(page).toHaveURL(new RegExp(`[?&]term=${id}`));
  await expect(page.locator("#graph-panel h2")).toBeVisible();
  await expect(page.locator("#graph-panel .foot a")).toHaveAttribute("href", `/security-news/glossary/#${id}`);
  await expect(page.locator("#graph-panel .trend")).toBeVisible();
  await expect(page.locator("#term-graph")).toHaveClass(/focus/);
  const neighbour = page.locator("#graph-panel .chips button").first();
  if (await neighbour.count()) {
    await neighbour.click();
    await expect(page).not.toHaveURL(new RegExp(`[?&]term=${id}(&|$)`));
  }
});

test("term graph search, filters and route are kept in the URL", async ({ page }) => {
  await page.goto("/security-news/glossary/graph/");
  await page.fill("#graph-find", "KEV");
  await page.press("#graph-find", "Enter");
  await expect(page).toHaveURL(/[?&]term=kev/);
  await expect(page.locator('#term-graph .node.sel[data-id="kev"]')).toHaveCount(1);
  await page.selectOption("#graph-filters select[name=period]", "7");
  await expect(page).toHaveURL(/[?&]period=7/);
  await page.selectOption("#graph-filters select[name=period]", "");
  await page.fill("#graph-panel .route input", "ランサムウェア");
  await page.click("#graph-panel .route button");
  await expect(page).toHaveURL(/[?&]to=ransomware/);
  await expect(page.locator("#graph-panel .path")).toBeVisible();
  await page.goto("/security-news/glossary/graph/?term=kev&cat=vuln&co=0");
  await expect(page.locator("#graph-filters select[name=cat]")).toHaveValue("vuln");
  await expect(page.locator("#graph-filters input[name=co]")).not.toBeChecked();
  await expect(page.locator("#graph-panel h2")).toContainText("KEV");
});

test("home page introduces the security news section", async ({ page }) => {
  await page.goto("/");
  const tile = page.locator("section.secnews");
  await expect(tile.getByRole("heading", { level: 2 })).toBeVisible();
  await expect(tile.locator(".sn-latest li")).toHaveCount(3);
  await expect(tile.locator('a[href="/security-news/"]')).toBeVisible();
  await expect(tile.locator('a[href="/security-news/glossary/"]')).toBeVisible();
  await expect(tile.locator(".sn-graph")).toHaveAttribute("href", "/security-news/glossary/graph/");
  await expect(tile.locator(".sn-graph")).toHaveAccessibleName(/TERM GRAPH.*用語の関係図/);
});

test("old posts show an outdated-content notice, recent ones do not", async ({ page }) => {
  await page.goto("/posts/dinamica/");
  await expect(page.locator(".stale-notice")).toContainText("年以上前");
  await page.goto("/posts/claude-code-3d-printing/");
  await expect(page.locator(".stale-notice")).toHaveCount(0);
});

test("mobile table of contents jumps to a section and closes @mobile", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/posts/uv-python/");
  await expect(page.locator("aside.toc")).toBeHidden();
  const toc = page.locator("details.toc-mobile");
  await toc.locator("summary").click();
  const link = toc.locator("a").nth(1);
  const hash = await link.getAttribute("href");
  await link.click();
  await expect.poll(() => page.evaluate(() => decodeURIComponent(location.hash))).toBe(hash);
  await expect(toc).not.toHaveAttribute("open");
});

test("large post images open in a zoom dialog", async ({ page }) => {
  await page.goto("/posts/claude-code-3d-printing/");
  const img = page.locator("#post-content img.zoomable").first();
  await img.scrollIntoViewIfNeeded();
  await expect(img).toHaveAttribute("role", "button");
  await img.click();
  const dialog = page.locator("#img-zoom");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("img")).toHaveAttribute("src", /\.(webp|png|jpe?g)$/);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(img).toBeFocused();
});
