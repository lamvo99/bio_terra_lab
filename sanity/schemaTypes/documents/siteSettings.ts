import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Site title",
      type: "string",
      initialValue: "BioTerraLab",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "string",
      initialValue: "Build your own little world.",
    }),
    defineField({
      name: "description",
      title: "Site description",
      type: "text",
      rows: 3,
      initialValue:
        "Explore plants, materials, naturalistic designs and practical tools to create thriving miniature ecosystems.",
    }),
    defineField({
      name: "siteUrl",
      title: "Production site URL",
      type: "url",
      initialValue: "https://www.bioterralab.space",
    }),
    defineField({
      name: "contactEmail",
      title: "Contact email",
      type: "string",
      initialValue: "qingxun5201314@gmail.com",
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: "heroImage",
      title: "Homepage hero image",
      type: "imageWithAlt",
      description: "The primary photograph in the homepage hero. Must have verified rights and descriptive alt text.",
    }),
    defineField({
      name: "heroLabel",
      title: "Homepage hero label",
      type: "string",
      initialValue: "A field guide to miniature ecosystems",
    }),
    defineField({
      name: "heroScape",
      title: "Homepage hero featured build",
      type: "reference",
      to: [{ type: "scape" }],
      description: "Optional build shown in the hero metadata panel.",
    }),
    defineField({
      name: "footerNote",
      title: "Footer note",
      type: "text",
      rows: 2,
      initialValue:
        "BioTerraLab is an independent educational resource. We do not sell livestock and we do not guarantee biological outcomes.",
    }),
    defineField({
      name: "announcement",
      title: "Announcement bar",
      type: "object",
      fields: [
        defineField({ name: "enabled", title: "Enabled", type: "boolean", initialValue: false }),
        defineField({ name: "text", title: "Text", type: "string" }),
        defineField({ name: "linkLabel", title: "Link label", type: "string" }),
        defineField({ name: "linkHref", title: "Link href", type: "string" }),
      ],
    }),
    defineField({
      name: "socials",
      title: "Social links",
      type: "array",
      of: [
        {
          type: "object",
          name: "socialLink",
          fields: [
            defineField({ name: "label", title: "Label", type: "string", validation: (r) => r.required() }),
            defineField({ name: "url", title: "URL", type: "url", validation: (r) => r.required() }),
          ],
        },
      ],
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "tagline" },
  },
});
