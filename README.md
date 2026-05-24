# Neural Notes

个人博客项目，采用本地后台管理内容，并生成纯静态前端页面。

- `apps/web`: Astro + TypeScript 前台，构建后输出到 `apps/web/dist`。
- `apps/admin`: 本地 Node 后台管理系统，用来编辑 Markdown/JSON 内容并触发构建。
- `content`: 文章、分类、标签和站点配置的数据源。

线上托管不需要后台服务。构建完成后，可以把静态页面部署到 GitHub Pages。

## 本地启动

需要 Node.js 22.12 或更高版本；项目已提供 `.node-version` 和 `.nvmrc`，推荐使用 Node 24。

安装依赖：

```bash
pnpm install
```

启动前台：

```bash
pnpm dev:web
```

启动本地后台：

```bash
pnpm dev:admin
```

后台默认运行在 `http://127.0.0.1:4343`。它只绑定本机地址，用于本地编辑内容。

## 内容结构

```text
content/
  posts/*.md
  categories.json
  tags.json
  site.json
```

文章使用 Markdown 文件。frontmatter 保存标题、slug、发布时间、分类、标签、SEO、封面、作者和精选状态，正文保存为 Markdown。

分类、标签和站点设置使用 JSON，便于后台编辑和 Git 版本管理。

## 静态构建

构建静态网站：

```bash
pnpm build
```

输出目录：

```text
apps/web/dist
```

本地预览构建结果：

```bash
pnpm preview:web
```

## GitHub Pages

项目包含 `.github/workflows/github-pages.yml`。推送到 `main` 分支后，GitHub Actions 会：

1. 安装 Node 和 pnpm。
2. 安装依赖。
3. 运行 `pnpm build`。
4. 上传 `apps/web/dist` 到 GitHub Pages。

在仓库设置中开启 Pages，并选择 GitHub Actions 作为来源即可。

如果使用项目页路径，例如 `https://username.github.io/repo-name/`，请在仓库变量或 workflow 环境中设置：

```bash
PUBLIC_SITE_URL=https://username.github.io/repo-name/
```

## 常用命令

```bash
pnpm dev:web
pnpm dev:admin
pnpm test:content
pnpm check
pnpm build
pnpm preview:web
```

## 旧 Sanity Studio

`apps/studio` 仍保留在代码库中，方便以后参考旧内容模型。当前主流程已经切换到本地 Markdown/JSON 后台，静态前台不会依赖 Sanity API。
