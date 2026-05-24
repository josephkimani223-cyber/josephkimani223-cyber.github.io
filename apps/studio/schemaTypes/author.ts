import { defineField, defineType } from "sanity";

export const authorType = defineType({
  name: "author",
  title: "作者",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "姓名",
      type: "string",
      validation: (Rule) => Rule.required().max(40)
    }),
    defineField({
      name: "role",
      title: "身份",
      type: "string",
      validation: (Rule) => Rule.max(60)
    }),
    defineField({
      name: "bio",
      title: "简介",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.max(220)
    }),
    defineField({
      name: "avatar",
      title: "头像",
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
    })
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "role",
      media: "avatar"
    }
  }
});
