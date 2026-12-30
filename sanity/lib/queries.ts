/**
 * Central GROQ definitions. Every page pulls its query from here so
 * projections stay consistent and refactors happen in one place.
 */

const imageFields = `{ image{asset, hotspot, crop}, alt, caption, attribution, license, rightsStatus, verificationState, verifiedAt, creator, sourceName, sourceUrl, licenseName, licenseUrl, attributionRequired }`;
const seoFields = `seo{metaTitle, metaDescription, canonicalUrl, noIndex}`;
const sourceFields = `sources[]->{_id, title, publisher, url, sourceType, accessedAt}`;
const tagFields = `tags[]->{_id, title, slug}`;
const categoryFields = `category->{_id, title, slug, description}`;
const authorFields = `author->{_id, name, slug, role, bio}`;

export const plantCardProjection = `{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  scientificName, plantGroup, difficulty, lightLevel, humidity, toxicity, growthRate, growthHabit, aquatic,
  "mainImage": mainImage${imageFields},
  "tags": ${tagFields}
}`;

/** Minimal plant projection used by the homepage specimen register and filters. */
export const homePlantProjection = `{
  _id, _type, title, slug, scientificName, plantGroup, difficulty, lightLevel, humidity, toxicity, featured,
  "mainImage": mainImage${imageFields}
}`;

export const materialCardProjection = `{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  materialType, description, waterRetention, drainage, aeration, suitableEcosystems,
  "mainImage": mainImage${imageFields},
  "tags": ${tagFields}
}`;

export const substrateCardProjection = `{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  moistureRetention, aeration,
  ecosystem->{_id, title, slug},
  components[]{parts, notes, material->${materialCardProjection}},
  "mainImage": mainImage${imageFields}
}`;

export const terrariumTypeCardProjection = `{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  enclosureType, difficulty, humidityProfile, ventilationProfile,
  "mainImage": mainImage${imageFields}
}`;

export const scapeCardProjection = `{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  buildDifficulty, dimensions, setupTimeHours, containerType, layers,
  ecosystemType->{_id, title, slug, enclosureType},
  "substrateRecipe": substrateRecipe->${substrateCardProjection},
  "mainImage": mainImage${imageFields}
}`;

export const problemCardProjection = `{
  _id, _type, title, slug, summary, featured, editorialConfidence, severity,
  "mainImage": mainImage${imageFields},
  "tags": ${tagFields}
}`;

export const guideCardProjection = `{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  difficulty, readingTime, estimatedTimeMinutes, publishedAt, updatedAt,
  category->{_id, title, slug},
  "author": ${authorFields},
  "mainImage": mainImage${imageFields}
}`;

export const articleCardProjection = `{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  readingTime, difficulty, publishedAt, updatedAt,
  "category": ${categoryFields},
  "author": ${authorFields},
  "mainImage": mainImage${imageFields}
}`;

export const glossaryCardProjection = `{
  _id, _type, "title": term, term, slug, summary, alsoKnownAs, editorialConfidence,
  "mainImage": mainImage${imageFields}
}`;

export const indoorSpaceCardProjection = `{
  _id, _type, title, slug, summary, featured,
  maintenanceLevel, roomContext, lightConditions,
  "mainImage": mainImage${imageFields}
}`;

export const toolCardProjection = `{
  _id, _type, title, slug, summary, toolKey, order, inputsSummary, outputsSummary
}`;

/* -------------------------------- Settings -------------------------------- */

export const siteSettingsQuery = `*[_type == "siteSettings" && _id == "siteSettings"][0]{
  title, tagline, description, siteUrl, contactEmail, footerNote, announcement, socials,
  heroLabel,
  "heroImage": heroImage${imageFields},
  "heroScape": heroScape->${scapeCardProjection}
}`;

/* --------------------------------- Plants --------------------------------- */

export type PlantSort = "recommended" | "name-asc" | "name-desc" | "reviewed" | "difficulty";

