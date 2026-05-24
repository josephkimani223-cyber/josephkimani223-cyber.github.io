import rss from "@astrojs/rss";
import { getAllPosts, getSiteSettings } from "../lib/content";

export async function GET(context: { site: URL }) {
  const [posts, settings] = await Promise.all([getAllPosts(), getSiteSettings()]);

  return rss({
    title: settings.title,
    description: settings.description,
    site: context.site,
    items: posts.map((post) => ({
      title: post.title,
      description: post.excerpt,
      pubDate: new Date(post.publishedAt),
      link: `/articles/${post.slug}`
    }))
  });
}
