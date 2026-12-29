import { defineArrayMember, defineField, defineType } from "sanity";
import { CONTENT_GROUPS, featuredField, slugField } from "../_helpers";

const stringList = (name: string, title: string, group: string) =>
  defineField({
    name,
    title,
    type: "array",
    group,
    of: [defineArrayMember({ type: "string" })],
  });

/**
 * Editorial schema for BioTerra World regions. The public site currently reads
 * the typed code dataset in `src/content/world`; this schema mirrors the same
 * structure so the 25 records can be migrated into Sanity without changing
 * page semantics or inventing a second content model.
 */
export const worldRegion = defineType({
  name: "worldRegion",
  title: "World region",
  type: "document",
  groups: CONTENT_GROUPS,
  fields: [
    defineField({
      name: "name",
      title: "Region name",
      type: "string",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    slugField("name", "Stable URL segment used at /world/[slug]. Do not change it once published."),
    stringList("alternateNames", "Alternate names", "content"),
    defineField({
      name: "continent",
      title: "Continent",
      type: "string",
      group: "taxonomy",
      options: {
        list: [
          { title: "South America", value: "south-america" },
          { title: "Africa", value: "africa" },
          { title: "Asia", value: "asia" },
          { title: "Oceania", value: "oceania" },
          { title: "North America", value: "north-america" },
          { title: "Europe", value: "europe" },
          { title: "Antarctica", value: "antarctica" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    stringList("countries", "Countries / territories", "facts"),
    defineField({ name: "latitude", title: "Region-centre latitude", type: "number", group: "facts", validation: (rule) => rule.required().min(-90).max(90) }),
    defineField({ name: "longitude", title: "Region-centre longitude", type: "number", group: "facts", validation: (rule) => rule.required().min(-180).max(180) }),
    defineField({
      name: "biome",
      title: "Biome",
      type: "string",
      group: "taxonomy",
      options: {
        list: [
          { title: "Tropical rainforest", value: "tropical-rainforest" },
          { title: "Temperate & ancient forest", value: "temperate-forest" },
          { title: "Desert", value: "desert" },
          { title: "Arctic & polar", value: "arctic-polar" },
          { title: "Tropical montane cloud forest", value: "cloud-forest" },
          { title: "Tropical wetland", value: "wetland" },
          { title: "Mangrove", value: "mangrove" },
          { title: "Coral reef", value: "coral-reef" },
          { title: "Alpine", value: "alpine" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    stringList("ecosystemTypes", "Ecosystem types", "taxonomy"),
    defineField({ name: "geographicType", title: "Geographic type", type: "string", group: "taxonomy", validation: (rule) => rule.required() }),
    defineField({
      name: "classificationNote",
      title: "Classification note",
      type: "text",
      rows: 4,
      group: "taxonomy",
      description: "Make explicit whether this is a biome, ecosystem, geographic region and/or protected area.",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "description", title: "Short description", type: "text", rows: 2, group: "content", validation: (rule) => rule.required() }),
    defineField({ name: "heroDescription", title: "Hero description", type: "text", rows: 3, group: "content", validation: (rule) => rule.required() }),

    defineField({
      name: "geography",
      title: "Geography",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "position", title: "Position", type: "text", rows: 2 }),
        defineField({ name: "terrain", title: "Terrain", type: "text", rows: 2 }),
        defineField({ name: "elevation", title: "Elevation", type: "text", rows: 2 }),
        stringList("features", "Landscape features", "content"),
        defineField({ name: "context", title: "Regional context", type: "text", rows: 3 }),
      ],
    }),
    defineField({
      name: "climate",
      title: "Climate",
      type: "object",
      group: "facts",
      fields: [
        defineField({ name: "classification", title: "Classification", type: "text", rows: 2 }),
        defineField({ name: "temperature", title: "Temperature", type: "text", rows: 2 }),
        defineField({ name: "precipitation", title: "Precipitation", type: "text", rows: 2 }),
        defineField({ name: "humidity", title: "Humidity", type: "text", rows: 2 }),
        defineField({ name: "seasons", title: "Seasons", type: "text", rows: 2 }),
        defineField({ name: "conditions", title: "Weather and drivers", type: "text", rows: 3 }),
        defineField({ name: "note", title: "Climate note", type: "text", rows: 2 }),
      ],
    }),
    defineField({
      name: "ecosystem",
      title: "Ecosystem",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "vegetation", title: "Vegetation", type: "text", rows: 3 }),
        defineField({ name: "soil", title: "Soil", type: "text", rows: 3 }),
        defineField({ name: "water", title: "Water", type: "text", rows: 3 }),
        defineField({ name: "nutrientCycles", title: "Nutrient cycles", type: "text", rows: 3 }),
        stringList("microhabitats", "Microhabitats", "content"),
        stringList("interactions", "Ecological interactions", "content"),
      ],
    }),
    defineField({
      name: "flora",
      title: "Flora",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "object",
          name: "worldFlora",
          fields: [
            defineField({ name: "id", title: "Stable species id", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "commonName", title: "Common name", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "scientificName", title: "Scientific name", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "description", title: "Description", type: "text", rows: 3 }),
            defineField({ name: "habitat", title: "Habitat", type: "text", rows: 2 }),
            defineField({ name: "ecologicalRole", title: "Ecological role", type: "text", rows: 2 }),
            defineField({ name: "adaptations", title: "Adaptations", type: "text", rows: 2 }),
            defineField({ name: "relatedPlantSlug", title: "Related BioTerraLab plant slug", type: "string" }),
            defineField({ name: "relatedPlantIsAnalogue", title: "Related plant is an analogue", type: "boolean", initialValue: false }),
          ],
        }),
      ],
    }),
    defineField({
      name: "fauna",
      title: "Fauna",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "object",
          name: "worldFauna",
          fields: [
            defineField({ name: "id", title: "Stable species id", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "commonName", title: "Common name", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "scientificName", title: "Scientific name", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "description", title: "Description", type: "text", rows: 3 }),
            defineField({ name: "habitat", title: "Habitat", type: "text", rows: 2 }),
            defineField({ name: "ecologicalRole", title: "Ecological role", type: "text", rows: 2 }),
            defineField({ name: "adaptations", title: "Adaptations", type: "text", rows: 2 }),
          ],
        }),
      ],
    }),
    defineField({
      name: "adaptations",
      title: "Adaptations",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "object",
          name: "worldAdaptation",
          fields: [
            defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "detail", title: "Detail", type: "text", rows: 3 }),
            defineField({ name: "species", title: "Species", type: "string" }),
          ],
        }),
      ],
    }),
    defineField({
      name: "conservation",
      title: "Conservation",
      type: "object",
      group: "facts",
      fields: [
        defineField({ name: "status", title: "Status summary", type: "text", rows: 3 }),
        stringList("threats", "Threats", "facts"),
        stringList("degradation", "Degradation and impacts", "facts"),
        stringList("challenges", "Conservation challenges", "facts"),
        defineField({
          name: "initiatives",
          title: "Initiatives and protected areas",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "worldInitiative",
              fields: [
                defineField({ name: "name", title: "Name", type: "string", validation: (rule) => rule.required() }),
                defineField({ name: "detail", title: "Detail", type: "text", rows: 3 }),
                defineField({ name: "url", title: "URL", type: "url" }),
              ],
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "visualEnvironment",
      title: "Visual environment",
      type: "object",
      group: "content",
      fields: [
        defineField({
          name: "scene",
          title: "Scene type",
          type: "string",
          options: {
            list: [
              "rainforest", "temperate-forest", "desert", "arctic", "antarctic",
              "cloud-forest", "wetland", "mangrove", "reef", "alpine",
            ],
          },
        }),
        defineField({ name: "variant", title: "Variant", type: "string" }),
        defineField({
          name: "palette",
          title: "Palette",
          type: "object",
          fields: [
            defineField({ name: "skyTop", title: "Sky top", type: "string" }),
            defineField({ name: "skyBottom", title: "Sky bottom", type: "string" }),
            defineField({ name: "terrain", title: "Terrain", type: "string" }),
            defineField({ name: "terrainDark", title: "Terrain dark", type: "string" }),
            defineField({ name: "strata", title: "Strata", type: "string" }),
            defineField({ name: "accent", title: "Accent", type: "string" }),
            defineField({ name: "water", title: "Water", type: "string" }),
          ],
        }),
        defineField({
          name: "objects",
          title: "Scene objects",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "worldSceneObject",
              fields: [
                defineField({ name: "id", title: "Object id", type: "string", validation: (rule) => rule.required() }),
                defineField({ name: "label", title: "Label", type: "string", validation: (rule) => rule.required() }),
                defineField({ name: "kind", title: "Kind", type: "string" }),
                defineField({ name: "visual", title: "Sprite visual", type: "string" }),
                defineField({
                  name: "grid",
                  title: "Isometric grid coordinates (0–8)",
                  type: "object",
                  fields: [
                    defineField({ name: "x", title: "X", type: "number", validation: (rule) => rule.min(0).max(8) }),
                    defineField({ name: "y", title: "Y", type: "number", validation: (rule) => rule.min(0).max(8) }),
                  ],
                }),
                defineField({ name: "scale", title: "Scale", type: "number", initialValue: 1 }),
                defineField({ name: "detail", title: "Field note detail", type: "text", rows: 3 }),
                defineField({ name: "speciesId", title: "Linked species id", type: "string" }),
                defineField({ name: "layer", title: "Layer", type: "string" }),
              ],
            }),
          ],
        }),
        stringList("legend", "Legend", "content"),
        defineField({ name: "caption", title: "Caption", type: "text", rows: 2 }),
      ],
    }),
    defineField({
      name: "media",
      title: "Real landscape photograph",
      type: "object",
      group: "content",
      description:
        "Licensed photograph used as the primary visual environment for this region. Store the file locally or in Sanity; never hotlink an external image.",
      fields: [
        defineField({ name: "src", title: "Image path", type: "string", validation: (rule) => rule.required() }),
        defineField({ name: "alt", title: "Alt text", type: "text", rows: 2, validation: (rule) => rule.required() }),
        defineField({ name: "caption", title: "Caption", type: "text", rows: 2 }),
        defineField({ name: "credit", title: "Creator / credit", type: "string", validation: (rule) => rule.required() }),
        defineField({ name: "licenseName", title: "Licence name", type: "string", validation: (rule) => rule.required() }),
        defineField({ name: "licenseUrl", title: "Licence URL", type: "url" }),
        defineField({ name: "sourceName", title: "Source name", type: "string" }),
        defineField({ name: "sourceUrl", title: "Source page URL", type: "url" }),
        defineField({ name: "width", title: "Pixel width", type: "number" }),
        defineField({ name: "height", title: "Pixel height", type: "number" }),
      ],
    }),
    defineField({
      name: "references",
      title: "References",
      type: "array",
      group: "editorial",
      of: [
        defineArrayMember({
          type: "object",
          name: "worldReference",
          fields: [
            defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "publisher", title: "Publisher", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "url", title: "URL", type: "url", validation: (rule) => rule.required() }),
            defineField({ name: "accessedAt", title: "Accessed at", type: "date", validation: (rule) => rule.required() }),
            defineField({ name: "note", title: "Note", type: "text", rows: 2 }),
          ],
        }),
      ],
    }),
    defineField({
      name: "related",
      title: "Related BioTerraLab slugs",
      type: "object",
      group: "relations",
      description: "Curated slugs from existing BioTerraLab content — never invent URLs.",
      fields: [
        stringList("plants", "Plants", "relations"),
        stringList("terrariumTypes", "Terrarium types", "relations"),
        stringList("guides", "Guides", "relations"),
        stringList("articles", "Articles", "relations"),
        stringList("glossary", "Glossary terms", "relations"),
        stringList("scapes", "Scapes", "relations"),
      ],
    }),
    featuredField("Feature in World"),
    defineField({ name: "detailed", title: "Detailed field guide", type: "boolean", group: "editorial", initialValue: false }),
    defineField({
      name: "publishedStatus",
      title: "Publication status",
      type: "string",
      group: "editorial",
      options: {
        list: [
          { title: "Draft", value: "draft" },
          { title: "In review", value: "review" },
          { title: "Published", value: "published" },
          { title: "Needs update", value: "needs-update" },
        ],
        layout: "radio",
      },
      initialValue: "draft",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "updatedAt", title: "Guide updated", type: "date", group: "editorial" }),
    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
  ],
  preview: {
    select: { title: "name", subtitle: "geographicType" },
  },
});