const plantOrder: Record<PlantSort, string> = {
  recommended: "featured desc, title asc",
  "name-asc": "title asc",
  "name-desc": "title desc",
  reviewed: "lastReviewedAt desc",
  difficulty: "difficulty asc",
};

const plantFilters = `_type == "plant" && status == "published"
  && (!defined($group) || plantGroup == $group)
  && (!defined($difficulty) || difficulty in $difficulty)
  && (!defined($light) || lightLevel == $light)
  && (!defined($humidity) || humidity == $humidity)
  && (!defined($toxicity) || toxicity == $toxicity)
  && (!defined($q) || title match $q || scientificName match $q || summary match $q
      || count(commonNames[@ match $q]) > 0 || count(synonyms[@ match $q]) > 0
      || count(tags[]->title[@ match $q]) > 0)`;

export function plantsListQuery(sort: PlantSort): string {
  return `*[${plantFilters}] | order(${plantOrder[sort]}) [$start...$end] ${plantCardProjection}`;
}

export const plantsCountQuery = `count(*[${plantFilters}])`;

// Full directory payload used by the statically generated /plants, /moss and
// /ferns hubs. Filtering, sorting and pagination happen in the browser so
// query-string visits no longer execute a server render per request.
export const plantDirectoryQuery = `*[_type == "plant" && status == "published"] | order(featured desc, title asc) {
  _id, _type, title, slug, summary, featured, editorialConfidence,
  scientificName, commonNames, synonyms, plantGroup, difficulty, lightLevel, humidity, toxicity,
  growthRate, growthHabit, aquatic, lastReviewedAt,
  "mainImage": mainImage${imageFields},
  "tags": ${tagFields}
}`;

export const plantDetailQuery = `*[_type == "plant" && slug.current == $slug && status == "published"][0]{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  scientificName, commonNames, synonyms, plantGroup, family, origin, growthHabit, growthRate, difficulty,
  suitability, lightLevel, lightNotes, temperature, humidity, humidityNotes, humidityRange, luxRange,
  moisturePreference, substratePreference, airflow, matureSize, propagation, toxicity, toxicityNotes, toxicitySourceUrl,
  dormancy, aquatic, petSafety,
  incompatibleConditions, publishedAt, updatedAt, lastReviewedAt,
  "mainImage": mainImage${imageFields},
  "commonProblems": commonProblems[]->${problemCardProjection},
  "compatiblePlants": compatiblePlants[]->${plantCardProjection},
  "careGuides": careGuides[]->${guideCardProjection},
  "category": ${categoryFields},
  "tags": ${tagFields},
  "body": body[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}, "image": image{asset, hotspot, crop}},
  "sources": ${sourceFields},
  ${seoFields}
}`;

export const plantsForGroupQuery = `*[_type == "plant" && status == "published" && plantGroup == $group] | order(title asc) ${plantCardProjection}`;

export const plantsForGroupsQuery = `*[_type == "plant" && status == "published" && plantGroup in $groups] | order(featured desc, title asc) [0...6] ${plantCardProjection}`;

export const plantsByIdsQuery = `*[_type == "plant" && status == "published" && _id in $ids] | order(title asc) {
  _id, _type, title, slug, summary, featured, editorialConfidence,
  scientificName, plantGroup, difficulty, lightLevel, humidity, toxicity, growthRate, growthHabit, aquatic,
  family, origin, temperature, matureSize, suitability, petSafety,
  "mainImage": mainImage${imageFields},
  "tags": ${tagFields}
}`;

export const plantOptionsQuery = `*[_type == "plant" && status == "published"] | order(title asc){
  _id, title, slug, scientificName, plantGroup, difficulty, lightLevel, humidity, temperature,
  moisturePreference, airflow, suitability, toxicity, aquatic,
  "mainImage": mainImage${imageFields}
}`;

