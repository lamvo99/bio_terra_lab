# BioTerraLab schema map (discovered 2026-12-17)

Source of truth: `sanity/schemaTypes/`, `scripts/sanity/data/`, `sanity/lib/queries.ts`, and the production export backup `production-2026-12-17.tar.gz` (229 documents including assets; content documents after adding three source records: 232 seed docs).

## Document types

| `_type` | Count in dataset | Public route | Query / page | Key fields |
|---|---:|---|---|---|
| `plant` | 36 | `/plants/[slug]`, `/moss`, `/ferns` | `plantDetailQuery` → `plants/[slug]` | `title`, `scientificName`, `plantGroup`, `family`, `origin`, `growthHabit`, `lightLevel`, `lightNotes`, `humidity`, `humidityNotes`, `temperature{minC,maxC}`, `moisturePreference`, `substratePreference`, `airflow`, `matureSize`, `propagation`, `toxicity`, `toxicityNotes`, `toxicitySourceUrl`, `petSafety`, `suitability`, `compatiblePlants`, `commonProblems`, `careGuides`, `sources`, `editorialConfidence` |
| `material` | 20 | `/materials/[slug]` | `materialDetailQuery` → `materials/[slug]` | `materialType`, `intendedUse`, `description`, `physicalProperties`, `waterRetention`, `drainage`, `aeration`, `phNotes`, `suitableEcosystems`, `advantages`, `limitations`, `safety`, `preparation`, `relatedMaterials`, `sources`, `editorialConfidence` |
| `substrate` | 10 | `/substrates/[slug]` | `substrateDetailQuery` → `substrates/[slug]` | `components[]{parts,notes,material->}`, `drainageLayer`, `moistureRetention`, `aeration`, `phRange`, `suitablePlantGroups`, `useCases`, `preparationSteps`, `troubleshooting`, `ecosystem->`, `sources`, `editorialConfidence` |
| `terrariumType` | 10 | `/terrarium-types/[slug]` | `terrariumTypeDetailQuery` → `terrarium-types/[slug]` | `enclosureType`, `humidityProfile`, `ventilationProfile`, `suitablePlantGroups`, `lightingNeeds`, `wateringStrategy`, `typicalDimensions`, `difficulty`, `setupSteps`, `maintenance`, linked plants/substrates/problems/scapes/tools, `sources`, `editorialConfidence` |
| `scape` | 12 | `/scapes/[slug]` | `scapeDetailQuery` → `scapes/[slug]` | `containerType`, `dimensions{width,length,height,unit}`, `hardscape`, `lighting`, `humidity`, `watering`, `buildDifficulty`, `setupTimeHours`, `maintenanceProfile`, `buildSteps`, `layers`, `plantList[]{quantity,role,zone,plant->}`, `materials[]->`, `substrateRecipe->`, `costEstimate`, `sources`, `editorialConfidence` |
| `guide` | 12 | `/guides/[slug]` | `guideDetailQuery` → `guides/[slug]` | `title`, `summary`, `difficulty`, `estimatedTimeMinutes`, `readingTime`, `prerequisites`, `body` (Portable Text + tables/diagrams/callouts/FAQs), `relatedPlants/Materials/Tools/Guides/Scapes`, `author->`, `sources`, `editorialConfidence`, `publishedAt`, `updatedAt`, `lastReviewedAt` |
| `article` | 39 | `/blog/[slug]` | `articleDetailQuery` → `blog/[slug]` | `title`, `summary`, `difficulty`, `readingTime`, `body`, `category->`, `tags[]->`, `author->`, `relatedArticles/Guides/Plants`, `affiliateProducts[]`, `sources`, `editorialConfidence`, dates |
| `problem` | 12 | `/problems/[slug]` | `problemDetailQuery` → `problems/[slug]` | `severity`, `symptoms`, `likelyCauses`, `diagnosticSteps`, `immediateActions`, `longTermPrevention`, `affectedPlants`, `relatedProblems`, `relatedGuides`, `disclaimer`, `sources`, `editorialConfidence` |
| `glossaryTerm` | 15 | `/glossary/[slug]` | `glossaryDetailQuery` → `glossary/[slug]` | `term`, `summary`, `definition/body`, `alsoKnownAs`, `relatedTerms`, `relatedGuides`, `sources`, `editorialConfidence` |
| `indoorGreenSpace` | 6 | `/indoor-green-spaces/[slug]` | `indoorSpaceDetailQuery` → `indoor-green-spaces/[slug]` | `roomContext`, `lightConditions`, `humidityConsiderations`, `spaceRequirements`, `maintenanceLevel`, `containerSuggestions`, `designPalette`, `plantGroups`, `plantRecommendations`, `exampleScapes`, `relatedTools`, `setupGuide`, `safetyConsiderations`, `sources`, `editorialConfidence` |
| `tool` | 9 | `/tools/[slug]`, `/scapes/planner`, `/indoor-green-spaces/planner` | `toolByKeyQuery` + tool pages | `toolKey`, `order`, `summary`, `inputsSummary`, `outputsSummary`, `relatedGuides`, `sources` |
| `source` | 13 originally; 16 after this run | — (references block) | `sourceFields` projection | `title`, `publisher`, `url`, `sourceType`, `accessedAt`, `notes` |
| `author` | 2 | byline + Organization schema | `authorFields` | `name`, `slug`, `role`, `bio` |
| `category` | 8 | listings/metadata | `categoryFields` | `title`, `slug`, `description` |
| `tag` | 24 | listings/metadata | `tagFields` | `title`, `slug` |
| `siteSettings` | 1 | `/`, global layout/footer/metadata | `siteSettingsQuery` | `title`, `tagline`, `description`, `siteUrl`, `contactEmail`, `announcement`, `socials`, `heroImage`, `heroScape` |

