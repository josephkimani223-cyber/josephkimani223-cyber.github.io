import assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { loadLocalContent } from "./localContent.mjs";

test("loads posts from local markdown and resolves taxonomy metadata", async () => {
  const root = await mkdtemp(join(tmpdir(), "neural-content-"));
  const contentDir = join(root, "content");
  const postsDir = join(contentDir, "posts");
  await mkdir(postsDir, { recursive: true });

  await writeFile(
    join(contentDir, "categories.json"),
    JSON.stringify([
      {
        title: "Engineering",
        slug: "engineering",
        description: "Build notes",
        color: "blue"
      }
    ])
  );
  await writeFile(join(contentDir, "tags.json"), JSON.stringify([{ title: "Astro", slug: "astro" }]));
  await writeFile(
    join(contentDir, "site.json"),
    JSON.stringify({
      title: "Local Notes",
      description: "Local first blog",
      intro: "Local publishing",
      siteUrl: "https://example.com",
      authorName: "XMO",
      socialLinks: []
    })
  );

  await writeFile(
    join(postsDir, "older.md"),
    `---
title: Older Post
slug: older-post
excerpt: The older article.
publishedAt: 2026-05-01T08:00:00.000Z
featured: false
readingMinutes: 4
categories:
  - engineering
tags:
  - astro
author:
  name: XMO
---
# Older Heading

Older body.`
  );
  await writeFile(
    join(postsDir, "newer.md"),
    `---
title: Newer Post
slug: newer-post
excerpt: The newer article.
publishedAt: 2026-05-20T08:00:00.000Z
featured: true
readingMinutes: 6
categories:
  - engineering
tags:
  - astro
seoTitle: Newer SEO
seoDescription: Newer SEO description
coverImage:
  url: /images/newer.jpg
  alt: Cover alt
---
## Newer Heading

Newer **body** with [a link](/articles).`
  );

  const content = await loadLocalContent(contentDir);

  assert.equal(content.siteSettings.title, "Local Notes");
  assert.deepEqual(content.posts.map((post) => post.slug), ["newer-post", "older-post"]);
  assert.equal(content.posts[0].categories[0].title, "Engineering");
  assert.equal(content.posts[0].tags[0].title, "Astro");
  assert.equal(content.posts[0].coverImage.url, "/images/newer.jpg");
  assert.match(content.posts[0].bodyHtml, /<h2>Newer Heading<\/h2>/);
  assert.match(content.posts[0].bodyHtml, /<strong>body<\/strong>/);
  assert.match(content.posts[0].bodyHtml, /<a href="\/articles">a link<\/a>/);
});