export const plannerPlantsQuery = `*[_type == "plant" && status == "published"] | order(featured desc, title asc){
  _id, title, slug, scientificName, plantGroup, difficulty, lightLevel, humidity, temperature,
  matureSize, toxicity, aquatic, growthHabit, summary,
  "mainImage": mainImage${imageFields}
}`;

/* -------------------------------- Materials ------------------------------- */

export const materialsListQuery = `*[_type == "material" && status == "published"
  && (!defined($type) || materialType == $type)
  && (!defined($ecosystem) || $ecosystem in suitableEcosystems)
  && (!defined($q) || title match $q || summary match $q || description match $q)
] | order(title asc) ${materialCardProjection}`;

export const materialDetailQuery = `*[_type == "material" && slug.current == $slug && status == "published"][0]{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  materialType, intendedUse, description, physicalProperties, waterRetention, drainage, aeration,
  phNotes, suitableEcosystems, advantages, limitations, safety, preparation, publishedAt, updatedAt, lastReviewedAt,
  "mainImage": mainImage${imageFields},
  "relatedMaterials": relatedMaterials[]->${materialCardProjection},
  "usedInSubstrates": *[_type == "substrate" && status == "published" && references(^._id)] | order(title asc) {
    _id, _type, title, slug, summary, featured, editorialConfidence, moistureRetention, aeration,
    ecosystem->{_id, title, slug},
    "mainImage": mainImage${imageFields}
  },
  "category": ${categoryFields},
  "tags": ${tagFields},
  "body": body[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}, "image": image{asset, hotspot, crop}},
  "sources": ${sourceFields},
  ${seoFields}
}`;

/* -------------------------------- Substrates ------------------------------ */

export const substratesListQuery = `*[_type == "substrate" && status == "published"] | order(title asc) ${substrateCardProjection}`;

export const substrateDetailQuery = `*[_type == "substrate" && slug.current == $slug && status == "published"][0]{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  components[]{parts, notes, material->${materialCardProjection}},
  drainageLayer, moistureRetention, aeration, phRange, suitablePlantGroups, useCases,
  preparationSteps, troubleshooting, publishedAt, updatedAt, lastReviewedAt,
  ecosystem->{_id, title, slug},
  "mainImage": mainImage${imageFields},
  "usedInScapes": *[_type == "scape" && status == "published" && references(^._id)] | order(title asc) ${scapeCardProjection},
  "category": ${categoryFields},
  "body": body[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}, "image": image{asset, hotspot, crop}},
  "sources": ${sourceFields},
  ${seoFields}
}`;

/* ------------------------------- Ecosystems ------------------------------- */

export const terrariumTypesQuery = `*[_type == "terrariumType" && status == "published"] | order(title asc) ${terrariumTypeCardProjection}`;

export const terrariumTypeDetailQuery = `*[_type == "terrariumType" && slug.current == $slug && status == "published"][0]{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  enclosureType, humidityProfile, ventilationProfile, suitablePlantGroups, lightingNeeds,
  wateringStrategy, typicalDimensions, difficulty, setupSteps, maintenance,
  publishedAt, updatedAt, lastReviewedAt,
  "mainImage": mainImage${imageFields},
  "gallery": gallery[]${imageFields},
  "commonProblems": commonProblems[]->${problemCardProjection},
  "relatedTools": relatedTools[]->${toolCardProjection},
  "relatedScapes": relatedScapes[]->${scapeCardProjection},
  "suitableSubstrates": suitableSubstrates[]->${substrateCardProjection},
  "body": body[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}, "image": image{asset, hotspot, crop}},
  "sources": ${sourceFields},
  ${seoFields}
}`;

/* --------------------------------- Scapes -------------------------------- */

