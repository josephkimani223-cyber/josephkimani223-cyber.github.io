---
title: 用 Astro 和 Sanity 做前后端分离博客
slug: astro-sanity-separated-blog
excerpt: 前台静态生成、后台可视化管理、Cloudflare Pages 免费部署，是个人博客很稳妥的组合。
publishedAt: 2026-05-12T09:00:00.000Z
featured: false
readingMinutes: 7
categories:
  - engineering
tags:
  - astro
  - sanity
author:
  name: XMO
  role: 独立写作者 / 工程实践者
  bio: 关注工程效率、AI 产品体验和长期写作。
coverImage:
  alt: 代码编辑器和内容后台界面
---
Astro 输出静态页面，本地内容文件提供数据，GitHub Pages 负责托管静态结果。这个组合把复杂度控制在个人项目可维护范围内。

## 内容发布路径

本地后台保存文章后，执行一次静态构建。读者访问到的是已经生成好的页面，性能和稳定性都比较好。
