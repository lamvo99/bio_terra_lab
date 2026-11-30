# Audit remediation matrix

Source: `Báo cáo Audit & Redesign Bio Terra Lab` (26 pages, 29 November 2026). This matrix records only issues verified against the repository or the running build. Status values: **Fixed**, **Partial**, **External**, **Open**, **N/A**.

## Priority remediation list from the report

| ID | Audit issue | Affected area | Severity | Root cause | Implemented fix | Test / evidence | Status |
|---|---|---|---|---|---|---|---|
| A-01 | Canonical and `og:url` pointed at `http://localhost:3000` | Global metadata | Critical | `siteUrl` had a localhost fallback and no release guard | `sanity/env.ts` resolves `NEXT_PUBLIC_SITE_URL`, then `VERCEL_PROJECT_PRODUCTION_URL`, validates the URL and rejects localhost when `VERCEL_ENV=production`; `buildMetadata` builds absolute canonicals and OG URLs; `.env.local` now uses the production Vercel origin for verification | `npm run release:validate`; metadata assertions in `tests/unit/labels.test.ts` / `content.test.ts`; route crawl | **Fixed in code** — Vercel production env must contain the real domain before release |
| A-02 | Custom domain and 301 from `vercel.app` not active | DNS / Vercel | Critical | `bioterralab.space` was not yet the canonical host | `www.bioterralab.space` now serves the app (200); apex returns 308 to `www`. The old `bioterralab.com` remains parked and is not used | Live `curl` of `www.bioterralab.space`; legacy `vercel.app` redirect still to verify | **Partially fixed** — canonical host live; legacy redirect owner-checked |
| A-03 | Developer-facing empty/disabled messages | Homepage, scapes, indoor, journal, newsletter | High | Missing-image and provider states were rendered verbatim | Newsletter form is hidden when unconfigured; scape/indoor/ecosystem cards use strata/climate/room diagrams; plant and article fallbacks use botanical plates / no empty hero; “No photograph” labels removed | `rg "No verified photograph|No photograph|Signup is disabled|photograph pending" src`; visual screenshots | **Fixed** |
| A-04 | Tool numbering `10, 20 … 80`; Sources rendered `1. 1.` | Tools, Sources | High | Raw `order` values displayed; `<ol>` markers plus manual numbers | Tool cards derive `01–08` from order; sources list uses `list-none` with one manual index | Unit checks + DOM snapshots; E2E calculator/source routes | **Fixed** |
| A-05 | No cohesive design system | Whole site | High | Colours/fonts/components were page-local choices | Fraunces + Hanken Grotesk + IBM Plex Mono; light/dark semantic tokens; cloche frames, specimen labels, gauges, strata, lab bench, chips, field notes; theme toggle with persistence | `docs/ui-ux-redesign-report.md`; theme E2E; dark-mode screenshots | **Fixed** |
| A-06 | Image system incomplete; generic/empty image slots | Plants, scapes, indoor, ecosystems | High | Missing verified photography and no data-driven visual fallback | 19 alt texts regenerated; botanical plates for missing plant images; climate diagrams for ecosystems; strata cross-sections for scapes; room diagrams for indoor concepts; image verification fields added; 73 licensed covers remain | `docs/image-audit-report.md`; image audit; screenshots | **Partial** — 53 records still lack photography, but no empty/developer placeholders remain |
| A-07 | Homepage, listings and detail pages followed one template | All page families | High | Repeated eyebrow → slogan → description → card grid | Homepage reduced to six distinct blocks; new plant/scape/tool/guide/policy layouts; card families and detail templates reworked | Desktop/mobile screenshots; route inventory | **Fixed** |
| A-08 | Alt text came from filenames | Images | Medium | Importer copied Commons filenames | Migration rewrote 19 weak alt values; new alt fields require meaningful text; botanical plates are labelled illustrations | `sanity-backups/image-alt-backup-*.json`; `npm run images:audit` | **Partial** — remaining alt should still be editor-spot-checked against each image |
| A-09 | Plant group, difficulty and ecosystem vocabularies diverged | Cards, filters, data | Medium | Multiple local maps and legacy `beginner` values | Single label module; `beginner` normalised to `easy` in schema/seed/live data; filters query both legacy and new values during transition; bog/temperate-open ecosystems added and scapes reclassified | `tests/unit/labels.test.ts`; Sanity migration backups; `/terrarium-types/bog` E2E | **Fixed** |
| A-10 | Guides and Blog overlapped in four topics | Guides/Blog | Medium | Two editorial formats covered the same decisions | Not merged: titles, canonical content and backlinks require editor review; no content was deleted. Proposed consolidation list remains in this document | Content inventory | **Open — editorial decision** |

