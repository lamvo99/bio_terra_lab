import { defineField, defineType } from "sanity";

const RIGHTS = [
  { title: "Verified free to use", value: "verified_free" },
  { title: "Public domain", value: "public_domain" },
  { title: "CC0", value: "cc0" },
  { title: "CC BY", value: "cc_by" },
  { title: "CC BY-SA", value: "cc_by_sa" },
  { title: "Licensed (paid / direct permission)", value: "licensed" },
  { title: "Permission required", value: "permission_required" },
  { title: "Unknown — do not publish", value: "unknown" },
] as const;

export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Image",
  type: "object",
  fields: [
    defineField({
      name: "image",
      title: "Image asset",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description:
        "Describe what is actually visible: subject, context and important details. No keywords, no 'image of'.",
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as { image?: { asset?: unknown } } | undefined;
          if (parent?.image?.asset && !value) return "Alt text is required whenever an image is uploaded.";
          if (typeof value === "string" && value.length > 250) return "Keep alt text under 250 characters.";
          return true;
        }),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
      description: "Context the alt cannot carry: placement, materials, what to notice. Do not repeat the alt verbatim.",
    }),
    defineField({
      name: "creator",
      title: "Photographer / creator",
      type: "string",
      description: "As credited by the source. Do not invent names.",
    }),
    defineField({
      name: "sourceName",
      title: "Source",
      type: "string",
      description: "e.g. Wikimedia Commons, Unsplash, BioTerraLab studio.",
    }),
    defineField({
      name: "sourceUrl",
      title: "Source URL",
      type: "url",
      description: "Link to the original file page, not a hotlinked image URL.",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "licenseName",
      title: "Licence name",
      type: "string",
      description: "e.g. CC BY-SA 4.0, CC0 1.0, Unsplash License.",
    }),
    defineField({
      name: "licenseUrl",
      title: "Licence URL",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "rightsStatus",
      title: "Rights status",
      type: "string",
      options: { list: [...RIGHTS], layout: "radio" },
      initialValue: "unknown",
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as { image?: { asset?: unknown } } | undefined;
          if (parent?.image?.asset && !value) return "Rights status is required before publishing an image.";
          if (value === "unknown" && parent?.image?.asset) {
            return "Images with unknown rights must not be published. Replace the image or record the verified licence.";
          }
          return true;
        }),
    }),
    defineField({
      name: "attributionRequired",
      title: "Attribution required",
      type: "boolean",
      initialValue: true,
      description: "Keep true for CC BY and CC BY-SA. Set false only for CC0 / public domain.",
    }),
    defineField({
      name: "attribution",
      title: "Attribution line (legacy)",
      type: "string",
      description: "Optional pre-composed line. The structured fields above are preferred.",
    }),
    defineField({
      name: "license",
      title: "Licence (legacy)",
      type: "string",
      description: "Optional free-text licence label kept for older records.",
    }),
    defineField({
      name: "verificationState",
      title: "Verification state",
      type: "string",
      options: {
        list: [
          { title: "Unverified", value: "unverified" },
          { title: "Source checked", value: "source_verified" },
          { title: "Editor verified", value: "editor_verified" },
        ],
        layout: "radio",
      },
      initialValue: "unverified",
      description: "Source checked means the file page and licence were opened; editor verified means the subject was also checked against the record.",
    }),
    defineField({
      name: "verifiedAt",
      title: "Verified on",
      type: "date",
    }),
    defineField({
      name: "internalNotes",
      title: "Internal notes",
      type: "text",
      rows: 2,
      description: "Editorial notes about identification, crop or source verification. Not shown publicly.",
    }),
  ],
  preview: {
    select: { media: "image", title: "alt", subtitle: "creator" },
    prepare: ({ media, title, subtitle }) => ({
      media,
      title: title || "Image",
      subtitle: subtitle ? `© ${subtitle}` : "No creator recorded",
    }),
  },
});
