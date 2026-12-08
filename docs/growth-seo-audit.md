# Growth, SEO and UX audit

Date: 3 December 2026
Scope: organic discovery, index health, content depth, internal linking, UI/UX and measurement.

## 1. Stack and inventory

- Next.js 15 App Router, React 19, Tailwind 4, Sanity 3.
- 171 sitemap URLs (published content only), 143 published content records:
  - 36 plants
  - 20 materials
  - 10 substrates
  - 10 terrarium types
  - 12 scapes
  - 12 guides
  - 9 published articles + 30 drafts in Sanity
  - 12 problems
  - 15 glossary terms
  - 6 indoor green spaces

The 30-article programme and its batch status are tracked in `docs/content-plan-30-articles.md`. The before/after audit of the original 21 pages is in `docs/content-audit-report.md`.

The supplied Search Console export (3–4 December 2026) is small but useful:

| Metric | Value |
|---|---|
| Clicks | 0 |
| Impressions | 2 |
| Queries | 1 (`bioterralab`) |
| Average position | 5.5 |
| Indexed pages | 4 |
| Crawled, currently not indexed | 9 |
| Redirect pages | 1 |

A public `site:bioterralab.space` search returns eight hub pages (home, guides, scapes, moss, plants, substrates, glossary, blog) but not the article/guide detail pages. This is the central growth problem: the detail pages are not yet indexed, so there is almost no non-brand surface area.

No Analytics, ranking or backlink export exists in this workspace. Query/CTR analysis beyond the GSC summary is therefore limited; the audit uses the live crawl, index configuration, content inventory, structured data, UI and test results. The competitor analysis is in `docs/competitor-analysis.md`.

## 2. Technical SEO crawl

A local production crawl checked all 171 sitemap URLs plus 277 unique internal links.

| Check | Result |
|---|---|
| Sitemap URLs returning 200 | 171 / 171 |
| Broken internal links | 0 / 277 |
| Missing titles | 0 |
| Missing meta descriptions | 0 |
| Missing canonicals | 0 |
| Canonical mismatches | 0 |
| Pages without exactly one H1 | 0 |
| Pages without JSON-LD | 0 |
| Invalid JSON-LD | 0 |
| Images without alt | 0 |
| `noindex` pages in sitemap | 0 |
| Duplicate titles | 0 |
| Duplicate descriptions | 0 |
| Pages under 150 visible words | 0 |

`robots.txt` allows public content and disallows `/studio`, `/api/` and `/search`. The sitemap uses `https://www.bioterralab.space`, includes last-modified dates for CMS records and is generated from the same Sanity source as the pages.

### Remaining technical observations

- 4 titles are longer than 65 characters including the brand suffix. The main title text is still readable; Google may truncate the brand.
- 18 titles are short because they are concise entity names (materials, glossary, smaller scapes). This is not automatically a defect.
- All core index signals are healthy; the larger opportunity is content depth, internal discovery and measurement, not crawlability.

## 3. Content audit

Before this pass, the 20 existing articles and guides ranged from **163 to 438 words**. Several were structurally sound but too thin to compete for non-brand queries. The strongest intent clusters were:

- closed terrarium build
- open vs closed terrarium
- terrarium mould
- terrarium drainage and substrate
- terrarium plant selection
- moss and fern care
- paludarium planning

### Content changes made

Every article and guide is now at least 564 words, and the strongest pages are 600–760 words:

| Page | Before | After |
|---|---|---|
| A Beginner's Guide to Building a Closed Terrarium | ~277 words | **692 words** |
| Preventing Mould in a Terrarium | ~165 words | **608 words** |
| Open vs Closed Terrariums | ~198 words | **655 words** |
| How to build a closed terrarium, step by step | ~438 words | **754 words** |
| How Often Should You Water a Terrarium? (new) | — | **684 words** |
| Understanding Drainage Layers and Substrate | ~273 words | **710 words** |
| How to Choose Plants for a Miniature Forest | ~213 words | **704 words** |
| Moss in Terrariums: Growth, Moisture and Care | ~201 words | **676 words** |
| Ferns for Humid Miniature Ecosystems | ~253 words | **730 words** |
| How to Plan a Naturalistic Paludarium | ~290 words | **713 words** |
| A realistic terrarium maintenance routine | ~206 words | **669 words** |
| Building the land area of a paludarium | ~271 words | **710 words** |
| Drainage layers and false bottoms explained | ~262 words | **758 words** |
| Choosing the right container | ~279 words | **667 words** |
| Springtails and isopods: a realistic cleanup crew | ~174 words | **604 words** |
| Keeping humidity high without growing mould | ~195 words | **641 words** |
| Mounting epiphytes on wood and cork | ~222 words | **564 words** |
| A 10-minute terrarium troubleshooting routine | ~227 words | **624 words** |
| Planting a terrarium without overcrowding it | ~248 words | **661 words** |
| How to establish a moss carpet that stays green | ~238 words | **565 words** |
| How to choose plants that will actually thrive together | ~257 words | **652 words** |

