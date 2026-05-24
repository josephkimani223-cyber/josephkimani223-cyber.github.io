import type { Category, Post, SiteSettings, Tag } from "./types";

export const defaultContentDir: string;

export function parseMarkdownFile(source: string): {
  data: Record<string, any>;
  body: string;
};

export function markdownToHtml(markdown: string): string;

export function loadLocalContent(contentDir?: string): Promise<{
  posts: Post[];
  categories: Category[];
  tags: Tag[];
  siteSettings: SiteSettings | null;
}>;
