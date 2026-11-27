import { allDocuments } from "./content";
import type { SeedDocument } from "./data/helpers";

/**
 * Content integrity checks shared by the seed script, the validation CLI and
 * the unit tests. These are deliberately structural: they catch missing fields,
 * duplicate slugs, broken references and implausible ratios before anything is
 * written to Sanity.
 */

interface FieldRule {
  required?: string[];
  mustHaveSlug?: boolean;
}

const RULES: Record<string, FieldRule> = {
  plant: {
    required: ["title", "summary", "scientificName", "plantGroup", "difficulty", "status", "editorialConfidence"],
    mustHaveSlug: true,
  },
  material: { required: ["title", "summary", "materialType"], mustHaveSlug: true },
  substrate: { required: ["title", "summary", "components", "moistureRetention", "aeration"], mustHaveSlug: true },
  terrariumType: { required: ["title", "summary", "enclosureType", "difficulty"], mustHaveSlug: true },
  scape: { required: ["title", "summary", "buildDifficulty", "plantList", "buildSteps"], mustHaveSlug: true },
  problem: { required: ["title", "summary", "symptoms", "immediateActions", "severity"], mustHaveSlug: true },
  article: { required: ["title", "summary", "author", "body"], mustHaveSlug: true },
  guide: { required: ["title", "summary", "difficulty", "author", "body"], mustHaveSlug: true },
  glossaryTerm: { required: ["term", "summary", "definition"], mustHaveSlug: true },
  indoorGreenSpace: { required: ["title", "summary", "maintenanceLevel"], mustHaveSlug: true },
  tool: { required: ["title", "summary", "toolKey"], mustHaveSlug: true },
  author: { required: ["name"], mustHaveSlug: true },
  category: { required: ["title"], mustHaveSlug: true },
  tag: { required: ["title"], mustHaveSlug: true },
  source: { required: ["title", "publisher", "sourceType"] },
  siteSettings: { required: ["title"] },
};

const VALID_STATUS = new Set(["draft", "review", "published", "needs-update"]);
const VALID_CONFIDENCE = new Set(["verified", "well-supported", "community-observation", "needs-review"]);

function isNonEmpty(value: unknown): boolean {
  if (value == null) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "object") return Object.keys(value as Record<string, unknown>).length > 0;
  return true;
}

function collectRefs(value: unknown, acc: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const item of value) collectRefs(item, acc);
    return acc;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record._ref === "string") acc.push(record._ref);
    for (const [key, child] of Object.entries(record)) {
      if (key !== "_ref") collectRefs(child, acc);
    }
  }
  return acc;
}

export interface ContentStats {
  total: number;
  byType: Record<string, number>;
  plantsByGroup: Record<string, number>;
}

export interface ValidationResult {
  errors: string[];
  warnings: string[];
  stats: ContentStats;
}

export function validateDocuments(documents: SeedDocument[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const ids = new Set<string>();
  const slugs = new Map<string, string>();
  const byType: Record<string, number> = {};
  const plantsByGroup: Record<string, number> = {};

  for (const doc of documents) {
    const type = doc._type;
    const id = doc._id;
    byType[type] = (byType[type] ?? 0) + 1;

    if (!id || !id.trim()) {
      errors.push(`${type}: document without _id`);
      continue;
    }
    if (ids.has(id)) errors.push(`Duplicate _id: ${id}`);
    ids.add(id);

    const rule = RULES[type];
    if (!rule) {
      errors.push(`${id}: unknown document type "${type}"`);
      continue;
    }

    for (const field of rule.required ?? []) {
      if (!isNonEmpty(doc[field])) errors.push(`${id}: missing required field "${field}"`);
    }

    const slug = (doc.slug as { current?: string } | undefined)?.current;
    if (rule.mustHaveSlug && !slug) errors.push(`${id}: missing slug.current`);
    if (slug) {
      const key = `${type}:${slug}`;
      if (slugs.has(key)) errors.push(`Duplicate slug "${slug}" for type ${type} (${slugs.get(key)}, ${id})`);
      slugs.set(key, id);
    }

    if (doc.status != null && !VALID_STATUS.has(String(doc.status))) {
      errors.push(`${id}: invalid status "${String(doc.status)}"`);
    }
    if (doc.editorialConfidence != null && !VALID_CONFIDENCE.has(String(doc.editorialConfidence))) {
      errors.push(`${id}: invalid editorialConfidence "${String(doc.editorialConfidence)}"`);
    }
    if (doc.status === "published" && !isNonEmpty(doc.summary) && type !== "siteSettings" && type !== "source") {
      errors.push(`${id}: published document without a summary`);
    }

    if (type === "plant") {
      const group = String(doc.plantGroup ?? "unknown");
      plantsByGroup[group] = (plantsByGroup[group] ?? 0) + 1;
      const temp = doc.temperature as { minC?: number; maxC?: number } | undefined;
      if (temp?.minC != null && temp?.maxC != null && temp.minC >= temp.maxC) {
        errors.push(`${id}: temperature minimum is not below maximum`);
      }
    }

    if (type === "substrate") {
      const components = doc.components as { parts?: number }[] | undefined;
      if (!components || components.length < 2) {
        errors.push(`${id}: substrate needs at least two components`);
      } else {
        const total = components.reduce((sum, c) => sum + (c.parts ?? 0), 0);
        if (components.some((c) => !c.parts || c.parts <= 0)) {
          errors.push(`${id}: substrate component with non-positive ratio`);
        }
        if (total <= 0) errors.push(`${id}: substrate ratios sum to zero`);
      }
    }

    if (type === "scape") {
      const steps = doc.buildSteps as unknown[] | undefined;
      if (!steps || steps.length < 3) errors.push(`${id}: scape needs at least three build steps`);
      const plants = doc.plantList as unknown[] | undefined;
      if (!plants || plants.length === 0) errors.push(`${id}: scape has no plants`);
    }

    if ((type === "article" || type === "guide") && isNonEmpty(doc.body) === false) {
      errors.push(`${id}: ${type} has an empty body`);
    }
  }

  for (const doc of documents) {
    for (const refId of collectRefs(doc)) {
      if (!ids.has(refId)) errors.push(`${doc._id}: broken reference to "${refId}"`);
    }
  }

  const published = documents.filter((doc) => doc.status === "published").length;
  if (published === 0) warnings.push("No published documents — the public site will be empty.");

  return {
    errors,
    warnings,
    stats: { total: documents.length, byType, plantsByGroup },
  };
}

export function validateAll(): ValidationResult {
  return validateDocuments(allDocuments);
}
