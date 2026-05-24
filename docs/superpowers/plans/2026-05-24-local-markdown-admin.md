# Local Markdown Admin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local Markdown/JSON admin workflow and static Astro frontend generation for GitHub Pages hosting.

**Architecture:** `apps/admin` is a local-only Node server that reads and writes `content/`. `apps/web` reads those same content files during Astro static generation. Production deploys only `apps/web/dist`.

**Tech Stack:** Astro, TypeScript, Node.js HTTP server, Markdown files, JSON files, pnpm workspace scripts.

---

### Task 1: Local Content Reader

**Files:**
- Create: `apps/web/src/lib/localContent.mjs`
- Create: `apps/web/src/lib/localContent.test.mjs`
- Modify: `apps/web/src/lib/content.ts`
- Modify: `apps/web/package.json`

- [ ] Write a failing `node:test` test that creates temporary content files, reads them through `loadLocalContent`, and asserts post sorting, relationship resolution, and Markdown HTML conversion.
- [ ] Run `node --test apps/web/src/lib/localContent.test.mjs` and verify the module is missing.
- [ ] Implement `localContent.mjs` with frontmatter parsing, JSON loading, Markdown conversion, and local content normalization.
- [ ] Run the test and verify it passes.
- [ ] Wire `content.ts` to use local files before fallback content.

### Task 2: Content Migration

**Files:**
- Create: `content/posts/personal-blog-writing-system.md`
- Create: `content/posts/neural-expressive-blog-interface.md`
- Create: `content/posts/astro-sanity-separated-blog.md`
- Create: `content/categories.json`
- Create: `content/tags.json`
- Create: `content/site.json`

- [ ] Convert existing fallback categories and tags into JSON.
- [ ] Convert existing fallback posts into Markdown files with frontmatter.
- [ ] Run the content reader test and Astro check.

### Task 3: Local Admin

**Files:**
- Create: `apps/admin/package.json`
- Create: `apps/admin/server.mjs`
- Create: `apps/admin/public/index.html`
- Create: `apps/admin/public/styles.css`
- Create: `apps/admin/public/app.js`
- Modify: `package.json`
- Modify: `pnpm-workspace.yaml`

- [ ] Add a dependency-free Node HTTP server.
- [ ] Add endpoints for site settings, posts list, single post read, post save, post delete, metadata read, and static build.
- [ ] Add a local admin UI with settings fields, post list, metadata fields, Markdown editor, preview, save/delete, and build button.
- [ ] Add root scripts for `pnpm dev:admin`, `pnpm build:web`, and `pnpm build:site`.

### Task 4: GitHub Pages Documentation

**Files:**
- Modify: `README.md`
- Create: `.github/workflows/github-pages.yml`

- [ ] Document local editing, static build, and GitHub Pages deployment.
- [ ] Add a GitHub Actions workflow that installs pnpm dependencies, runs `pnpm build`, and uploads `apps/web/dist`.

### Task 5: Verification

**Files:**
- No source edits expected.

- [ ] Run `node --test apps/web/src/lib/localContent.test.mjs`.
- [ ] Run `pnpm --filter @neural-blog/web check`.
- [ ] Run `pnpm --filter @neural-blog/web build`.
- [ ] Open `http://localhost:4321/articles` in the in-app browser and verify the static frontend renders content from local files.
