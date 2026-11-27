import { defineField, defineType } from "sanity";

export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Image",
  type: "object",
  fields: [
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Describe what is visible. Do not stuff keywords.",
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as { image?: { asset?: unknown } } | undefined;
          if (parent?.image?.asset && !value) {
            return "Alt text is required whenever an image is uploaded.";
          }
          return true;
        }),
    }),
    defineField({ name: "caption", title: "Caption", type: "string" }),
    defineField({
      name: "attribution",
      title: "Attribution",
      type: "string",
      description: "Photographer / creator credit required by the image licence.",
    }),
    defineField({
      name: "license",
      title: "Licence",
      type: "string",
      description: "e.g. CC BY 4.0, own photography, licensed stock. Never upload images without rights.",
    }),
  ],
});
