import { defineArrayMember, defineField, defineType } from "sanity";

export const tableBlock = defineType({
  name: "tableBlock",
  title: "Table",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Table title", type: "string" }),
    defineField({
      name: "hasHeaderRow",
      title: "First row is a header",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "rows",
      title: "Rows",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "tableRow",
          fields: [
            defineField({
              name: "cells",
              title: "Cells",
              type: "array",
              of: [{ type: "string" }],
              validation: (rule) => rule.min(1).max(6),
            }),
          ],
          preview: {
            select: { cells: "cells" },
            prepare: ({ cells }) => ({
              title: Array.isArray(cells) ? cells.join(" · ") : "Empty row",
            }),
          },
        }),
      ],
      validation: (rule) => rule.min(2).max(30),
    }),
  ],
  preview: {
    select: { title: "title", rows: "rows" },
    prepare: ({ title, rows }) => ({
      title: title || "Table",
      subtitle: `${Array.isArray(rows) ? rows.length : 0} rows`,
    }),
  },
});

export const calloutBlock = defineType({
  name: "calloutBlock",
  title: "Callout",
  type: "object",
  fields: [
    defineField({
      name: "tone",
      title: "Tone",
      type: "string",
      options: {
        list: [
          { title: "Note", value: "note" },
          { title: "Tip", value: "tip" },
          { title: "Caution", value: "caution" },
        ],
        layout: "radio",
      },
      initialValue: "note",
    }),
    defineField({ name: "title", title: "Heading", type: "string" }),
    defineField({
      name: "text",
      title: "Text",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "text" },
    prepare: ({ title, subtitle }) => ({ title: title || "Callout", subtitle }),
  },
});

export const diagramBlock = defineType({
  name: "diagramBlock",
  title: "Diagram",
  type: "object",
  fields: [
    defineField({
      name: "diagram",
      title: "Diagram",
      type: "string",
      options: {
        list: [
          { title: "Closed terrarium layers", value: "closed-layers" },
          { title: "Mould cycle", value: "mould-cycle" },
          { title: "Open vs closed", value: "open-vs-closed" },
          { title: "Drainage layers", value: "drainage-layers" },
          { title: "Moss contact", value: "moss-contact" },
          { title: "Epiphyte mount", value: "epiphyte-mount" },
          { title: "Paludarium bank", value: "paludarium-bank" },
          { title: "Fungus gnat life cycle", value: "gnat-life-cycle" },
          { title: "Spider mite damage", value: "mite-damage" },
          { title: "Root health", value: "root-health" },
          { title: "Algae vs cyanobacteria", value: "algae-vs-cyano" },
          { title: "Anaerobic zones", value: "anaerobic-zones" },
          { title: "Particle functions", value: "particle-functions" },
          { title: "Charcoal saturation", value: "charcoal-saturation" },
          { title: "ABG layers", value: "abg-layers" },
          { title: "Coir vs peat", value: "coir-vs-peat" },
          { title: "Pruning cut", value: "pruning-cut" },
          { title: "Begonia crown", value: "begonia-crown" },
          { title: "Bog water level", value: "bog-water-level" },
          { title: "Mossarium section", value: "mossarium-section" },
          { title: "Bottle tools", value: "bottle-tools" },
          { title: "Desert mounding", value: "desert-mounding" },
          { title: "Epiphyte wall", value: "epiphyte-wall" },
          { title: "Waterline section", value: "waterline-section" },
          { title: "Light falloff", value: "light-falloff" },
          { title: "Desk light", value: "desk-light" },
          { title: "Wicking", value: "wicking" },
          { title: "Packing", value: "packing" },
          { title: "Pet barrier", value: "pet-barrier" },
          { title: "Food web", value: "food-web" },
          { title: "Bioactive vs sterile", value: "bioactive-vs-sterile" },
          { title: "Water paths", value: "water-paths" },
          { title: "Glass vs acrylic", value: "glass-vs-acrylic" },
          { title: "Rebuild decision", value: "rebuild-decision" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "title", title: "Caption heading", type: "string" }),
    defineField({ name: "caption", title: "Caption", type: "text", rows: 2 }),
  ],
  preview: {
    select: { title: "title", subtitle: "diagram" },
    prepare: ({ title, subtitle }) => ({ title: title || "Diagram", subtitle }),
  },
});

export const blockContent = defineType({
  name: "blockContent",
  title: "Body",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Paragraph", value: "normal" },
        { title: "Heading 2", value: "h2" },
        { title: "Heading 3", value: "h3" },
        { title: "Heading 4", value: "h4" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bulleted list", value: "bullet" },
        { title: "Numbered list", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Strong", value: "strong" },
          { title: "Emphasis", value: "em" },
          { title: "Code", value: "code" },
          { title: "Scientific name", value: "sci" },
        ],
        annotations: [
          defineArrayMember({
            name: "link",
            title: "External link",
            type: "object",
            fields: [
              defineField({
                name: "href",
                title: "URL",
                type: "url",
                validation: (rule) =>
                  rule.required().uri({ scheme: ["http", "https", "mailto"] }),
              }),
              defineField({
                name: "openInNewTab",
                title: "Open in a new tab",
                type: "boolean",
                initialValue: false,
              }),
            ],
          }),
          defineArrayMember({
            name: "internalLink",
            title: "Internal link",
            type: "object",
            fields: [
              defineField({
                name: "reference",
                title: "Reference",
                type: "reference",
                to: [
                  { type: "plant" },
                  { type: "material" },
                  { type: "substrate" },
                  { type: "terrariumType" },
                  { type: "scape" },
                  { type: "problem" },
                  { type: "guide" },
                  { type: "article" },
                  { type: "indoorGreenSpace" },
                  { type: "glossaryTerm" },
                ],
                validation: (rule) => rule.required(),
              }),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({ type: "imageWithAlt" }),
    defineArrayMember({ type: "tableBlock" }),
    defineArrayMember({ type: "calloutBlock" }),
    defineArrayMember({ type: "diagramBlock" }),
  ],
});
