import type { Category, Post, Tag } from "./types";

export const fallbackCategories: Category[] = [
  {
    title: "工程札记",
    slug: "engineering",
    description: "前端、架构和工具链中的实际经验。",
    color: "blue"
  },
  {
    title: "产品观察",
    slug: "product",
    description: "围绕 AI 产品、交互和创作工具的思考。",
    color: "green"
  },
  {
    title: "写作方法",
    slug: "writing",
    description: "把复杂问题写清楚的工作流。",
    color: "yellow"
  }
];

export const fallbackTags: Tag[] = [
  { title: "Astro", slug: "astro" },
  { title: "Sanity", slug: "sanity" },
  { title: "Design", slug: "design" },
  { title: "Workflow", slug: "workflow" }
];

const author = {
  name: "XMO",
  role: "独立写作者 / 工程实践者",
  bio: "关注工程效率、AI 产品体验和长期写作。"
};

export const fallbackPosts: Post[] = [
  {
    id: "fallback-1",
    title: "把个人博客变成持续写作系统",
    slug: "personal-blog-writing-system",
    excerpt: "从内容模型、发布节奏到搜索体验，梳理一个容易长期维护的个人博客应该具备什么。",
    publishedAt: "2026-05-20T08:00:00.000Z",
    featured: true,
    readingMinutes: 6,
    coverImage: {
      alt: "抽象的文章卡片拼贴",
      caption: "写作系统需要降低维护成本。"
    },
    categories: [fallbackCategories[2]],
    tags: [fallbackTags[3], fallbackTags[2]],
    author,
    bodyHtml: `
      <p>个人博客最难的部分通常不是第一次上线，而是长期维护。一个好的系统应该让写作、改稿、发布和回看都足够顺手。</p>
      <h2>把内容结构先定清楚</h2>
      <p>文章、分类、标签、作者和站点设置分开管理，可以避免后续每次修改都触碰代码。写作入口越稳定，持续更新的阻力越小。</p>
      <blockquote>维护成本越低，博客越有机会成为真正的知识资产。</blockquote>
      <h2>让前台负责表达，后台负责内容</h2>
      <p>Astro 适合构建快速、安静的阅读体验。Sanity Studio 则把草稿、封面图、SEO 信息和发布状态放进一个可视化后台里。</p>
    `
  },
  {
    id: "fallback-2",
    title: "Neural Expressive 可以怎样落到博客界面",
    slug: "neural-expressive-blog-interface",
    excerpt: "不复刻品牌资产，只提取它的视觉语法：流动、胶囊、拼贴、明亮但克制的色彩。",
    publishedAt: "2026-05-18T10:30:00.000Z",
    featured: true,
    readingMinutes: 5,
    coverImage: {
      alt: "彩色渐变与黑色胶囊控件"
    },
    categories: [fallbackCategories[1]],
    tags: [fallbackTags[2]],
    author,
    bodyHtml: `
      <p>一个受 Neural Expressive 启发的博客，不需要把所有界面都做成强烈的渐变。更合适的方式是保留阅读页面的安静，把动态色彩留给导航、封面和状态反馈。</p>
      <h2>视觉重心要服务内容</h2>
      <p>博客的第一任务是阅读。黑色胶囊控件提供识别度，彩色光感用于引导视线，正文区域保持高对比和稳定排版。</p>
    `
  },
  {
    id: "fallback-3",
    title: "用 Astro 和 Sanity 做前后端分离博客",
    slug: "astro-sanity-separated-blog",
    excerpt: "前台静态生成、后台可视化管理、Cloudflare Pages 免费部署，是个人博客很稳妥的组合。",
    publishedAt: "2026-05-12T09:00:00.000Z",
    featured: false,
    readingMinutes: 7,
    coverImage: {
      alt: "代码编辑器和内容后台界面"
    },
    categories: [fallbackCategories[0]],
    tags: [fallbackTags[0], fallbackTags[1]],
    author,
    bodyHtml: `
      <p>Astro 输出静态页面，Sanity 提供内容 API，Cloudflare Pages 负责托管和全球 CDN。这个组合把复杂度控制在个人项目可维护范围内。</p>
      <h2>内容发布路径</h2>
      <p>后台发布文章后，Sanity webhook 触发 Cloudflare Pages 重新构建。读者访问到的是已经生成好的页面，性能和稳定性都比较好。</p>
    `
  }
];
