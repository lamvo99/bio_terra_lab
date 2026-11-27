import { defineField, defineType } from "sanity";

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "metaTitle",
      title: "Meta title",
      type: "string",
      description: "Overrides the content title in search results. Keep under 60 characters.",
      validation: (rule) => rule.max(70).warning("Search engines truncate long titles."),
    }),
    defineField({
      name: "metaDescription",
      title: "Meta description",
      type: "text",
      rows: 3,
      description: "Aim for 120–160 characters. Written for people, not keyword lists.",
      validation: (rule) => rule.max(180).warning("Search engines truncate long descriptions."),
    }),
    defineField({
      name: "canonicalUrl",
      title: "Canonical URL",
      type: "url",
      description: "Only set this when the canonical version lives on another domain.",
    }),
    defineField({
      name: "noIndex",
      title: "Exclude from search engines",
      type: "boolean",
      initialValue: false,
      description: "Set only for thin, duplicate or private content.",
    }),
  ],
});