export const scapesListQuery = `*[_type == "scape" && status == "published"
  && (!defined($ecosystem) || ecosystemType->slug.current == $ecosystem)
  && (!defined($difficulty) || buildDifficulty == $difficulty)
  && (!defined($q) || title match $q || summary match $q)
] | order(featured desc, title asc) ${scapeCardProjection}`;

export const scapeDetailQuery = `*[_type == "scape" && slug.current == $slug && status == "published"][0]{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  containerType, dimensions, hardscape, lighting, humidity, watering, buildDifficulty,
  setupTimeHours, maintenanceProfile, buildSteps, costEstimate, attribution, publishedAt, updatedAt, layers,
  "mainImage": mainImage${imageFields},
  "gallery": gallery[]${imageFields},
  "ecosystemType": ecosystemType->{_id, title, slug, enclosureType},
  "plantList": plantList[]{quantity, role, zone, plant->${plantCardProjection}},
  "materials": materials[]->${materialCardProjection},
  "substrateRecipe": substrateRecipe->${substrateCardProjection},
  "relatedGuides": relatedGuides[]->${guideCardProjection},
  "relatedTools": relatedTools[]->${toolCardProjection},
  "category": ${categoryFields},
  "body": body[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}, "image": image{asset, hotspot, crop}},
  "sources": ${sourceFields},
  ${seoFields}
}`;

export const scapeOptionsQuery = `*[_type == "scape" && status == "published"] | order(title asc){
  _id, title, slug, buildDifficulty, containerType, ecosystemType->{title, slug}, dimensions,
  "ecosystem": ecosystemType->slug.current,
  "recipe": substrateRecipe->slug.current,
  "plantIds": plantList[].plant._ref
}`;

export const plantPresetQuery = `*[_type == "plant" && status == "published" && slug.current == $slug][0]{
  title, plantGroup
}`;

/* ---------------------------- Problems / Learn ---------------------------- */

export const problemsListQuery = `*[_type == "problem" && status == "published"
  && (!defined($q) || title match $q || summary match $q)
] | order(severity asc, title asc) ${problemCardProjection}`;

export const problemDetailQuery = `*[_type == "problem" && slug.current == $slug && status == "published"][0]{
  _id, _type, title, slug, summary, featured, editorialConfidence, severity,
  symptoms, likelyCauses, diagnosticSteps, immediateActions, longTermPrevention, disclaimer,
  publishedAt, updatedAt, lastReviewedAt,
  "mainImage": mainImage${imageFields},
  "affectedPlants": affectedPlants[]->${plantCardProjection},
  "relatedProblems": relatedProblems[]->${problemCardProjection},
  "relatedGuides": relatedGuides[]->${guideCardProjection},
  "tags": ${tagFields},
  "body": body[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}, "image": image{asset, hotspot, crop}},
  "sources": ${sourceFields},
  ${seoFields}
}`;

export const guidesListQuery = `*[_type == "guide" && status == "published"
  && (!defined($difficulty) || difficulty == $difficulty)
  && (!defined($q) || title match $q || summary match $q)
] | order(featured desc, publishedAt desc) ${guideCardProjection}`;

export const guideDetailQuery = `*[_type == "guide" && slug.current == $slug && status == "published"][0]{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  difficulty, readingTime, estimatedTimeMinutes, prerequisites, publishedAt, updatedAt, lastReviewedAt,
  "mainImage": mainImage${imageFields},
  "category": ${categoryFields},
  "author": ${authorFields},
  "relatedPlants": relatedPlants[]->${plantCardProjection},
  "relatedMaterials": relatedMaterials[]->${materialCardProjection},
  "relatedTools": relatedTools[]->${toolCardProjection},
  "relatedGuides": relatedGuides[]->${guideCardProjection},
  "relatedScapes": relatedScapes[]->${scapeCardProjection},
  "tags": ${tagFields},
  "body": body[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}, "image": image{asset, hotspot, crop}},
  "sources": ${sourceFields},
  ${seoFields}
}`;

