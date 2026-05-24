import { defineField, defineType } from "sanity";

export const categoryType = defineType({
  name: "category",
  title: "分类",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "名称",
      type: "string",
      validation: (Rule) => Rule.required().max(32)
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 80
      },
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: "description",
      title: "描述",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.max(180)
    }),
    defineField({
      name: "color",
      title: "主题色",
      type: "string",
      initialValue: "blue",
      options: {
        layout: "radio",
        list: [
          { title: "蓝", value: "blue" },
          { title: "绿", value: "green" },
          { title: "红", value: "red" },
          { title: "黄", value: "yellow" },
          { title: "黑", value: "ink" }
        ]
      }
    })
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "description"
    }
  }
});