## UX and accessibility table

| ID | Location | Issue | Severity | Fix / evidence | Status |
|---|---|---|---|---|---|
| UX-01 | Homepage, Tools | Tool numbering `10, 20…80` | High | Display uses `01–08`; seed order retained for workflow semantics | **Fixed** |
| UX-02 | Sources | Duplicate `1. 1.` numbering | High | `list-none` + single manual index; verified in source lists | **Fixed** |
| UX-03 | Newsletter | Disabled form and provider explanation | High | Form omitted; replaced with a Journal link; API route still refuses without provider | **Fixed** |
| UX-04 | Scapes, indoor, Blog | “No photograph” / “12 builds…” messages | High | Strata, climate and room diagrams; no per-card developer copy | **Fixed** |
| UX-05 | Header | “Loading content…” in initial state | High | Loading skeleton no longer exposes developer copy; site layout renders main before footer; no whole-page Suspense boundary | **Fixed** — verify in release crawl |
| UX-06 | Images | Filename alt text | High | 19 alts migrated; cards generate subject/scientific fallbacks; illustrations labelled | **Partial** |
| UX-07 | Plant cards | Three inconsistent meta formats | Medium | One `PlantCardItem` with cloche, scientific name, three `ParamGauge`s | **Fixed** |
| UX-08 | Plant detail | Raw enum labels / concatenation | Medium | `plantGroupLabel`, `difficultyLabel`, `SpecimenLabel`; no raw `groundcoverEasy` strings | **Fixed** |
| UX-09 | Plant filters | Beginner and Easy both present; sort default All | Medium | Schema has Easy/Moderate/Advanced/Expert; data migrated; default sort Recommended; legacy values supported in query | **Fixed** |
| UX-10 | Filters vs cards | “Moss” vs “Bryophyte”; “Tropical foliage” vs “Tropical” | Medium | `PLANT_GROUP_LABELS` used by both filters and cards | **Fixed** |
| UX-11 | Scape search | Placeholder said “Search plants” | Low | `DirectoryFilters` accepts search label/placeholder; scapes use “Search builds” | **Fixed** |
| UX-12 | Blog cards | Missing title/category/date on some cards | Medium | Cards render required fields with safe fallbacks; content validation still needs editor review | **Partial** |
| UX-13 | Blog/Journal/Essays naming | Three names for one section | Medium | UI unified to **Blog**; URL `/blog` retained to preserve SEO | **Fixed** |
| UX-14 | Content spelling | `mold` / `mould` mixed | Low | UI copy uses UK `mould`; one legacy article title still contains “Mold” until an editorial title migration | **Partial** |
| UX-15 | Guides | Opaque `#h-block…` anchors | Medium | Heading IDs are readable slugs with duplicate suffixes; TOC and renderer share the same map | **Fixed** — unit test |
| UX-16 | Homepage | “Recently updated” showed seed dates | Low | Section removed from homepage | **Fixed** |
| UX-17 | Byline | Generic “Editorial Team” for all content | Medium | Schema supports real author documents; no real identities were invented. Byline remains organisational until named editors are supplied | **Open — content owner** |
| UX-18 | Compatibility checker | Long checkbox list, no search/thumbnails | Medium | Accessible combobox with arrow/Enter/Escape, search, thumbnails, selected chips, limit 8; environment-fit matrix and score bars | **Fixed** — E2E |