export const articlesListQuery = `*[_type == "article" && status == "published"
  && (!defined($category) || category->slug.current == $category)
] | order(publishedAt desc) ${articleCardProjection}`;

export const articleDetailQuery = `*[_type == "article" && slug.current == $slug && status == "published"][0]{
  _id, _type, title, slug, summary, featured, editorialConfidence,
  readingTime, difficulty, publishedAt, updatedAt, lastReviewedAt, affiliateProducts,
  "mainImage": mainImage${imageFields},
  "category": ${categoryFields},
  "author": ${authorFields},
  "relatedArticles": relatedArticles[]->${articleCardProjection},
  "relatedGuides": relatedGuides[]->${guideCardProjection},
  "relatedPlants": relatedPlants[]->${plantCardProjection},
  "tags": ${tagFields},
  "body": body[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}, "image": image{asset, hotspot, crop}},
  "sources": ${sourceFields},
  ${seoFields}
}`;

export const articleCategoriesQuery = `*[_type == "category" && "article" in appliesTo] | order(title asc){
  _id, title, slug
}`;

/* -------------------------------- Glossary -------------------------------- */

export const glossaryListQuery = `*[_type == "glossaryTerm" && status == "published"
  && (!defined($q) || term match $q || summary match $q || count(alsoKnownAs[@ match $q]) > 0)
] | order(term asc) ${glossaryCardProjection}`;

export const glossaryDetailQuery = `*[_type == "glossaryTerm" && slug.current == $slug && status == "published"][0]{
  _id, _type, title, slug, summary, term, alsoKnownAs, updatedAt,
  "definition": definition[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}},
  "category": ${categoryFields},
  "relatedTerms": relatedTerms[]->${glossaryCardProjection},
  "relatedGuides": relatedGuides[]->${guideCardProjection},
  "sources": ${sourceFields},
  ${seoFields}
}`;

/* ---------------------------- Indoor green spaces ------------------------- */

export const indoorSpacesListQuery = `*[_type == "indoorGreenSpace" && status == "published"] | order(featured desc, title asc) ${indoorSpaceCardProjection}`;

export const indoorSpaceDetailQuery = `*[_type == "indoorGreenSpace" && slug.current == $slug && status == "published"][0]{
  _id, _type, title, slug, summary, featured,
  roomContext, lightConditions, humidityConsiderations, spaceRequirements,
  plantGroups, containerSuggestions, maintenanceLevel, designPalette, safetyConsiderations,
  "mainImage": mainImage${imageFields},
  "plantRecommendations": plantRecommendations[]->${plantCardProjection},
  "exampleScapes": exampleScapes[]->${scapeCardProjection},
  "relatedTools": relatedTools[]->${toolCardProjection},
  "category": ${categoryFields},
  "body": body[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}},
  "setupGuide": setupGuide[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}},
  "sources": ${sourceFields},
  ${seoFields}
}`;

/* ---------------------------------- Tools --------------------------------- */

export const toolsListQuery = `*[_type == "tool" && status == "published"] | order(order asc) ${toolCardProjection}`;

export const toolByKeyQuery = `*[_type == "tool" && status == "published" && toolKey == $toolKey][0]{
  _id, _type, title, slug, summary, toolKey, order, inputsSummary, outputsSummary,
  "mainImage": mainImage${imageFields},
  "relatedGuides": relatedGuides[]->${guideCardProjection},
  "body": body[]{..., markDefs[]{..., reference->{_type, "slug": slug.current}}, "image": image{asset, hotspot, crop}},
  "sources": ${sourceFields},
  ${seoFields}
}`;

