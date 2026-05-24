import { getAllPosts } from "../lib/content";
import type { SearchItem } from "../lib/types";

export async function GET() {
  const posts = await getAllPosts();
  const items: SearchItem[] = posts.map((post) => ({
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    publishedAt: post.publishedAt,
    categories: post.categories.map((category) => category.title),
    tags: post.tags.map((tag) => tag.title)
  }));

  return new Response(JSON.stringify(items), {
    headers: {
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}
