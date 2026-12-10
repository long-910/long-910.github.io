# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a personal technical blog at [910.jp](https://910.jp) built with [Jekyll](https://jekyllrb.com/) using the [Chirpy theme](https://github.com/cotes2020/jekyll-theme-chirpy). It also serves as the official website for VS Code publisher **long-kudo**.

## Commands

**Local development server:**
```sh
bundle exec jekyll s
```
Access at <http://127.0.0.1:4000>

**Production build:**
```sh
bundle exec jekyll b
```

**Run HTML proofer (link/HTML validation, same as CI):**
```sh
bundle exec htmlproofer _site \
  --disable-external=true \
  --ignore-urls "/^http:\/\/127.0.0.1/,/^http:\/\/0.0.0.0/,/^http:\/\/localhost/"
```

**Install dependencies:**
```sh
bundle install
```

## Architecture

**Content structure:**
- `_posts/` — Blog posts, named `YYYY-MM-DD-slug.md`. Posts are written in Markdown with YAML front matter.
- `_tabs/` — Static pages shown in the sidebar (About, Certifications, Archives, Uses, Categories, Tags, Extensions, Privacy Policy). Sidebar order is controlled by `order:` in each file's front matter.
- `_layouts/home.html` — Overrides the Chirpy home layout to add small Extensions / Certifications links above the post list.
- `_includes/footer.html` — Overrides the Chirpy footer to add "Official VS Code Extension Publisher: long-kudo".
- `_data/contact.yml` — Sidebar social/contact links. `_data/share.yml` — Post share buttons.
- `_data/certifications.yml` — Certification list (newest first). Rendered by `_includes/certifications.html` on `/certifications/` and the About page. To add a certification, add an entry here (badge images go in `assets/img/certifications/`).
- `_plugins/posts-lastmod-hook.rb` — Jekyll hook that auto-sets `last_modified_at` from git history for posts with more than one commit.
- `_plugins/post-compat-hook.rb` — Maps the legacy `img_path` front matter key to `media_subpath`, and sets `mermaid: true` automatically for posts containing a ```` ```mermaid ```` block.

When overriding theme files (`_layouts/`, `_includes/`), start from the same file in the installed gem version (`bundle info --path jekyll-theme-chirpy`) so the override stays in sync after theme upgrades.

**Multilingual support:**
The extensions page (`_tabs/extensions.md`) contains both English and Japanese content in a single file, toggled client-side via JavaScript. The selected language is persisted in `localStorage` and auto-detected from `navigator.language` on first visit.

**Deployment:**
Pushes to `main` trigger `.github/workflows/pages-deploy.yml`, which builds with `JEKYLL_ENV=production` and deploys to GitHub Pages automatically.

**Theme:** `jekyll-theme-chirpy ~> 7.6`. Static assets (JS/CSS) are loaded from the jsDelivr CDN (self-hosting via the `assets/lib` submodule is disabled).

## Post Front Matter

Typical post front matter:
```yaml
---
layout: post        # optional, defaults to 'post' for _posts
title: "Post Title"
date: 2026-01-01 12:00:00 +0900
categories: [Category]
tags: [tag1, tag2]
media_subpath: /assets/img/screenshots  # optional image base path (Chirpy 7; `img_path` is still accepted)
image:
  path: image.png
  alt: description
---
```

Posts cross-posted from Zenn include a note linking back to the original Zenn article.
