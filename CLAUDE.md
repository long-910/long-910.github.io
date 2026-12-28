# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal technical blog at [910.jp](https://910.jp), built with [Astro](https://astro.build/) (static output) and deployed to GitHub Pages. It is also the official website for VS Code publisher **long-kudo**. The site was migrated from Jekyll + Chirpy; all old URLs (`/posts/<slug>/`, `/tags/<tag>/`, `/categories/<cat>/`, `/feed.xml`, `/pageN/`) are kept.

## Commands

```sh
npm install
npm run dev        # dev server at http://localhost:4321 (search index is only built by `npm run build`)
npm run build      # sync-static → astro build → CSP meta (scripts/csp.mjs) → pagefind (search index) into dist/
npm run preview    # serve dist/
npm run check      # astro check (types) + scripts/check-links.mjs (internal links in dist/; run after build)
npm run lint       # ESLint + Prettier (`npm run format` fixes)
npm run lint:content  # posts: front matter, missing images, similar tags, photos with GPS EXIF
npm test           # Vitest unit tests (tests/unit)
npm run test:e2e   # Playwright E2E + axe accessibility tests against dist/ (run after build)
npx lhci autorun   # Lighthouse CI with score thresholds (lighthouserc.json)
```

If a change to a remark/rehype plugin does not show up, delete the content cache: `rm -rf .astro node_modules/.astro`.

## Architecture

**Content**

- `_posts/` — Blog posts (`YYYY-MM-DD-slug.md`). Kept at the repository root because the Zenn sync workflow (in the Zenn repo) writes here. URL = `/posts/<file name without date>/`. Loaded by the `posts` collection in `src/content.config.ts` (front matter is permissive: `category`/`categories`, string or list tags, `img_path`/`media_subpath`, dates without offset are treated as JST).
- `images/` — Images for Zenn-synced posts (Git LFS). `assets/` — avatar, favicons, logos, screenshots, certification badges. Strip EXIF (especially GPS) from photos before committing them.
- `src/content/pages/*.md` — Markdown pages (`/uses/`, `/extensions/`, `/privacy-policy/`), rendered by `src/pages/[page].astro`. The extensions and privacy pages have an EN/JA/ZH toggle implemented inline (stored in `localStorage`).
- `src/data/certifications.yml` — Certifications (newest first). Do not add credential verification links: they show the holder's real name.
- `sec_reference/` must not be published: it was removed from the site and is ignored by git (a workflow in another repository used to push it here).
- `src/data/profile.ts` — Site metadata, social links, stack, extensions, projects.
- `src/data/series.ts` — Post series (ordered by date when shown).
- `src/data/security-news/` — Security news digest (`news.json`) and glossary (`glossary.json`), copied from the private `long-910/security-news` repository with `node scripts/sync-security-news.mjs <path to its checkout>` (the script validates categories, tags, terms and https sources before copying). Rendered at `/security-news/` (filter by keyword, category, severity, tag; mirrored in `?q=&cat=&sev=&tag=`) and `/security-news/glossary/` by `src/lib/security-news.ts`; `/security-news/glossary/graph/` draws how terms relate (`src/lib/term-graph.ts` builds the edges and a build-time layout; `src/lib/term-layout.ts` is the force layout, also re-run in the browser to fit tall screens). The daily data arrives through `scripts/publish_site.sh` in `security-news`. Do not edit the JSON here by hand: change it in `security-news` and sync.

**Build pipeline**

