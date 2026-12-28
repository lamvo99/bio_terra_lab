import type { SchemaTypeDefinition } from "sanity";

// Objects
import { seo } from "./objects/seo";
import { imageWithAlt } from "./objects/imageWithAlt";
import { blockContent, calloutBlock, diagramBlock, tableBlock } from "./objects/blockContent";
import {
  affiliateProduct,
  buildStep,
  dimensions,
  paletteColor,
  ratioItem,
} from "./objects/shared";

// Documents
import { article } from "./documents/article";
import { author } from "./documents/author";
import { category } from "./documents/category";
import { glossaryTerm } from "./documents/glossaryTerm";
import { guide } from "./documents/guide";
import { indoorGreenSpace } from "./documents/indoorGreenSpace";
import { material } from "./documents/material";
import { plant } from "./documents/plant";
import { problem } from "./documents/problem";
import { scape } from "./documents/scape";
import { siteSettings } from "./documents/siteSettings";
import { source } from "./documents/source";
import { substrate } from "./documents/substrate";
import { tag } from "./documents/tag";
import { terrariumType } from "./documents/terrariumType";
import { tool } from "./documents/tool";
import { worldRegion } from "./documents/worldRegion";

export const schemaTypes: SchemaTypeDefinition[] = [
  // Documents
  plant,
  material,
  substrate,
  terrariumType,
  scape,
  problem,
  guide,
  article,
  glossaryTerm,
  indoorGreenSpace,
  worldRegion,
  tool,
  author,
  category,
  tag,
  source,
  siteSettings,

  // Objects
  seo,
  imageWithAlt,
  blockContent,
  tableBlock,
  calloutBlock,
  diagramBlock,
  dimensions,
  ratioItem,
  buildStep,
  paletteColor,
  affiliateProduct,
];