/* ------------------------------- Homepage -------------------------------- */
export const homepageQuery = `{
  "plants": *[_type == "plant" && status == "published"] | order(featured desc, title asc) ${homePlantProjection},
  "terrariumTypes": *[_type == "terrariumType" && status == "published"] | order(featured desc, title asc) [0...10] ${terrariumTypeCardProjection},
  "guides": *[_type == "guide" && status == "published"] | order(featured desc, publishedAt desc) [0...3] ${guideCardProjection},
  "scapes": *[_type == "scape" && status == "published"] | order(featured desc, title asc) [0...4] ${scapeCardProjection},
  "buildReference": *[_type == "article" && status == "published" && slug.current == "beginner-closed-terrarium"][0] {
    "title": coalesce(title, "Reference photograph"),
    "mainImage": mainImage${imageFields}
  },
  "materials": *[_type == "material" && status == "published"] | order(featured desc, title asc) [0...4] ${materialCardProjection},
  "articles": *[_type == "article" && status == "published"] | order(publishedAt desc) [0...3] ${articleCardProjection},
  "tools": *[_type == "tool" && status == "published"] | order(order asc) [0...6] ${toolCardProjection},
  "recentlyUpdated": *[_type in ["plant", "material", "substrate", "guide", "article", "problem"] && status == "published"]
    | order(_updatedAt desc) [0...5] {
      _id, _type, _updatedAt, "title": coalesce(title, term), slug, summary, "mainImage": mainImage${imageFields}
    },
  "stats": {
    "plants": count(*[_type == "plant" && status == "published"]),
    "materials": count(*[_type == "material" && status == "published"]),
    "guides": count(*[_type == "guide" && status == "published"]),
    "scapes": count(*[_type == "scape" && status == "published"])
  }
}`;

/* --------------------------------- Search -------------------------------- */

export const searchQuery = `*[_type in $types && status == "published"
  && (title match $q || term match $q || summary match $q || definition[].children[].text match $q
      || scientificName match $q || count((commonNames[])[@ match $q]) > 0
      || count((synonyms[])[@ match $q]) > 0 || count((tags[]->title)[@ match $q]) > 0)
] | order(_type asc, title asc) [0...24] {
  _id, _type, "title": coalesce(title, term), slug, summary,
  "kind": select(
    _type == "plant" => plantGroup,
    _type == "material" => materialType,
    _type == "terrariumType" => enclosureType,
    _type == "problem" => severity,
    _type == "guide" => difficulty,
    _type == "glossaryTerm" => "glossary",
    _type == "indoorGreenSpace" => "indoor space",
    _type
  ),
  "mainImage": mainImage${imageFields}
}`;

/* --------------------------------- Sitemap ------------------------------- */

export const feedQuery = `*[_type in ["article", "guide"] && status == "published"] | order(publishedAt desc)[0...40]{
  _type, title, slug, summary, publishedAt, updatedAt,
  "author": author->name
}`;

export const sitemapQuery = `{  "plants": *[_type == "plant" && status == "published"]{ "slug": slug.current, _updatedAt },
  "materials": *[_type == "material" && status == "published"]{ "slug": slug.current, _updatedAt },
  "substrates": *[_type == "substrate" && status == "published"]{ "slug": slug.current, _updatedAt },
  "terrariumTypes": *[_type == "terrariumType" && status == "published"]{ "slug": slug.current, _updatedAt },
  "scapes": *[_type == "scape" && status == "published"]{ "slug": slug.current, _updatedAt },
  "guides": *[_type == "guide" && status == "published"]{ "slug": slug.current, _updatedAt },
  "articles": *[_type == "article" && status == "published"]{ "slug": slug.current, _updatedAt },
  "problems": *[_type == "problem" && status == "published"]{ "slug": slug.current, _updatedAt },
  "glossary": *[_type == "glossaryTerm" && status == "published"]{ "slug": slug.current, _updatedAt },
  "indoorSpaces": *[_type == "indoorGreenSpace" && status == "published"]{ "slug": slug.current, _updatedAt }
}`;


/* ------------------------------ Static params ----------------------------- */

export const slugsByTypeQuery = `*[_type == $type && status == "published" && defined(slug.current)].slug.current`;