- `scripts/sync-static.mjs` copies `assets/`, `images/`, `CNAME`, `.nojekyll` and `static/` into `public/` (generated, git-ignored) before every dev/build, and generates `<image>.webp` variants of PNG/JPEG files ≥ 20 KB (max width 1600, cached in `node_modules/.cache/webp`; rules in `src/lib/image-variants.mjs`).
- `static/sw.min.js` / `static/sw.js` — kill-switch service workers that remove the old Chirpy PWA cache for returning visitors. Keep them.
- Markdown plugins (`src/lib/`): `remark-zenn-message.mjs` (Zenn `:::message` / `:::message alert` / `:::details`), `remark-code-title.mjs` (Zenn ` ```lang:filename `), `remark-media-path.mjs` (`media_subpath` prefix), `rehype-external-links.mjs` (external links open in a new tab, lazy images, scrollable tables), `rehype-image-size.mjs` (width/height on local images, `<picture>` with the WebP variant). Astro 7 needs `@astrojs/markdown-remark`'s `unified()` processor for these plugins (see `astro.config.mjs`).
- Mermaid code blocks are rendered to inline SVG at build time by `rehype-mermaid` (needs Playwright's Chromium; `npx playwright install chromium`), wrapped by `rehype-mermaid-wrap.mjs`. `package.json` `overrides` makes it use the same mermaid version as the project.
- External images in `certifications.yml` and post `image:` front matter are downloaded at build time into `public/assets/remote/` (`src/lib/remote-assets.mjs`); if a download fails the original URL is kept.
- `scripts/csp.mjs` adds a Content-Security-Policy `<meta>` to every page with SHA-256 hashes of inline scripts. Do not add inline event handlers (`onclick=`) — use `<script>` + `addEventListener`. New third-party origins must be added to the lists in that script.
- Post pages (`src/pages/posts/[slug].astro`): posts 1+ year old get an outdated-content notice (`staleYears()` in `src/lib/posts.ts`; counted from front matter `last_modified_at` or `date`, not the git date, because the Zenn sync rewrites files), a collapsible TOC below 1000px wide, and a zoom dialog for images shown smaller than their real size.
- Structured data (JSON-LD) comes from `src/lib/jsonld.ts`. Series are defined in `src/data/series.ts` (`/series/`, a box on each post).
- OGP images (1200×630, satori + resvg, drawn by `src/lib/og.ts`): `src/pages/og/[slug].png.ts` makes one per post; `src/pages/og/pages/[id].png.ts` makes the cards listed in `src/lib/og-pages.ts` (home, About, Certifications in each language, security news, glossary, graph, CTF). Pass `image={ogPage("…")}` to `BaseLayout`; pages without one use the home card of their language. Fonts: `@expo-google-fonts/noto-sans-jp`, plus `noto-sans-sc` for Chinese cards (Simplified-only characters are not in the Japanese font).
- Search: Pagefind indexes elements marked `data-pagefind-body` (post pages); the ⌘K dialog is `src/components/SearchDialog.astro`.
- HackTheBox stats are read at build time from the GitHub profile README (`long-910/long-910`) with a fallback in `src/lib/htb.ts`.

**Languages**

- Japanese is the default (no prefix); English is under `/en/`, Simplified Chinese under `/zh/` (`html lang="zh-Hans"`). Helpers, UI strings and the list of translated pages are in `src/i18n/index.ts`.
- Translated pages: home, About and Certifications. Every language uses the same layout and components (translate the text, never fork the design). Each page body is a component in `src/components/pages/` with a `lang` prop; the files in `src/pages/`, `src/pages/en/` and `src/pages/zh/` only pick the language. Add a page to `LOCALIZED_PAGES` when it exists in all three languages (hreflang alternates, sitemap and the language menu use that list).
- Header, footer and search dialog strings follow the URL's language. The header language menu goes to the same page in the other language when it is translated, to `?lang=` on pages with an in-page EN / JA / ZH toggle (extensions, privacy policy), otherwise to that language's home.
- Posts, the security news digest and the glossary are Japanese only. `desc_en` / `desc_zh` in `src/data/profile.ts` translate extension and project descriptions.

**Design**

- Global styles and design tokens: `src/styles/global.css` (dark default, `data-theme="light"` variant; toggle persisted in `localStorage`).
- Home opens with a plain hero (who the site is by, main links) above a bento grid (`src/components/pages/HomePage.astro`); home and About show the same product screenshot (`SHOWCASE` in `src/data/profile.ts`). Put `:hover` rules inside `@media (hover: hover) and (pointer: fine)` and give controls an `:active` state; post covers are generated from a per-topic color theme (`themeOf()` in `src/lib/posts.ts`) unless a post has a specific image.
- Tags are normalized when posts are loaded (`src/lib/tags.mjs`): ASCII tags are lowercased and `TAG_ALIASES` merges duplicates (e.g. `githubactions` → `github-actions`); old tag URLs redirect via `redirects` in `astro.config.mjs`. Add new duplicates there instead of editing posts (the Zenn sync rewrites them).

**Agent skills**

- `.claude/skills/` — third-party design skills, vendored from `emilkowalski/skills` and `Leonxlnx/taste-skill` (sources and versions in its `README.md`). Not part of the site; ignored by ESLint and Prettier. Do not edit them here. The rules in this file (design tokens, CSP, same layout in every language) win over a skill's advice.

**Deployment**
Pushes to `main` (and a daily schedule, to refresh HTB stats) run `.github/workflows/pages-deploy.yml`: `npm ci` → `astro check` → `npm run build` → link check → deploy to GitHub Pages. Pull requests run the same checks without deploying: a `lint` job (ESLint/Prettier, astro check, post lint, unit tests, zizmor) and a `build` job (build, link check, Playwright E2E, Lighthouse CI). Jobs use least-privilege `permissions`; `.github/zizmor.yml` allows GitHub's own `actions/*` to be pinned by tag. Dependabot (`.github/dependabot.yml`) opens weekly npm / GitHub Actions update PRs. GitHub Pages "Source" must be set to **GitHub Actions**.

## Post Front Matter

```yaml
---
title: "Post Title"
date: 2026-01-01 12:00 # no offset = JST
categories: [Tech] # `category:` also accepted
tags: [tag1, tag2]
image: # optional; logo-only.svg means "use the generated cover"
  path: /assets/img/logos/logo-only.svg
  alt: description
media_subpath: /assets/img/screenshots # optional base path for relative images (`img_path` also accepted)
pin: true # optional, show in "Pinned" on the home page
comments: false # optional, hide utterances comments
evergreen: true # optional, hide the "written N years ago" notice (shown when last_modified_at or date is 1+ year old)
---
```

Posts cross-posted from Zenn include a note linking back to the original Zenn article.
