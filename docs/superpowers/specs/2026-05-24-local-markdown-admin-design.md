# Local Markdown Admin Design

## Goal

Replace the remote Sanity-backed content workflow with a local content management system that writes Markdown and JSON files. The Astro frontend will read those files at build time and generate a fully static site that can be hosted on GitHub Pages.

## Architecture

The project keeps `apps/web` as the static Astro frontend. A new `apps/admin` package provides a local-only Node server and browser UI for editing content under `content/`.

The deployed site has no backend. The backend exists only while editing locally, and the publish artifact is `apps/web/dist`.

## Content Storage

Content is stored in versionable files:

- `content/posts/*.md` for posts.
- `content/categories.json` for categories.
- `content/tags.json` for tags.
- `content/site.json` for site settings.

Post frontmatter contains metadata such as title, slug, excerpt, publish date, featured state, category slugs, tag slugs, SEO fields, author, cover image, and reading time. The Markdown body becomes the article HTML during static build.

## Frontend Content Flow

`apps/web` will stop fetching Sanity data. Its content module will read from `content/`, normalize relationships, convert Markdown to HTML, and keep the existing page components and routes intact.

If content files are missing or invalid, the frontend may fall back to the existing sample content so the site can still build during development.

## Local Admin

`apps/admin` runs a local HTTP server. It serves a compact management UI and exposes JSON endpoints to list, read, save, delete, and build content.

The admin UI focuses on the workflows needed for this blog:

- Edit site settings.
- Manage posts.
- Edit post metadata and Markdown body.
- Trigger a static frontend build.

The admin does not run in production and is not required on GitHub Pages.

## Deployment

Build output remains `apps/web/dist`. GitHub Pages can serve that directory directly or use a GitHub Actions workflow that installs dependencies, runs `pnpm build`, and uploads the static artifact.

## Testing

The first automated tests cover the local content reader:

- It reads Markdown frontmatter and body.
- It resolves category and tag slugs into full objects.
- It sorts posts by publish date.
- It converts Markdown body to article HTML.

The final verification runs the local content tests, Astro type checks, and Astro static build.
