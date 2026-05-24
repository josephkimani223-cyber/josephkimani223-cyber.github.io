import { defineArrayMember, defineField, defineType } from "sanity";

export const siteSettingsType = defineType({
  name: "siteSettings",
  title: "站点设置",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "站点名称",
      type: "string",
      initialValue: "Neural Notes",
      validation: (Rule) => Rule.required().max(48)
    }),
    defineField({
      name: "description",
      title: "站点描述",
      type: "text",
      rows: 2,
      initialValue: "一个关于技术、写作和产品思考的个人博客。",
      validation: (Rule) => Rule.required().max(180)
    }),
    defineField({
      name: "intro",
      title: "页脚简介",
      type: "text",
      rows: 2,
      validation: (Rule) => Rule.max(180)
    }),
    defineField({
      name: "siteUrl",
      title: "站点地址",
      type: "url"
    }),
    defineField({
      name: "authorName",
      title: "作者名称",
      type: "string",
      initialValue: "XMO",
      validation: (Rule) => Rule.max(40)
    }),
    defineField({
      name: "defaultSeoImage",
      title: "默认分享图",
      type: "image",
      options: {
        hotspot: true
      },
      fields: [
        defineField({
          name: "alt",
          title: "替代文本",
          type: "string",
          validation: (Rule) => Rule.max(120)
        })
      ]
    }),
    defineField({
      name: "socialLinks",
      title: "链接",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "名称",
              type: "string",
              validation: (Rule) => Rule.required().max(24)
            }),
            defineField({
              name: "href",
              title: "地址",
              type: "url",
              validation: (Rule) => Rule.required()
            })
          ],
          preview: {
            select: {
              title: "label",
              subtitle: "href"
            }
          }
        })
      ]
    })
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "description",
      media: "defaultSeoImage"
    }
  }
});
