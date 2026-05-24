import { defineField, defineType } from "sanity";

export const tagType = defineType({
  name: "tag",
  title: "标签",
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
      rows: 2,
      validation: (Rule) => Rule.max(140)
    })
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "description"
    }
  }
});
