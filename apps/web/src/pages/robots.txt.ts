import { getSiteSettings } from "../lib/content";

export async function GET() {
  const settings = await getSiteSettings();
  const base = settings.siteUrl.replace(/\/$/, "");

  return new Response(`User-agent: *\nAllow: /\nSitemap: ${base}/sitemap-index.xml\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8"
    }
  });
}
