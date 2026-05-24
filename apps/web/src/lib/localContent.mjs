import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = dirname(fileURLToPath(import.meta.url));
export const defaultContentDir = resolve(currentDir, "../../../../content");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function parseScalar(value) {
  const trimmed = value.trim();
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed === "null") return null;
  if (/^\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  return trimmed.replace(/^['"]|['"]$/g, "");
}

function parseFrontmatterBlock(block) {
  const result = {};
  const lines = block.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (/^\s/.test(line)) continue;

    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) continue;

    const [, key, rawValue] = match;
    if (rawValue) {
      result[key] = parseScalar(rawValue);
      continue;
    }

    const childLines = [];
    while (index + 1 < lines.length && /^\s+/.test(lines[index + 1])) {
      childLines.push(lines[index + 1]);
      index += 1;
    }

    const arrayItems = childLines
      .map((child) => child.trim())
      .filter((child) => child.startsWith("- "))
      .map((child) => parseScalar(child.slice(2)));

    if (arrayItems.length) {
      result[key] = arrayItems;
      continue;
    }

    result[key] = Object.fromEntries(
      childLines
        .map((child) => child.trim().match(/^([A-Za-z0-9_-]+):\s*(.*)$/))
        .filter(Boolean)
        .map((childMatch) => [childMatch[1], parseScalar(childMatch[2])])
    );
  }

  return result;
}

export function parseMarkdownFile(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: source };
  return {
    data: parseFrontmatterBlock(match[1]),
    body: match[2].trim()
  };
}

function renderInlineMarkdown(value) {
  let html = escapeHtml(value);
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, href) => {
    const safeHref = String(href).startsWith("javascript:") ? "#" : href;
    return `<a href="${escapeHtml(safeHref)}">${label}</a>`;
  });
  return html;
}

export function markdownToHtml(markdown) {
  const blocks = markdown.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);

  return blocks
    .map((block) => {
      if (block.startsWith("### ")) return `<h3>${renderInlineMarkdown(block.slice(4))}</h3>`;
      if (block.startsWith("## ")) return `<h2>${renderInlineMarkdown(block.slice(3))}</h2>`;
      if (block.startsWith("# ")) return `<h2>${renderInlineMarkdown(block.slice(2))}</h2>`;
      if (block.startsWith("> ")) return `<blockquote>${renderInlineMarkdown(block.replace(/^>\s?/gm, ""))}</blockquote>`;

      if (block.startsWith("- ")) {
        const items = block
          .split(/\r?\n/)
          .filter((line) => line.trim().startsWith("- "))
          .map((line) => `<li>${renderInlineMarkdown(line.trim().slice(2))}</li>`)
          .join("");
        return `<ul>${items}</ul>`;
      }

      return `<p>${renderInlineMarkdown(block.replace(/\r?\n/g, " "))}</p>`;
    })
    .join("\n");
}

async function readJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  return JSON.parse(await readFile(path, "utf8"));
}

function normalizePost(data, body, categories, tags, fileName) {
  const postCategories = (data.categories || [])
    .map((slug) => categories.find((category) => category.slug === slug))
    .filter(Boolean);
  const postTags = (data.tags || []).map((slug) => tags.find((tag) => tag.slug === slug)).filter(Boolean);

  return {
    id: data.id || data.slug || fileName.replace(/\.md$/, ""),
    title: data.title || "Untitled",
    slug: data.slug || fileName.replace(/\.md$/, ""),
    excerpt: data.excerpt || "",
    publishedAt: data.publishedAt || new Date(0).toISOString(),
    updatedAt: data.updatedAt,
    featured: Boolean(data.featured),
    readingMinutes: data.readingMinutes,
    coverImage: data.coverImage,
    categories: postCategories,
    tags: postTags,
    author: data.author,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
    body,
    bodyHtml: markdownToHtml(body)
  };
}

export async function loadLocalContent(contentDir = defaultContentDir) {
  const categories = await readJson(join(contentDir, "categories.json"), []);
  const tags = await readJson(join(contentDir, "tags.json"), []);
  const siteSettings = await readJson(join(contentDir, "site.json"), null);
  const postsDir = join(contentDir, "posts");
  const postFiles = existsSync(postsDir)
    ? (await readdir(postsDir)).filter((file) => file.endsWith(".md")).sort()
    : [];

  const posts = await Promise.all(
    postFiles.map(async (fileName) => {
      const source = await readFile(join(postsDir, fileName), "utf8");
      const { data, body } = parseMarkdownFile(source);
      return normalizePost(data, body, categories, tags, fileName);
    })
  );

  posts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  return {
    posts,
    categories,
    tags,
    siteSettings
  };
}
