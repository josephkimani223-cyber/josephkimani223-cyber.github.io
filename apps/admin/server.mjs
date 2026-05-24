import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { basename, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadLocalContent, markdownToHtml, parseMarkdownFile } from "../web/src/lib/localContent.mjs";

const appDir = resolve(fileURLToPath(new URL(".", import.meta.url)));
const rootDir = resolve(appDir, "../..");
const publicDir = join(appDir, "public");
const contentDir = join(rootDir, "content");
const postsDir = join(contentDir, "posts");
const port = Number(process.env.PORT || 4343);

function sendJson(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload, null, 2));
}

function sendText(response, status, text, contentType = "text/plain; charset=utf-8") {
  response.writeHead(status, { "Content-Type": contentType });
  response.end(text);
}

function safePostPath(slug) {
  const safeSlug = String(slug || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!safeSlug) throw new Error("slug is required");
  const path = normalize(join(postsDir, `${safeSlug}.md`));
  if (!path.startsWith(postsDir)) throw new Error("invalid slug");
  return { path, slug: safeSlug };
}

function yamlValue(value) {
  if (typeof value === "boolean") return String(value);
  if (typeof value === "number") return String(value);
  if (value == null) return "";
  return String(value).replace(/\n/g, " ");
}

function yamlLines(key, value) {
  if (Array.isArray(value)) {
    return [key + ":", ...value.map((item) => `  - ${yamlValue(item)}`)];
  }

  if (value && typeof value === "object") {
    const entries = Object.entries(value).filter(([, item]) => item !== undefined && item !== "");
    if (!entries.length) return [];
    return [key + ":", ...entries.map(([childKey, item]) => `  ${childKey}: ${yamlValue(item)}`)];
  }

  if (value === undefined || value === "") return [];
  return [`${key}: ${yamlValue(value)}`];
}

function postToMarkdown(post) {
  const frontmatter = [
    ...yamlLines("title", post.title),
    ...yamlLines("slug", post.slug),
    ...yamlLines("excerpt", post.excerpt),
    ...yamlLines("publishedAt", post.publishedAt),
    ...yamlLines("updatedAt", post.updatedAt),
    ...yamlLines("featured", Boolean(post.featured)),
    ...yamlLines("readingMinutes", Number(post.readingMinutes || 1)),
    ...yamlLines("categories", post.categories || []),
    ...yamlLines("tags", post.tags || []),
    ...yamlLines("seoTitle", post.seoTitle),
    ...yamlLines("seoDescription", post.seoDescription),
    ...yamlLines("author", post.author || {}),
    ...yamlLines("coverImage", post.coverImage || {})
  ].join("\n");

  return `---\n${frontmatter}\n---\n${String(post.body || "").trim()}\n`;
}

async function readPost(slug) {
  const { path } = safePostPath(slug);
  const source = await readFile(path, "utf8");
  const { data, body } = parseMarkdownFile(source);
  return {
    ...data,
    body,
    previewHtml: markdownToHtml(body)
  };
}

async function savePost(post) {
  const { path, slug } = safePostPath(post.slug);
  await mkdir(postsDir, { recursive: true });
  await writeFile(path, postToMarkdown({ ...post, slug }), "utf8");
  return readPost(slug);
}

async function deletePost(slug) {
  const { path } = safePostPath(slug);
  if (existsSync(path)) await rm(path);
}

async function readRequestJson(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = Buffer.concat(chunks).toString("utf8");
  return body ? JSON.parse(body) : {};
}

async function handleApi(request, response, url) {
  if (url.pathname === "/api/content" && request.method === "GET") {
    const content = await loadLocalContent(contentDir);
    sendJson(response, 200, content);
    return;
  }

  if (url.pathname === "/api/site" && request.method === "GET") {
    sendJson(response, 200, JSON.parse(await readFile(join(contentDir, "site.json"), "utf8")));
    return;
  }

  if (url.pathname === "/api/site" && request.method === "PUT") {
    const payload = await readRequestJson(request);
    await mkdir(contentDir, { recursive: true });
    await writeFile(join(contentDir, "site.json"), JSON.stringify(payload, null, 2) + "\n", "utf8");
    sendJson(response, 200, payload);
    return;
  }

  if (url.pathname === "/api/taxonomies" && request.method === "GET") {
    const [categories, tags] = await Promise.all([
      readFile(join(contentDir, "categories.json"), "utf8").then(JSON.parse),
      readFile(join(contentDir, "tags.json"), "utf8").then(JSON.parse)
    ]);
    sendJson(response, 200, { categories, tags });
    return;
  }

  if (url.pathname === "/api/posts" && request.method === "POST") {
    const payload = await readRequestJson(request);
    sendJson(response, 200, await savePost(payload));
    return;
  }

  if (url.pathname.startsWith("/api/posts/") && request.method === "GET") {
    sendJson(response, 200, await readPost(decodeURIComponent(url.pathname.split("/").pop())));
    return;
  }

  if (url.pathname.startsWith("/api/posts/") && request.method === "DELETE") {
    await deletePost(decodeURIComponent(url.pathname.split("/").pop()));
    sendJson(response, 200, { ok: true });
    return;
  }

  if (url.pathname === "/api/build" && request.method === "POST") {
    const child = spawn("pnpm", ["--filter", "@neural-blog/web", "build"], { cwd: rootDir });
    let output = "";
    child.stdout.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.on("close", (code) => {
      sendJson(response, code === 0 ? 200 : 500, { ok: code === 0, output });
    });
    return;
  }

  sendJson(response, 404, { error: "Not found" });
}

async function serveStatic(response, url) {
  const requestedPath = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const filePath = normalize(join(publicDir, requestedPath));
  if (!filePath.startsWith(publicDir)) {
    sendText(response, 403, "Forbidden");
    return;
  }

  const finalPath = existsSync(filePath) ? filePath : join(publicDir, "index.html");
  const extension = extname(finalPath);
  const contentTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8"
  };
  sendText(response, 200, await readFile(finalPath, "utf8"), contentTypes[extension] || "text/plain; charset=utf-8");
}

createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", `http://${request.headers.host}`);
    if (url.pathname.startsWith("/api/")) {
      await handleApi(request, response, url);
      return;
    }
    await serveStatic(response, url);
  } catch (error) {
    sendJson(response, 500, { error: error instanceof Error ? error.message : "Unknown error" });
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Local admin ready at http://127.0.0.1:${port}`);
});
