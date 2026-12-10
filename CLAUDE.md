# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal technical blog at [910.jp](https://910.jp), built with [Astro](https://astro.build/) (static output) and deployed to GitHub Pages. It is also the official website for VS Code publisher **long-kudo**. The site was migrated from Jekyll + Chirpy; all old URLs (`/posts/<slug>/`, `/tags/<tag>/`, `/categories/<cat>/`, `/feed.xml`, `/pageN/`) are kept.

## Commands

```sh
npm install
npm run dev        # dev server at http://localhost:4321 (search index is only built by `npm run build`)
npm run build      # sync-static → astro build → pagefind (search index) into dist/
npm run preview    # serve dist/
npm run check      # astro check (types) + scripts/check-links.mjs (internal links in dist/; run after build)
```

If a change to a remark/rehype plugin does not show up, delete the content cache: `rm -rf .astro node_modules/.astro`.

## Architecture

**Content**
- `_posts/` — Blog posts (`YYYY-MM-DD-slug.md`). Kept at the repository root because the Zenn sync workflow (in the Zenn repo) writes here. URL = `/posts/<file name without date>/`. Loaded by the `posts` collection in `src/content.config.ts` (front matter is permissive: `category`/`categories`, string or list tags, `img_path`/`media_subpath`, dates without offset are treated as JST).
- `images/` — Images for Zenn-synced posts (Git LFS). `assets/` — avatar, favicons, logos, screenshots, certification badges. Strip EXIF (especially GPS) from photos before committing them.
- `src/content/pages/*.md` — Markdown pages (`/uses/`, `/extensions/`, `/privacy-policy/`), rendered by `src/pages/[page].astro`. The extensions and privacy pages have an EN/JA/ZH toggle implemented inline (stored in `localStorage`).
- `src/data/certifications.yml` — Certifications (newest first). Do not add credential verification links: they show the holder's real name.
- `src/data/profile.ts` — Site metadata, social links, stack, extensions, projects.

**Build pipeline**
- `scripts/sync-static.mjs` copies `assets/`, `images/`, `sec_reference/`, `CNAME`, `.nojekyll` and `static/` into `public/` (generated, git-ignored) before every dev/build, and generates `<image>.webp` variants of PNG/JPEG files ≥ 20 KB (max width 1600, cached in `node_modules/.cache/webp`; rules in `src/lib/image-variants.mjs`).
- `static/sw.min.js` / `static/sw.js` — kill-switch service workers that remove the old Chirpy PWA cache for returning visitors. Keep them.
- Markdown plugins (`src/lib/`): `remark-zenn-message.mjs` (Zenn `:::message` / `:::message alert` / `:::details`), `remark-code-title.mjs` (Zenn ```` ```lang:filename ````), `remark-media-path.mjs` (`media_subpath` prefix), `rehype-external-links.mjs` (external links open in a new tab, lazy images, scrollable tables), `rehype-image-size.mjs` (width/height on local images, `<picture>` with the WebP variant). Astro 7 needs `@astrojs/markdown-remark`'s `unified()` processor for these plugins (see `astro.config.mjs`).
- Mermaid code blocks are excluded from Shiki and rendered client-side (`src/scripts/mermaid.ts`) only on posts that contain them.
- `src/pages/og/[slug].png.ts` generates a 1200×630 OGP image per post with satori + resvg (font: `@expo-google-fonts/noto-sans-jp`).
- Search: Pagefind indexes elements marked `data-pagefind-body` (post pages); the ⌘K dialog is `src/components/SearchDialog.astro`.
- HackTheBox stats are read at build time from the GitHub profile README (`long-910/long-910`) with a fallback in `src/lib/htb.ts`.

**Design**
- Global styles and design tokens: `src/styles/global.css` (dark default, `data-theme="light"` variant; toggle persisted in `localStorage`).
- Home is a bento grid (`src/pages/index.astro`); post covers are generated from a per-topic color theme (`themeOf()` in `src/lib/posts.ts`) unless a post has a specific image.
- Tags are normalized when posts are loaded (`src/lib/tags.mjs`): ASCII tags are lowercased and `TAG_ALIASES` merges duplicates (e.g. `githubactions` → `github-actions`); old tag URLs redirect via `redirects` in `astro.config.mjs`. Add new duplicates there instead of editing posts (the Zenn sync rewrites them).

**Deployment**
Pushes to `main` (and a daily schedule, to refresh HTB stats) run `.github/workflows/pages-deploy.yml`: `npm ci` → `astro check` → `npm run build` → link check → deploy to GitHub Pages. Pull requests run the same checks without deploying. Dependabot (`.github/dependabot.yml`) opens weekly npm / GitHub Actions update PRs. GitHub Pages "Source" must be set to **GitHub Actions**.

## Post Front Matter

```yaml
---
title: "Post Title"
date: 2026-01-01 12:00          # no offset = JST
categories: [Tech]              # `category:` also accepted
tags: [tag1, tag2]
image:                          # optional; logo-only.svg means "use the generated cover"
  path: /assets/img/logos/logo-only.svg
  alt: description
media_subpath: /assets/img/screenshots  # optional base path for relative images (`img_path` also accepted)
pin: true                       # optional, show in "Pinned" on the home page
comments: false                 # optional, hide utterances comments
---
```

Posts cross-posted from Zenn include a note linking back to the original Zenn article.
