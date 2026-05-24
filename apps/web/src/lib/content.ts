import { escapeHTML, toHTML, uriLooksSafe } from "@portabletext/to-html";
import type { TypedObject } from "@portabletext/types";
import { fallbackCategories, fallbackPosts, fallbackTags } from "./fallbackContent";
import { loadLocalContent } from "./localContent.mjs";
import { fetchSanity, imageUrl } from "./sanity";
import { fallbackSiteSettings } from "./site";
import {
  categoriesQuery,
  postBySlugQuery,
  postsQuery,
  siteSettingsQuery,
  tagsQuery
} from "./queries";
import type { Category, ImageValue, Post, SiteSettings, Tag } from "./types";

type LocalContent = {
  posts: Post[];
  categories: Category[];
  tags: Tag[];
  siteSettings: SiteSettings | null;
};

let localContentCache: Promise<LocalContent> | undefined;

async function getLocalContent() {
  localContentCache ||= loadLocalContent() as Promise<LocalContent>;
  return localContentCache;
}

type RawPost = Omit<Post, "id" | "coverImage" | "bodyHtml"> & {
  _id: string;
  coverImage?: ImageValue;
};

function decorateImage(image?: ImageValue, width = 1200): ImageValue | undefined {
  if (!image) return undefined;
  return {
    ...image,
    url: image.url || imageUrl(image.asset, width)
  };
}

function portableTextToHtml(body?: unknown[]) {
  if (!body?.length) return "";

  return toHTML(body as TypedObject[], {
    components: {
      block: {
        normal: ({ children }) => `<p>${children}</p>`,
        h2: ({ children }) => `<h2>${children}</h2>`,
        h3: ({ children }) => `<h3>${children}</h3>`,
        blockquote: ({ children }) => `<blockquote>${children}</blockquote>`
      },
      marks: {
        link: ({ children, value }) => {
          const href = typeof value?.href === "string" ? value.href : "";
          if (!uriLooksSafe(href)) return children;
          const isExternal = href.startsWith("http");
          const rel = isExternal ? ' rel="noreferrer"' : "";
          const target = isExternal ? ' target="_blank"' : "";
          return `<a href="${escapeHTML(href)}"${target}${rel}>${children}</a>`;
        },
        code: ({ children }) => `<code>${children}</code>`
      },
      types: {
        image: ({ value }) => {
          const src = imageUrl(value, 1400);
          const alt = typeof value?.alt === "string" ? value.alt : "";
          const caption =
            typeof value?.caption === "string" ? `<figcaption>${escapeHTML(value.caption)}</figcaption>` : "";
          if (!src) return "";
          return `<figure><img src="${escapeHTML(src)}" alt="${escapeHTML(alt)}" loading="lazy" decoding="async" />${caption}</figure>`;
        }
      }
    }
  });
}

function normalizePost(post: RawPost): Post {
  return {
    ...post,
    id: post._id,
    categories: post.categories || [],
    tags: post.tags || [],
    coverImage: decorateImage(post.coverImage),
    author: post.author
      ? {
          ...post.author,
          avatar: decorateImage(post.author.avatar, 300)
        }
      : undefined,
    bodyHtml: portableTextToHtml(post.body)
  };
}

export async function getAllPosts(): Promise<Post[]> {
  const localContent = await getLocalContent();
  if (localContent.posts.length) return localContent.posts;

  const posts = await fetchSanity<RawPost[]>(postsQuery);
  return posts?.length ? posts.map(normalizePost) : fallbackPosts;
}

export async function getFeaturedPosts(): Promise<Post[]> {
  const posts = await getAllPosts();
  return posts.filter((post) => post.featured).slice(0, 3);
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  const localContent = await getLocalContent();
  const localPost = localContent.posts.find((item) => item.slug === slug);
  if (localPost) return localPost;

  const post = await fetchSanity<RawPost>(postBySlugQuery, { slug });
  if (post) return normalizePost(post);
  return fallbackPosts.find((item) => item.slug === slug);
}

export async function getCategories(): Promise<Category[]> {
  const localContent = await getLocalContent();
  if (localContent.categories.length) return localContent.categories;

  const categories = await fetchSanity<Category[]>(categoriesQuery);
  return categories?.length ? categories : fallbackCategories;
}

export async function getTags(): Promise<Tag[]> {
  const localContent = await getLocalContent();
  if (localContent.tags.length) return localContent.tags;

  const tags = await fetchSanity<Tag[]>(tagsQuery);
  return tags?.length ? tags : fallbackTags;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const localContent = await getLocalContent();
  if (localContent.siteSettings?.title) {
    return {
      ...fallbackSiteSettings,
      ...localContent.siteSettings,
      socialLinks: localContent.siteSettings.socialLinks?.length
        ? localContent.siteSettings.socialLinks
        : fallbackSiteSettings.socialLinks
    };
  }

  const settings = await fetchSanity<SiteSettings>(siteSettingsQuery);
  return settings?.title
    ? {
        ...fallbackSiteSettings,
        ...settings,
        defaultSeoImage: decorateImage(settings.defaultSeoImage),
        socialLinks: settings.socialLinks?.length ? settings.socialLinks : fallbackSiteSettings.socialLinks
      }
    : fallbackSiteSettings;
}

export async function getPostsByCategory(slug: string) {
  const posts = await getAllPosts();
  return posts.filter((post) => post.categories.some((category) => category.slug === slug));
}

export async function getPostsByTag(slug: string) {
  const posts = await getAllPosts();
  return posts.filter((post) => post.tags.some((tag) => tag.slug === slug));
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(new Date(date));
}
