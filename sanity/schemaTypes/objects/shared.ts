import { defineField, defineType } from "sanity";

export const dimensions = defineType({
  name: "dimensions",
  title: "Dimensions",
  type: "object",
  fields: [
    defineField({ name: "width", title: "Width", type: "number", validation: (r) => r.min(1) }),
    defineField({ name: "length", title: "Length / depth", type: "number", validation: (r) => r.min(1) }),
    defineField({ name: "height", title: "Height", type: "number", validation: (r) => r.min(1) }),
    defineField({
      name: "unit",
      title: "Unit",
      type: "string",
      options: { list: ["cm", "in"], layout: "radio" },
      initialValue: "cm",
    }),
    defineField({ name: "note", title: "Note", type: "string" }),
  ],
});

export const ratioItem = defineType({
  name: "ratioItem",
  title: "Ingredient ratio",
  type: "object",
  fields: [
    defineField({
      name: "material",
      title: "Material",
      type: "reference",
      to: [{ type: "material" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "parts",
      title: "Parts",
      type: "number",
      description: "Relative part, e.g. 3 of 3:2:1. The calculator normalises any total.",
      validation: (rule) => rule.required().min(0.1).max(100),
    }),
    defineField({
      name: "notes",
      title: "Notes",
      type: "string",
      description: "Optional, e.g. sift out dust, rinse before use.",
    }),
  ],
  preview: {
    select: { title: "parts", material: "material.name" },
    prepare: ({ title, material }) => ({
      title: `${title ?? "?"} part(s)`,
      subtitle: material ?? "Material",
    }),
  },
});

export const buildStep = defineType({
  name: "buildStep",
  title: "Build step",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Step title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 4,
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "durationMinutes", title: "Approx. minutes", type: "number", validation: (r) => r.min(0) }),
  ],
  preview: {
    select: { title: "title", subtitle: "description" },
  },
});

export const paletteColor = defineType({
  name: "paletteColor",
  title: "Palette colour",
  type: "object",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "hex",
      title: "Hex",
      type: "string",
      validation: (rule) => rule.required().regex(/^#[0-9a-fA-F]{6}$/, { name: "hex" }),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "hex" },
  },
});

export const affiliateProduct = defineType({
  name: "affiliateProduct",
  title: "Affiliate product",
  type: "object",
  fields: [
    defineField({ name: "name", title: "Product name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "merchant", title: "Merchant", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "url",
      title: "Affiliate URL",
      type: "url",
      validation: (rule) => rule.required().uri({ scheme: ["http", "https"] }),
    }),
    defineField({ name: "disclosure", title: "Disclosure line", type: "string" }),
    defineField({ name: "lastChecked", title: "Last checked", type: "date" }),
  ],
});
