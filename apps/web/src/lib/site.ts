import type { SiteSettings } from "./types";

export const fallbackSiteSettings: SiteSettings = {
  title: "Neural Notes",
  description: "一个关于技术、写作和产品思考的个人博客。",
  intro: "记录工程实践、产品观察和持续写作。",
  siteUrl: import.meta.env.PUBLIC_SITE_URL || "https://neural-blog.example.com",
  authorName: "XMO",
  socialLinks: [
    { label: "GitHub", href: "https://github.com/" },
    { label: "RSS", href: "/rss.xml" }
  ]
};

export const navItems = [
  { href: "/", label: "首页" },
  { href: "/articles", label: "文章" },
  { href: "/categories", label: "分类" },
  { href: "/tags", label: "标签" },
  { href: "/search", label: "搜索" }
];

export function absoluteUrl(path = "/") {
  const base = fallbackSiteSettings.siteUrl.replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}
