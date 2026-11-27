import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { apiVersion, dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";

export default defineConfig({
  name: "bioterralab",
  title: "BioTerraLab",
  basePath: "/studio",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Keep technical/internal document types out of the editor's way.
    templates: (prev) =>
      prev.filter(
        (template) =>
          !["siteSettings"].includes(template.schemaType) &&
          template.schemaType !== "sanity.imageAsset",
      ),
  },
  plugins: [
    structureTool({ structure }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
  document: {
    // Singletons cannot be duplicated or deleted from the structure.
    actions: (actions, { schemaType }) =>
      schemaType === "siteSettings"
        ? actions.filter((action) => !["duplicate", "delete", "unpublish"].includes(action.action ?? ""))
        : actions,
    newDocumentOptions: (prev) =>
      prev.filter((option) => option.templateId !== "siteSettings"),
  },
});
