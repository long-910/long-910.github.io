# 910.jp

[910.jp](https://910.jp/) — tech blog of long-910 and the official website of VS Code publisher **long-kudo**.

[![Build and Deploy](https://github.com/long-910/long-910.github.io/actions/workflows/pages-deploy.yml/badge.svg)](https://github.com/long-910/long-910.github.io/actions/workflows/pages-deploy.yml)
[![Sponsor](https://img.shields.io/badge/Sponsor-GitHub-pink?logo=github)](https://github.com/sponsors/long-910)

Built with [Astro](https://astro.build/) as a fully static site and deployed to GitHub Pages.

- **Fast** — no client framework; Mermaid diagrams, OG images and WebP variants are generated at build time. Lighthouse 100 on the main pages.
- **Tested** — unit tests (Vitest), end-to-end and accessibility tests (Playwright + axe, dark and light themes), internal link check and Lighthouse CI on every pull request.
- **Secure** — Content-Security-Policy with hashed inline scripts, least-privilege GitHub Actions audited by zizmor, a post linter that rejects photos with GPS data. See [SECURITY.md](SECURITY.md).

## Usage

Requires Node.js 22.12+ (see `.nvmrc`).

```sh
npm install
npm run dev          # http://localhost:4321
npm run build        # static site + search index in dist/
npm run check        # type check + internal link check (after build)
npm run lint         # ESLint + Prettier
npm run lint:content # posts: front matter, images, similar tags, GPS data
npm test             # unit tests
npm run test:e2e     # end-to-end + accessibility tests (after build; needs Chromium: npx playwright install chromium)
npx lhci autorun     # Lighthouse (after build)
```

## Repository layout

```text
_posts/            Blog posts (YYYY-MM-DD-slug.md). Synced from Zenn, so they stay at the root
images/            Images of Zenn-synced posts (Git LFS)
assets/            Avatar, favicons, logos, screenshots, certification badges
static/            Files copied as-is (robots.txt, security.txt, service-worker kill switch)
sec_reference/     Password-protected reference page
src/
  pages/           Routes (home, posts, archives, tags, categories, series, en, feed, sitemap, OG images)
  components/      UI components
  layouts/         Base layout (meta tags, theme, analytics)
  lib/             Content helpers and remark/rehype plugins
  data/            Profile, certifications, series
  content/pages/   Markdown pages (uses, extensions, privacy policy)
  styles/          Global styles and design tokens
scripts/           Build helpers (static sync, CSP, link check, post lint)
tests/             unit/ (Vitest) and e2e/ (Playwright)
```

## Writing posts

Posts are written in the Zenn repository and synced into `_posts/`. Supported Markdown extras: Zenn `:::message` / `:::details`, ` ```lang:filename `, Mermaid. To group posts into a series, add them to `src/data/series.ts`; to merge duplicate tags, add them to `src/lib/tags.mjs`.

## License

This work is published under [MIT](LICENSE) License.