Added sections include:

- the squeeze test and how to read a handful of substrate
- substrate adjustments by enclosure type
- forced perspective and a planting plan for a 30 cm cube
- a two-week moss establishment protocol and buying guidance
- how to read fern distress and plant a crown above the surface
- water-section sizing and a first-month paludarium check
- a seven-day mould reset and working humidity ranges
- a monthly ten-minute inspection and seasonal adjustments
- a cork-mount method and a mount-failure table
- symptom-to-first-move troubleshooting table
- planting budgets, division handling and first-14-day aftercare
- a four-week moss timeline and the limits of the slurry method
- enclosure shortlists and the three-plant rule
- drainage construction steps and reservoir recovery
- bank angles, drainage behind the wall and planting sequence
- usable-volume measurement and container matching

### Visual content

Four original diagrams already existed for layers, mould, open/closed and drainage. This pass added three more:

- moss surface contact (loose versus pressed)
- epiphyte mounting (sphagnum pocket, exposed rhizome)
- paludarium bank (rock core, cap, waterline, siphon point)

They are rendered through a CMS `diagramBlock` and have text captions, accessible labels and no invented photography. Several species records still lack verified photographs; diagrams are used where a diagram is honest, not as a substitute for species photos.

### Remaining content backlog

No article or guide is under 300 words. The next content work is depth and evidence rather than length:

- add verified photographs to the records that still have none
- refresh the expanded pages quarterly with new observations
- add two or three new long-tail articles for queries the site begins to earn
- build the closed-terrarium, moss/fern and paludarium clusters with stronger cross-links
- add real author experience and third-party mentions; the site still has no community or comments

## 4. Index and measurement configuration

Before this pass:

- No Google Search Console verification meta tag.
- No Bing verification meta tag.
- No analytics script or event configuration.
- No RSS feed.

This means the owner cannot see impressions, queries, CTR, index coverage or which pages attract traffic from the repository alone.

### Changes made

