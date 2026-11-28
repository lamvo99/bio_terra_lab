import { defineField } from "sanity";

export const STATUS_OPTIONS = [
  { title: "Draft", value: "draft" },
  { title: "In review", value: "review" },
  { title: "Published", value: "published" },
  { title: "Needs update", value: "needs-update" },
] as const;

export const CONFIDENCE_OPTIONS = [
  { title: "Verified — checked against primary sources", value: "verified" },
  { title: "Well supported — consistent multiple sources", value: "well-supported" },
  { title: "Community observation — grower experience", value: "community-observation" },
  { title: "Needs review — incomplete or uncertain", value: "needs-review" },
] as const;

export const LEVEL_OPTIONS = [
  { title: "Low", value: "low" },
  { title: "Low–medium", value: "low-medium" },
  { title: "Medium", value: "medium" },
  { title: "Medium–high", value: "medium-high" },
  { title: "High", value: "high" },
  { title: "Very high", value: "very-high" },
  { title: "Unknown", value: "unknown" },
] as const;

export const DIFFICULTY_OPTIONS = [
  { title: "Beginner", value: "beginner" },
  { title: "Easy", value: "easy" },
  { title: "Moderate", value: "moderate" },
  { title: "Advanced", value: "advanced" },
  { title: "Expert", value: "expert" },
] as const;

export const GROWTH_RATE_OPTIONS = [
  { title: "Slow", value: "slow" },
  { title: "Moderate", value: "moderate" },
  { title: "Fast", value: "fast" },
  { title: "Unknown", value: "unknown" },
] as const;

export const PLANT_GROUP_OPTIONS = [
  { title: "Tropical foliage", value: "tropical" },
  { title: "Aroid", value: "aroid" },
  { title: "Fern", value: "fern" },
  { title: "Moss", value: "moss" },
  { title: "Orchid", value: "orchid" },
  { title: "Carnivorous plant", value: "carnivorous" },
  { title: "Terrarium groundcover", value: "groundcover" },
  { title: "Aquatic / marginal", value: "aquatic-marginal" },
  { title: "Succulent / arid", value: "succulent-arid" },
  { title: "Bromeliad", value: "bromeliad" },
] as const;

export const SUITABILITY_OPTIONS = [
  { title: "Excellent", value: "excellent" },
  { title: "Good", value: "good" },
  { title: "Limited", value: "limited" },
  { title: "Not suitable", value: "not-suitable" },
  { title: "Unknown / not verified", value: "unknown" },
] as const;

export const CONTENT_GROUPS = [
  { name: "content", title: "Content", default: true },
  { name: "taxonomy", title: "Classification" },
  { name: "facts", title: "Facts & measurements" },
  { name: "care", title: "Care & cultivation" },
  { name: "relations", title: "Related content" },
  { name: "editorial", title: "Editorial & sources" },
  { name: "seo", title: "SEO" },
];

export function slugField(source: string, description?: string) {
  return defineField({
    name: "slug",
    title: "Slug",
    type: "slug",
    group: "content",
    options: { source, maxLength: 96 },
    description:
      description ??
      "Stable URL segment. Do not change it when only the title changes — old URLs depend on it.",
    validation: (rule) => rule.required().error("A slug is required for public URLs."),
  });
}

export function statusField() {
  return defineField({
    name: "status",
    title: "Editorial status",
    type: "string",
    group: "editorial",
    options: { list: [...STATUS_OPTIONS], layout: "radio" },
    initialValue: "draft",
    description:
      "Only Published records are queried by the public site. Draft and review records stay private.",
    validation: (rule) => rule.required(),
  });
}

export function confidenceField() {
  return defineField({
    name: "editorialConfidence",
    title: "Editorial confidence",
    type: "string",
    group: "editorial",
    options: { list: [...CONFIDENCE_OPTIONS], layout: "radio" },
    initialValue: "needs-review",
    description:
      "Be explicit about how well a claim is supported. Observations must not look like verified science.",
  });
}

export function sourcesField() {
  return defineField({
    name: "sources",
    title: "Sources",
    type: "array",
    group: "editorial",
    of: [{ type: "reference", to: [{ type: "source" }] }],
    description: "Every technical claim should trace back to a listed source where one exists.",
    validation: (rule) => rule.unique(),
  });
}

export function publishedAtField() {
  return defineField({
    name: "publishedAt",
    title: "Published at",
    type: "datetime",
    group: "editorial",
    initialValue: () => new Date().toISOString(),
  });
}

export function updatedAtField() {
  return defineField({
    name: "updatedAt",
    title: "Last updated",
    type: "datetime",
    group: "editorial",
    description: "Update this only when the content meaningfully changed.",
  });
}

export function lastReviewedField() {
  return defineField({
    name: "lastReviewedAt",
    title: "Last reviewed",
    type: "date",
    group: "editorial",
    description: "Technical database records should be re-checked periodically.",
  });
}

export function featuredField(label = "Feature on homepage") {
  return defineField({
    name: "featured",
    title: label,
    type: "boolean",
    group: "editorial",
    initialValue: false,
  });
}

export function summaryField(description?: string) {
  return defineField({
    name: "summary",
    title: "Summary",
    type: "text",
    rows: 3,
    group: "content",
    description:
      description ??
      "One or two plain-language sentences used on cards, listings and meta descriptions.",
    validation: (rule) =>
      rule.required().min(40).max(320).warning("Aim for 40–320 characters for useful previews."),
  });
}

export function mainImageField() {
  return defineField({
    name: "mainImage",
    title: "Main image",
    type: "imageWithAlt",
    group: "content",
    description:
      "Upload a licensed photograph. Alt text and rights metadata are required. Without an image the site shows a neutral 'photograph pending' surface rather than a fake illustration.",
  });
}
