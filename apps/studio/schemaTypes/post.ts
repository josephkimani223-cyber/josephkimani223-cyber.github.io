import { defineArrayMember, defineField, defineType } from "sanity";

const editorialStatusLabels: Record<string, string> = {
  idea: "选题",
  drafting: "写作中",
  review: "待校对",
  ready: "可发布"
};

function getPublishState(id?: string, publishedAt?: string) {
  if (id?.startsWith("drafts.")) return "草稿";
  if (!publishedAt) return "未设置发布时间";
  return new Date(publishedAt).getTime() > Date.now() ? "已排期" : "已发布";
}

export const postType = defineType({
  name: "post",
  title: "文章",
  type: "document",
  groups: [
    { name: "content", title: "内容", default: true },
    { name: "taxonomy", title: "分类标签" },
    { name: "seo", title: "SEO" },
    { name: "settings", title: "发布设置" }
  ],
  fields: [
    defineField({
      name: "title",
      title: "标题",
      type: "string",
      group: "content",
      validation: (Rule) => Rule.required().max(96)
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description: "发布后的前台地址会使用这个字段，例如 /articles/my-note。",
      group: "content",
      options: {
        source: "title",
        maxLength: 96
      },
      validation: (Rule) =>
        Rule.required().custom((value) => {
          const current = typeof value?.current === "string" ? value.current : "";
          return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(current)
            ? true
            : "Slug 只能使用小写字母、数字和连字符，例如 personal-writing-system。";
        })
    }),
    defineField({
      name: "excerpt",
      title: "摘要",
      type: "text",
      rows: 3,
      group: "content",
      validation: (Rule) => Rule.required().max(220)
    }),
    defineField({
      name: "coverImage",
      title: "封面图",
      type: "image",
      group: "content",
      options: {
        hotspot: true
      },
      fields: [
        defineField({
          name: "alt",
          title: "替代文本",
          type: "string",
          validation: (Rule) => Rule.required().max(120)
        }),
        defineField({
          name: "caption",
          title: "图片说明",
          type: "string",
          validation: (Rule) => Rule.max(120)
        })
      ]
    }),
    defineField({
      name: "body",
      title: "正文",
      type: "array",
      group: "content",
      validation: (Rule) => Rule.required().min(1),
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "正文", value: "normal" },
            { title: "二级标题", value: "h2" },
            { title: "三级标题", value: "h3" },
            { title: "引用", value: "blockquote" }
          ],
          lists: [
            { title: "项目列表", value: "bullet" },
            { title: "编号列表", value: "number" }
          ],
          marks: {
            decorators: [
              { title: "加粗", value: "strong" },
              { title: "强调", value: "em" },
              { title: "代码", value: "code" }
            ],
            annotations: [
              {
                name: "link",
                title: "链接",
                type: "object",
                fields: [
                  defineField({
                    name: "href",
                    title: "地址",
                    type: "url",
                    validation: (Rule) => Rule.required()
                  })
                ]
              }
            ]
          }
        }),
        defineArrayMember({
          type: "image",
          title: "图片",
          options: {
            hotspot: true
          },
          fields: [
            defineField({
              name: "alt",
              title: "替代文本",
              type: "string",
              validation: (Rule) => Rule.required().max(120)
            }),
            defineField({
              name: "caption",
              title: "图片说明",
              type: "string",
              validation: (Rule) => Rule.max(120)
            })
          ]
        })
      ]
    }),
    defineField({
      name: "author",
      title: "作者",
      type: "reference",
      to: [{ type: "author" }],
      group: "settings"
    }),
    defineField({
      name: "categories",
      title: "分类",
      type: "array",
      group: "taxonomy",
      of: [defineArrayMember({ type: "reference", to: [{ type: "category" }] })],
      validation: (Rule) => Rule.required().min(1)
    }),
    defineField({
      name: "tags",
      title: "标签",
      type: "array",
      group: "taxonomy",
      of: [defineArrayMember({ type: "reference", to: [{ type: "tag" }] })]
    }),
    defineField({
      name: "editorialStatus",
      title: "编辑状态",
      type: "string",
      description: "用于后台筛选文章进度，不会显示在前台。",
      group: "settings",
      initialValue: "drafting",
      options: {
        layout: "radio",
        list: [
          { title: "选题", value: "idea" },
          { title: "写作中", value: "drafting" },
          { title: "待校对", value: "review" },
          { title: "可发布", value: "ready" }
        ]
      },
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: "publishedAt",
      title: "发布时间",
      type: "datetime",
      description: "晚于当前时间的文章会被视为定时发布，前台构建时不会展示。",
      group: "settings",
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: "updatedAt",
      title: "更新时间",
      type: "datetime",
      group: "settings"
    }),
    defineField({
      name: "featured",
      title: "精选文章",
      type: "boolean",
      group: "settings",
      initialValue: false
    }),
    defineField({
      name: "internalNote",
      title: "内部备注",
      type: "text",
      rows: 3,
      description: "记录修改方向、待补资料或发布前检查点，不会显示在前台。",
      group: "settings",
      validation: (Rule) => Rule.max(300)
    }),
    defineField({
      name: "readingMinutes",
      title: "阅读分钟数",
      type: "number",
      group: "settings",
      validation: (Rule) => Rule.min(1).max(120)
    }),
    defineField({
      name: "seoTitle",
      title: "SEO 标题",
      type: "string",
      group: "seo",
      validation: (Rule) => Rule.max(70)
    }),
    defineField({
      name: "seoDescription",
      title: "SEO 描述",
      type: "text",
      rows: 2,
      group: "seo",
      validation: (Rule) => Rule.max(160)
    })
  ],
  preview: {
    select: {
      id: "_id",
      title: "title",
      excerpt: "excerpt",
      publishedAt: "publishedAt",
      featured: "featured",
      editorialStatus: "editorialStatus",
      categoryTitle: "categories.0.title",
      media: "coverImage"
    },
    prepare(selection) {
      const state = getPublishState(selection.id, selection.publishedAt);
      const editorialStatus = editorialStatusLabels[selection.editorialStatus] || "未标记";
      const meta = [
        selection.featured ? "精选" : undefined,
        state,
        editorialStatus,
        selection.categoryTitle,
        selection.excerpt
      ].filter(Boolean);

      return {
        title: selection.title || "未命名文章",
        subtitle: meta.join(" / "),
        media: selection.media
      };
    }
  },
  orderings: [
    {
      title: "发布时间，最新优先",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }]
    },
    {
      title: "排期，最近优先",
      name: "publishedAtAsc",
      by: [{ field: "publishedAt", direction: "asc" }]
    },
    {
      title: "更新时间，最新优先",
      name: "updatedAtDesc",
      by: [{ field: "updatedAt", direction: "desc" }]
    }
  ]
});
