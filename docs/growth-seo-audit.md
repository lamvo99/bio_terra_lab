# Growth, SEO and UX audit

Date: 3 December 2026
Scope: organic discovery, index health, content depth, internal linking, UI/UX and measurement.

## 1. Stack and inventory

- Next.js 15 App Router, React 19, Tailwind 4, Sanity 3.
- 170 sitemap URLs, 142 published content records:
  - 36 plants
  - 20 materials
  - 10 substrates
  - 10 terrarium types
  - 12 scapes
  - 12 guides
  - 9 articles
  - 12 problems
  - 15 glossary terms
  - 6 indoor green spaces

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

A local production crawl checked all 170 sitemap URLs plus 275 unique internal links.

| Check | Result |
|---|---|
| Sitemap URLs returning 200 | 170 / 170 |
| Broken internal links | 0 / 274 |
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

Expanded four existing high-intent pages and added one new article, with practical sections, visible question blocks and original diagrams:

| Page | Before | After |
|---|---|---|
| A Beginner's Guide to Building a Closed Terrarium | ~277 words | **660 words** |
| Preventing Mould in a Terrarium | ~165 words | **576 words** |
| Open vs Closed Terrariums | ~198 words | **422 words** |
| How to build a closed terrarium, step by step | ~438 words | **716 words** |
| How Often Should You Water a Terrarium? (new) | — | **649 words** |

Added sections include:

- what to buy before planting
- how wet a closed terrarium should be
- a 14-day mould recovery plan
- mould vs algae vs anaerobic substrate
- how to choose open/closed for a room
- what a healthy build looks like after a month
- common questions with direct answers
- original diagrams for layers, mould, open/closed and drainage

### Remaining content backlog

16 of the remaining articles/guides are still under 300 words. They are accurate but short. The best next candidates are:

- `guides/drainage-layer`
- `guides/choose-plants`
- `guides/choose-container`
- `articles/drainage-and-substrate`
- `articles/ferns-for-humid-spaces`
- `articles/plants-for-miniature-forest`
- `guides/troubleshoot-terrarium`
- `guides/cleanup-crew`

They should be expanded with original observation, diagrams or measured examples rather than filler.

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
- Added `/feed.xml` with the latest 20 articles/guides, an RSS link in the document head and a footer link.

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

These changes create more contextual paths from editorial content into tools and reference pages, which supports both crawl depth and session depth.

## 7. UI/UX observations

The Living Laboratory design system remains coherent:

- semantic light/dark tokens and consistent typography
- responsive layouts with 0 horizontal overflow at 320/360/390/768/1024/1440 on audited routes
- empty/error/loading states present
- keyboard-accessible planner and filters
- axe WCAG 2.2 AA: 0 findings across 10 routes × light/dark

The previous Lighthouse baseline was 100/100/100 on six representative routes. A fresh PageSpeed Insights run was attempted during this audit but the public API quota was exhausted; no new heavy client dependency was added in this pass. The layout planner was already validated separately.

## 8. Priority model

| Priority | Action | Why |
|---|---|---|
| P0 | Add GSC/Bing verification and analytics values in Production | Without measurement, query/CTR/index decisions are guesses |
| P1 | Expand the remaining thin guides/articles | Content depth is the main on-page ranking constraint |
| P1 | Submit sitemap and RSS; request indexing for changed pages | Speeds discovery of the new content and internal links |
| P2 | Add original photographs/diagrams to unresolved records | Improves engagement and image search |
| P2 | Build topic clusters around the expanded pages | Strengthens internal authority |
| P3 | Add more FAQ sections only where visible answers are genuinely useful | Avoids thin or repetitive Q&A |

## 9. Verification

- `npm run typecheck` — pass
- `npm run lint` — pass
- `npm run build` — pass
- `npm run test` — **90 unit tests pass**
- Playwright — **83 passed, 43 project-specific skips** (one network-change retry; the affected test then passed 3/3)
- `npm run a11y:audit` — **0 findings**, 10 routes × light/dark
- SEO crawl — 169/169 pages 200, 274 internal links, 0 broken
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

Content bodies for the four expanded pages were patched into the live Sanity `production` dataset as well as the seed source.