## SEO and infrastructure table

| ID | Issue | Fix | Evidence | Status |
|---|---|---|---|---|
| SEO-01 | Localhost canonical / OG | Validated site URL resolver; absolute OG; release guard | `release:validate`, metadata in HTML | **Fixed in code** |
| SEO-02 | Custom domain / 301 | External DNS/Vercel action documented | Live domain still parked | **External blocker** |
| SEO-03 | Homepage title duplication | Absolute title on homepage / `buildMetadata` root path | HTML `<title>` | **Fixed** |
| SEO-04 | No OG image for listings/details | Dynamic `/api/og` route; default OG image in `buildMetadata` | Route response, metadata tags | **Fixed** |
| SEO-05 | Main content after footer / Suspense | Main renders before footer; no whole-page Suspense; loading state bounded | Initial HTML crawl | **Fixed** — verify final crawl |
| SEO-06 | Image credit missing | `ImageCredit` renders creator/source/licence on detail and gallery images | Detail pages | **Fixed** |
| SEO-07 | Newsletter integration | Hidden until provider configured; API refuses unconfigured requests | Component + API route | **Fixed / external provider** |

## Data quality table

| ID | Issue | Fix | Evidence | Status |
|---|---|---|---|---|
| DATA-01 | Peat Bog Study and Tiny Taiga misclassified as open desert | Added `bog` and `temperate-open` ecosystem records; patched both scape references | Sanity backup; `/terrarium-types/bog`; `/terrarium-types/temperate-open` | **Fixed** |
| DATA-02 | Aquatic mosses/plants treated as terrestrial | Added `aquatic` field; patched Java moss, Christmas moss, Crystalwort, Anubias; compatibility warns | Sanity backup; unit test; tool UI | **Fixed** |
| DATA-03 | Venus flytrap had no dormancy data | Added dormancy range/note to schema/seed/live record; plant detail shows it | Backup; plant record | **Fixed** |
| DATA-04 | Toxicity lacks source-specific verification | Schema supports `toxicitySourceUrl`; no bulk toxicity changes without a specific source. Fittonia remains unverified | Schema and UI | **Open — source review** |
| DATA-05 | Source URLs generic / homepage links | Schema rejects root URLs/search pages; UI does not hyperlink generic URLs; legacy data still needs editor cleanup | Unit test `sourceUrlIsSpecific`; source rendering | **Partial** |
| DATA-06 | Scape layers/zones absent | Added optional `layers[]` and `zone` fields; UI derives layers from recipe/dimensions when absent | Schema; strata rendering | **Fixed** |
| DATA-07 | Paludarium hero and gallery used an axolotl/aquatic photograph that did not represent a land-water build | Removed the main image and gallery references (assets preserved; backups in `sanity-backups/paludarium-*-backup-*.json`); hero now uses a neutral dark field with the structured conditions below | Backups; `/terrarium-types/paludarium` | **Fixed** |

## Remaining external or editorial blockers

1. **Custom domain and 301:** the canonical host is live at `https://www.bioterralab.space`, with the apex 308-redirecting to `www`. `bioterralab.com` remains parked and unused. The remaining owner action is to redirect `bio-terra-lab.vercel.app` to the `.space` host.
2. **Production environment values:** set `NEXT_PUBLIC_SITE_URL=https://www.bioterralab.space`, Sanity project variables, `SANITY_API_TOKEN`, `SANITY_REVALIDATE_SECRET`; run `npm run release:validate` without `--allow-local`.
3. **Photography:** 53 records still lack a verified, correctly matched image. The UI now uses illustrations where possible and does not fabricate a photograph.
4. **Editorial consolidation:** four Guide/Blog pairs and the `mold`/`mould` title need an editor decision; no content was deleted.
5. **Author identity:** no real named author has been supplied, so no fake Person schema or byline was created.
