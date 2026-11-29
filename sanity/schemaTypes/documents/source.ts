import { defineField, defineType } from "sanity";

export const source = defineType({
  name: "source",
  title: "Source",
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
    }),
    defineField({
      name: "publisher",
      title: "Publisher / institution",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "url",
      title: "URL",
      type: "url",
      validation: (rule) =>
        rule.uri({ scheme: ["http", "https"] }).custom((value) => {
          if (!value) return true;
          try {
            const parsed = new URL(value);
            const path = parsed.pathname.replace(/\/+$/, "");
            if (!path || path === "/") {
              return "Link to the specific article or record, not the publisher homepage.";
            }
            if (/(^|\/)(search|index|home)(\/|$)/i.test(path)) {
              return "Link to the specific reference, not a search or index page.";
            }
            return true;
          } catch {
            return "Enter a valid absolute URL.";
          }
        }),
    }),
    defineField({
      name: "sourceType",
      title: "Source type",
      type: "string",
      options: {
        list: [
          { title: "Botanical institution", value: "botanical-institution" },
          { title: "University extension", value: "university-extension" },
          { title: "Peer-reviewed research", value: "peer-reviewed" },
          { title: "Horticultural reference", value: "horticultural-reference" },
          { title: "Species specialist", value: "specialist" },
          { title: "Grower observation", value: "grower-observation" },
          { title: "Reference standard", value: "standard" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "accessedAt", title: "Accessed on", type: "date" }),
    defineField({
      name: "notes",
      title: "Notes",
      type: "text",
      rows: 2,
      description: "What this source supports, and its limitations.",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "publisher" },
  },
});
