export type ImageValue = {
  url?: string;
  alt?: string;
  caption?: string;
  lqip?: string;
  asset?: unknown;
};

export type Author = {
  name: string;
  role?: string;
  bio?: string;
  avatar?: ImageValue;
};

export type Category = {
  title: string;
  slug: string;
  description?: string;
  color?: "blue" | "green" | "red" | "yellow" | "ink";
};

export type Tag = {
  title: string;
  slug: string;
  description?: string;
};

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  publishedAt: string;
  updatedAt?: string;
  featured?: boolean;
  readingMinutes?: number;
  coverImage?: ImageValue;
  categories: Category[];
  tags: Tag[];
  author?: Author;
  seoTitle?: string;
  seoDescription?: string;
  body?: unknown[];
  bodyHtml?: string;
};

export type SiteSettings = {
  title: string;
  description: string;
  intro: string;
  siteUrl: string;
  authorName: string;
  defaultSeoImage?: ImageValue;
  socialLinks: Array<{
    label: string;
    href: string;
  }>;
};

export type SearchItem = {
  title: string;
  slug: string;
  excerpt: string;
  publishedAt: string;
  categories: string[];
  tags: string[];
};
