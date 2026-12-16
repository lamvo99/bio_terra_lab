import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { apiVersion, dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";

import { guardedPublishAction } from "./sanity/life-explorer/actions/publishGuard";
import { schemaTypes as lifeExplorerSchemaTypes } from "./sanity/life-explorer/schemaTypes";
import { structure as lifeExplorerStructure } from "./sanity/life-explorer/structure";
import {
  LIFE_EXPLORER_API_VERSION,
  LIFE_EXPLORER_BASE_PATH,
  LIFE_EXPLORER_DATASET,
  LIFE_EXPLORER_PROJECT_ID,
  LIFE_EXPLORER_WORKSPACE_NAME,
  LIFE_EXPLORER_WORKSPACE_TITLE,
  PRODUCTION_BASE_PATH,
  PRODUCTION_WORKSPACE_NAME,
  PRODUCTION_WORKSPACE_TITLE,
} from "./sanity/life-explorer/workspace";

export default defineConfig([
  {
    name: PRODUCTION_WORKSPACE_NAME,
    title: PRODUCTION_WORKSPACE_TITLE,
    basePath: PRODUCTION_BASE_PATH,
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
          ? actions.filter(
              (action) => !["duplicate", "delete", "unpublish"].includes(action.action ?? ""),
            )
          : actions,
      newDocumentOptions: (prev) =>
        prev.filter((option) => option.templateId !== "siteSettings"),
    },
  },
  {
    name: LIFE_EXPLORER_WORKSPACE_NAME,
    title: LIFE_EXPLORER_WORKSPACE_TITLE,
    basePath: LIFE_EXPLORER_BASE_PATH,
    projectId: LIFE_EXPLORER_PROJECT_ID,
    dataset: LIFE_EXPLORER_DATASET,
    schema: {
      types: lifeExplorerSchemaTypes,
      // Templates are declared explicitly so editors only create content
      // documents, never internal object types.
      templates: (prev) => prev.filter(({ schemaType }) => schemaType !== "lifeAppConfig"),
    },
    plugins: [
      structureTool({ structure: lifeExplorerStructure }),
      visionTool({
        defaultApiVersion: LIFE_EXPLORER_API_VERSION,
        defaultDataset: LIFE_EXPLORER_DATASET,
      }),
    ],
    document: {
      // The app configuration is a singleton, created only by seed scripts.
      newDocumentOptions: (prev, { creationContext }) => {
        if (creationContext.type === "global") {
          return prev.filter(({ templateId }) => templateId !== "lifeAppConfig");
        }
        return prev;
      },
      actions: (prev, context) => {
        const filtered = prev.filter(({ action }) => {
          if (action === "publish") return false;
          if (
            context.schemaType === "lifeAppConfig" &&
            (action === "duplicate" || action === "delete")
          ) {
            return false;
          }
          return true;
        });
        return [...filtered, guardedPublishAction];
      },
    },
    releases: {
      enabled: true,
    },
  },
]);
