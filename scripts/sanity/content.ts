import { articles } from "./data/articles";
import { glossaryTerms } from "./data/glossary";
import { guides } from "./data/guides";
import { indoorSpaces } from "./data/indoorSpaces";
import { materials } from "./data/materials";
import { mossAndFerns } from "./data/mossFerns";
import { tropicalPlants } from "./data/plants";
import { problems } from "./data/problems";
import { scapes } from "./data/scapes";
import { siteSettings } from "./data/settings";
import { sources } from "./data/sources";
import { substrates } from "./data/substrates";
import { authors, categories, tags } from "./data/taxonomy";
import { terrariumTypes } from "./data/terrariumTypes";
import { tools } from "./data/tools";
import type { SeedDocument } from "./data/helpers";

/** All plant records, including ferns and mosses, which share the unified schema. */
export const plants: SeedDocument[] = [...tropicalPlants, ...mossAndFerns];

export const allDocuments: SeedDocument[] = [
  ...authors,
  ...categories,
  ...tags,
  ...sources,
  siteSettings,
  ...plants,
  ...materials,
  ...substrates,
  ...terrariumTypes,
  ...scapes,
  ...problems,
  ...guides,
  ...articles,
  ...glossaryTerms,
  ...indoorSpaces,
  ...tools,
];
