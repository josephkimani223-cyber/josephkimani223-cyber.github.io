import { defineDocuments, defineLocations } from "sanity/presentation";

export const previewUrl = process.env.SANITY_STUDIO_PREVIEW_URL || "http://localhost:4321";

function originFromPreviewUrl(url: string) {
  try {
    return new URL(url).origin;
  } catch {
    return "http://localhost:4321";
  }
}

export const previewOrigins = Array.from(
  new Set(["http://localhost:*", originFromPreviewUrl(previewUrl)])
);

export const mainDocuments = defineDocuments([
  {
    route: "/articles/:slug",
    filter: `_type == "post" && slug.current == $slug`
  },
  {
    route: "/categories/:slug",
    filter: `_type == "category" && slug.current == $slug`
  },
  {
    route: "/tags/:slug",
    filter: `_type == "tag" && slug.current == $slug`
  },
  {
    route: "/",
    type: "siteSettings"
  }
]);

export const locations = {
  post: defineLocations({
    select: {
      title: "title",
      slug: "slug.current"
    },
    resolve: (doc) => {
      if (!doc?.slug) {
        return {
          message: "填写 slug 后会出现前台预览链接。",
          tone: "caution"
        };
      }

      return {
        locations: [
          { title: doc.title || "未命名文章", href: `/articles/${doc.slug}` },
          { title: "所有文章", href: "/articles" }
        ]
      };
    }
  }),
  category: defineLocations({
    select: {
      title: "title",
      slug: "slug.current"
    },
    resolve: (doc) => {
      if (!doc?.slug) {
        return {
          message: "填写 slug 后会出现分类页预览链接。",
          tone: "caution"
        };
      }

      return {
        locations: [
          { title: doc.title || "未命名分类", href: `/categories/${doc.slug}` },
          { title: "分类索引", href: "/categories" }
        ]
      };
    }
  }),
  tag: defineLocations({
    select: {
      title: "title",
      slug: "slug.current"
    },
    resolve: (doc) => {
      if (!doc?.slug) {
        return {
          message: "填写 slug 后会出现标签页预览链接。",
          tone: "caution"
        };
      }

      return {
        locations: [
          { title: doc.title || "未命名标签", href: `/tags/${doc.slug}` },
          { title: "标签索引", href: "/tags" }
        ]
      };
    }
  }),
  siteSettings: defineLocations({
    message: "站点设置会影响首页、页脚和默认 SEO 信息。",
    tone: "caution"
  })
};
