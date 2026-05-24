const state = {
  posts: [],
  categories: [],
  tags: [],
  currentSlug: ""
};

const $ = (id) => document.getElementById(id);

function selectedValues(select) {
  return Array.from(select.selectedOptions).map((option) => option.value);
}

function setSelected(select, values = []) {
  Array.from(select.options).forEach((option) => {
    option.selected = values.includes(option.value);
  });
}

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function requestJson(url, options) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Request failed");
  return payload;
}

function setStatus(message) {
  $("status").textContent = message;
}

function renderPostList() {
  $("postList").innerHTML = state.posts
    .map(
      (post) =>
        `<button data-slug="${post.slug}" class="${post.slug === state.currentSlug ? "active" : ""}">${post.title}<br><small>${post.publishedAt.slice(0, 10)}</small></button>`
    )
    .join("");
}

function renderTaxonomies() {
  $("categories").innerHTML = state.categories
    .map((category) => `<option value="${category.slug}">${category.title}</option>`)
    .join("");
  $("tags").innerHTML = state.tags.map((tag) => `<option value="${tag.slug}">${tag.title}</option>`).join("");
}

function fillSite(site) {
  $("siteTitle").value = site.title || "";
  $("siteDescription").value = site.description || "";
  $("siteIntro").value = site.intro || "";
  $("siteUrl").value = site.siteUrl || "";
  $("authorName").value = site.authorName || "";
}

function fillPost(post) {
  state.currentSlug = post.slug || "";
  $("title").value = post.title || "";
  $("slug").value = post.slug || "";
  $("excerpt").value = post.excerpt || "";
  $("publishedAt").value = post.publishedAt || new Date().toISOString();
  $("readingMinutes").value = post.readingMinutes || 5;
  $("featured").checked = Boolean(post.featured);
  $("seoTitle").value = post.seoTitle || "";
  $("seoDescription").value = post.seoDescription || "";
  $("coverUrl").value = post.coverImage?.url || "";
  $("coverAlt").value = post.coverImage?.alt || "";
  $("body").value = post.body || "";
  setSelected($("categories"), post.categories?.map((category) => category.slug || category) || []);
  setSelected($("tags"), post.tags?.map((tag) => tag.slug || tag) || []);
  $("preview").innerHTML = post.previewHtml || post.bodyHtml || "";
  renderPostList();
}

async function loadAll() {
  const content = await requestJson("/api/content");
  state.posts = content.posts;
  state.categories = content.categories;
  state.tags = content.tags;
  renderTaxonomies();
  renderPostList();
  fillSite(content.siteSettings || {});
  if (state.posts[0]) await loadPost(state.posts[0].slug);
}

async function loadPost(slug) {
  const post = await requestJson(`/api/posts/${encodeURIComponent(slug)}`);
  fillPost(post);
}

function collectPost() {
  const title = $("title").value.trim();
  const slug = slugify($("slug").value || title);
  return {
    title,
    slug,
    excerpt: $("excerpt").value.trim(),
    publishedAt: $("publishedAt").value.trim() || new Date().toISOString(),
    readingMinutes: Number($("readingMinutes").value || 5),
    featured: $("featured").checked,
    categories: selectedValues($("categories")),
    tags: selectedValues($("tags")),
    seoTitle: $("seoTitle").value.trim(),
    seoDescription: $("seoDescription").value.trim(),
    author: {
      name: $("authorName").value.trim()
    },
    coverImage: {
      url: $("coverUrl").value.trim(),
      alt: $("coverAlt").value.trim()
    },
    body: $("body").value
  };
}

$("postList").addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-slug]");
  if (!button) return;
  await loadPost(button.dataset.slug);
});

$("newPostButton").addEventListener("click", () => {
  fillPost({
    title: "新文章",
    slug: "new-post",
    excerpt: "",
    publishedAt: new Date().toISOString(),
    readingMinutes: 5,
    featured: false,
    categories: [],
    tags: [],
    body: "## 小标题\n\n开始写作。"
  });
});

$("title").addEventListener("input", () => {
  if (!state.currentSlug || state.currentSlug === $("slug").value) $("slug").value = slugify($("title").value);
});

$("savePostButton").addEventListener("click", async () => {
  setStatus("保存中...");
  const saved = await requestJson("/api/posts", {
    method: "POST",
    body: JSON.stringify(collectPost())
  });
  await loadAll();
  await loadPost(saved.slug);
  setStatus("文章已保存");
});

$("deletePostButton").addEventListener("click", async () => {
  if (!state.currentSlug || !confirm("确定删除这篇文章？")) return;
  await requestJson(`/api/posts/${encodeURIComponent(state.currentSlug)}`, { method: "DELETE" });
  state.currentSlug = "";
  await loadAll();
  setStatus("文章已删除");
});

$("saveSiteButton").addEventListener("click", async () => {
  await requestJson("/api/site", {
    method: "PUT",
    body: JSON.stringify({
      title: $("siteTitle").value.trim(),
      description: $("siteDescription").value.trim(),
      intro: $("siteIntro").value.trim(),
      siteUrl: $("siteUrl").value.trim(),
      authorName: $("authorName").value.trim(),
      socialLinks: [
        { label: "GitHub", href: "https://github.com/" },
        { label: "RSS", href: "/rss.xml" }
      ]
    })
  });
  setStatus("站点设置已保存");
});

$("buildButton").addEventListener("click", async () => {
  setStatus("正在构建...");
  const result = await requestJson("/api/build", { method: "POST" });
  setStatus(result.ok ? "构建完成" : "构建失败");
});

$("body").addEventListener("input", () => {
  $("preview").innerHTML = $("body").value
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((block) => (block.startsWith("## ") ? `<h2>${block.slice(3)}</h2>` : `<p>${block}</p>`))
    .join("");
});

loadAll().catch((error) => setStatus(error.message));