## Reusable objects / portable blocks

- `seo` object (`metaTitle`, `metaDescription`, `canonicalUrl`, `noIndex`)
- `slug` (`current`), `imageWithAlt`/`image` objects with asset hotspot/crop, alt, caption, creator, source, licence, rights/verification metadata
- `block` / `span` / `markDefs` (link/internalLink), `calloutBlock`, `diagramBlock` (custom SVG data diagrams), `tableBlock`, `contentImage`

## Confidence and evidence model

- `editorialConfidence` values: `verified`, `well-supported`, `community-observation`, `needs-review`.
- `sources` is an array of references to `source` documents. `SourceList` renders title, publisher, sourceType, accessedAt and labels non-specific home/search/listing pages as `institutional overview page (background only)`.
- New in this run: `effectiveEditorialConfidence()` downgrades displayed labels when claim-specific references are absent (`verified` needs ≥1 specific URL; `well-supported` needs ≥2). The CMS value can still be changed in Studio; UI never shows a stronger label than attached evidence.
- New in this run: plant `toxicitySourceUrl` points to the exact ASPCA species page where verified; verified ASPCA URLs return HTTP 200.

## Caches, feeds and endpoints

- `sanity/lib/queries.ts` centralises GROQ projections and cache tags (`tags.plant`, `tags.material`, `tags.guide`, …).
- Public reads use `sanityFetch` with `useCdn: false` and tag-based revalidation; `SANITY_API_TOKEN` is server-only and never sent to the browser.
- Webhook: `POST /api/revalidate` verifies `SANITY_REVALIDATE_SECRET`; RSS: `/feed.xml`; sitemap: `/sitemap.xml`; robots: `/robots.txt`.
- Embedded Studio: `/studio` redirects to `/studio/production`; `/studio/life-explorer` is the second native Sanity workspace on dataset `life_explorer`. Both are excluded from public metadata and `/studio` is disallowed in `robots.txt`.
