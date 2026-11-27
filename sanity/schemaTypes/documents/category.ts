import { defineField, defineType } from "sanity";

export const category = defineType({
  name: "category",
  title: "Category",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "appliesTo",
      title: "Used for",
      type: "array",
      of: [{ type: "string" }],
      options: {
        list: [
          { title: "Articles", value: "article" },
          { title: "Guides", value: "guide" },
          { title: "Plants", value: "plant" },
          { title: "Materials", value: "material" },
          { title: "Scapes", value: "scape" },
          { title: "Indoor spaces", value: "indoorGreenSpace" },
        ],
      },
    }),
  ],
  preview: { select: { title: "title", subtitle: "description" } },
});