- Added optional `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and `NEXT_PUBLIC_BING_SITE_VERIFICATION` support. No fake token is committed.
- Added optional cookieless Plausible analytics via `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` and `NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL`. No script loads when the domain is unset.
- Updated the privacy policy to explain the optional aggregate analytics.
- Added `/feed.xml` with the latest published articles and guides (up to 40), an RSS link in the document head and a footer link.

**Owner action still required:** set the verification and analytics values in Vercel Production, then submit the sitemap and RSS feed in Search Console/Bing.

## 5. On-page SEO changes

- Homepage H1 changed from “Build a small world that lasts.” to **“Build a terrarium that lasts.”**
- Default title changed to **“BioTerraLab — Build a Terrarium That Lasts”**.
- Hub titles made search-facing:
  - Terrarium Plant Database
  - Terrarium Materials Library
  - Terrarium Substrate Recipes
  - Terrarium & Paludarium Builds
  - Terrarium Problem Diagnosis
  - Indoor Green Spaces & Room Plants
  - Terrarium & Ecosystem Types
  - Terrarium & Plant Glossary
  - Terrarium & Paludarium Blog
  - Terrarium & Paludarium Guides
- Plant CTA changed from “Add to Scape Builder” to **“Plan this plant in a scape”**.
- Organization schema now includes a logo, optional `sameAs` socials and a contact point.
- Article/guide schema now includes `articleSection`, `keywords` and a publisher logo.
- Added `ItemList` schema to the blog and guides indexes.
- Added `FAQPage` schema generated from visible “Common questions” sections on three articles and the main build guide.
- Added mobile table of contents to articles and guides (previously the TOC appeared after the article on small screens).

## 6. Internal linking and retention changes

- Blog articles now render **“Plants in this essay”** from the existing `relatedPlants` field, which was already in the CMS and query but unused on the page.
- Added **“The next useful step”** to articles: category-aware links to the size calculator, substrate calculator, layout planner, compatibility checker, room planner, plant database, guides or troubleshooting hub.
- Added a **“New to terrariums?”** three-step onboarding path on the guides index:
  1. Choose the container
  2. Build the layers
  3. Plant without overcrowding
- Added “Last reviewed” to article pages.
- Added RSS discovery in the document head and footer.
- Added a **terrarium symptom checker** that maps 15 visible signs to likely causes, first moves and the matching problem record or guide.
- Added a **local care journal** to the maintenance planner. Check-ins are stored in the browser with `localStorage`; nothing is sent to a server, and the journal is capped at 60 entries.

These changes create more contextual paths from editorial content into tools and reference pages, which supports both crawl depth and session depth. The symptom checker also gives “why is my terrarium…” queries a destination that is more useful than another article.

## 7. UI/UX observations

The Living Laboratory design system remains coherent:

- semantic light/dark tokens and consistent typography
- responsive layouts with 0 horizontal overflow at 320/360/390/768/1024/1440 on audited routes
- empty/error/loading states present
- keyboard-accessible planner and filters
- axe WCAG 2.2 AA: 0 findings across 10 routes × light/dark

The symptom checker and care journal follow the existing lab-bench pattern: labelled inputs, visible results, one method note and no hidden submission. The journal is deliberately local-only, so it adds retention without adding a privacy or account surface.

The previous Lighthouse baseline was 100/100/100 on six representative routes. A fresh PageSpeed Insights run was attempted during this audit but the public API quota was exhausted; no new heavy client dependency was added in this pass. The layout planner was already validated separately.

## 8. Priority model

| Priority | Action | Why |
|---|---|---|
| P0 | Add GSC/Bing verification and analytics values in Production | Without measurement, query/CTR/index decisions are guesses |
| P0 | Request indexing for the expanded pages and the symptom checker | The repository work is done; discovery now depends on Search Console |
| P1 | Add verified photographs to records that still have none | Diagrams explain mechanisms but do not replace species photos |
| P1 | Publish 2–3 new long-tail articles from real query data | Expands non-brand surface area |
| P2 | Build topic clusters around the expanded pages | Strengthens internal authority |
| P2 | Earn mentions and links through original tools and data | Domain authority is the largest remaining gap |
| P3 | Add more FAQ sections only where visible answers are genuinely useful | Avoids thin or repetitive Q&A |

## 9. Verification

- `npm run typecheck` — pass
- `npm run lint` — pass
- `npm run build` — pass
- `npm run test` — **104 unit tests pass**
- Playwright — **87 passed, 43 project-specific skips** (one network-change retry; the affected test then passed 3/3)
- `npm run a11y:audit` — **0 findings**, 10 routes × light/dark
- SEO crawl — 171/171 pages 200, 277 internal links, 0 broken
- RSS — 200, `application/rss+xml`, 20 items
- FAQ schema — present on the expanded article and guide pages
- Homepage title/H1 and hub titles verified in the rendered HTML

## 10. Files changed in this pass

- `src/app/layout.tsx`
- `src/app/(site)/page.tsx`
- `src/app/(site)/blog/page.tsx`
- `src/app/(site)/blog/[slug]/page.tsx`
- `src/app/(site)/guides/page.tsx`
- `src/app/(site)/guides/[slug]/page.tsx`
- `src/app/(site)/plants/[slug]/page.tsx`
- hub metadata in plants, materials, substrates, scapes, problems, indoor spaces, terrarium types and glossary
- `src/app/(site)/privacy/page.tsx`
- `src/app/feed.xml/route.ts`
- `src/app/(site)/tools/symptom-checker/page.tsx`
- `src/app/sitemap.ts`
- `src/components/content/diagrams.tsx`
- `src/features/tools/components/symptom-checker.tsx`
- `src/features/tools/components/maintenance-planner.tsx`
- `src/features/tools/lib/symptom-checker.ts`
- `src/features/tools/lib/care-journal.ts`
- `sanity/schemaTypes/objects/blockContent.ts`
- `sanity/schemaTypes/index.ts`
- `scripts/sanity/data/helpers.ts`
- `scripts/sanity/data/tools.ts`
- `tests/unit/symptom-checker.test.ts`
- `tests/unit/care-journal.test.ts`
- `src/components/analytics/plausible.tsx`
- `src/components/content/next-steps.tsx`
- `src/components/content/article-parts.tsx` (no code change; used by mobile TOC)
- `src/components/layout/site-footer.tsx`
- `src/lib/content/portable-text.ts`
- `src/lib/seo/metadata.ts` (unchanged; existing helper reused)
- `sanity/lib/queries.ts`
- `scripts/sanity/data/articles.ts`
- `scripts/sanity/data/guides.ts`
- `tests/e2e/seo.spec.ts`
- `tests/e2e/smoke.spec.ts`
- `tests/unit/content.test.ts`
- `.env.example`
- documentation

All article and guide bodies, the seven diagram blocks and the new symptom-checker tool record were patched into the live Sanity `production` dataset as well as the seed source.
