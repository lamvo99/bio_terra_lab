# Existing content audit

Date: 8 December 2026
Scope: the 9 published articles and 12 published guides that existed before the 30-article programme.

## What was checked

Every page was scored against the same rubric used for the new articles:

- body length
- meta description length
- heading structure and duplicate H2s
- depth: causes, trade-offs, field signs and a concrete fix
- natural voice and absence of filler
- internal links
- one informative image or diagram, plus an inline visual
- cover image and metadata
- factual confidence

The audit looked at the live Sanity documents, not only the seed files. Word counts below are the live `pt::text` counts after the edits; the seed counts are slightly higher because `pt::text` excludes some block content.

## Before and after

### Articles

| Page | Before | After | Cover | Inline visual |
|---|---:|---:|---|---|
| A Beginner's Guide to Building a Closed Terrarium | 660 | **1,008** | Existing | Mossarium photo |
| Open vs Closed Terrariums | 628 | **1,020** | Existing | Open desert photo |
| Understanding Drainage Layers and Substrate | 676 | **1,015** | Added, pumice | Lava rock photo |
| How to Choose Plants for a Miniature Forest | 668 | **1,003** | Existing | Ficus pumila photo |
| Moss in Terrariums: Growth, Moisture and Care | 642 | **1,005** | Existing | Sheet moss photo |
| Ferns for Humid Miniature Ecosystems | 690 | **1,022** | Existing | Bird's nest fern photo |
| Preventing Mould in a Terrarium | 576 | **1,008** | Existing | Pumice photo |
| How to Plan a Naturalistic Paludarium | 677 | **1,009** | Existing | Anubias photo |
| How Often Should You Water a Terrarium? | 649 | **1,018** | Existing | Fittonia photo |

### Guides

Guides are procedural, so the audit floor is 700 words rather than 1,000.

| Page | Before | After | Cover | Inline visual |
|---|---:|---:|---|---|
| How to build a closed terrarium, step by step | 716 | **891** | Existing | Pumice photo |
| Choosing the right container | 634 | **864** | Existing | Mossarium photo |
| Drainage layers and false bottoms explained | 711 | **839** | Added, lava rock | Pumice photo |
| Planting a terrarium without overcrowding it | 629 | **881** | Existing | Ficus pumila photo |
| How to establish a moss carpet | 535 | **817** | Existing | Sheet moss photo |
| Building the land area of a paludarium | 671 | **884** | Existing | Anubias photo |
| Mounting epiphytes on wood and cork | 531 | **802** | Existing | Davallia photo |
| Keeping humidity high without growing mould | 603 | **832** | Existing | Mossarium photo |
| Springtails and isopods: a realistic cleanup crew | 567 | **805** | Existing | Leaf litter photo |
| A 10-minute terrarium troubleshooting routine | 590 | **795** | Existing | Condensation photo |
| How to choose plants that actually thrive together | 609 | **811** | Existing | Fittonia photo |
| A realistic terrarium maintenance routine | 621 | **817** | Existing | Ficus pumila photo |

## What changed

- Nine articles were expanded from 576–690 words to 1,003–1,022 words.
- Twelve guides were expanded from 531–716 words to 795–891 words.
- All 21 meta descriptions were rewritten to 140–160 characters.
- Two missing covers were added:
  - `article-drainage-and-substrate`: pumice
  - `guide-drainage-layer`: lava rock
- One inline photograph was added to every page, under the section it illustrates.
- Duplicate H2s introduced during drafting were removed; the final pages have no repeated H2.
- Internal links were checked against the route inventory. The only two links flagged by the local checker were `/scapes/planner`, a valid static route that is not a Sanity document.
- The published seed layer now has a regression test for the 1,000-word article floor, the 700-word guide floor, meta length and duplicate H2s.

## Remaining issues

- The 30 new articles were published on 8 December 2026 after internal QA. The sitemap contains 201 URLs and the RSS feed returns the latest 40 items.
- The pet-safe article is intentionally marked `needs-review`; toxicity data is incomplete and the article says so.
- Some existing CC BY-SA images remain in the library because they are already published and credited. New article images follow the same credit rules; the brief allowed free sources with attribution.
- Backlinks, Search Console verification and analytics values remain owner tasks.

## Verification

- `npm run typecheck` — pass
- `npm run lint` — pass
- `npm run test` — **113 unit tests pass**
- `npm run sanity:seed:dry` — validation passed
- Live Sanity QA: 21/21 published pages pass the audit rubric
- Vercel deployment: success


## Final post-publication audit

The second audit ran against all 51 published articles and guides, not only the 30 new pages.

| Check | Result |
|---|---|
| Published articles | 39 |
| Published guides | 12 |
| Articles at 1,000–2,000 words | 39 / 39 |
| Guides at 700+ words | 12 / 12 |
| Meta descriptions at 140–160 characters | 51 / 51 |
| Cover image present | 51 / 51 |
| At least one inline photograph | 51 / 51 |
| Image alt, creator, source, licence and rights status | 0 missing |
| Duplicate covers | 0 |
| Duplicate titles | 0 |
| Duplicate meta descriptions | 0 |
| Repeated sentences across pages | 0 |
| Reading time above 7 minutes | 0 |
| Sitemap URLs returning 200 | 201 / 201 |
| Unique internal links | 307 |
| Broken internal links | 0 |
| RSS feed | 200, latest 40 items |

### Fixes made during the final audit

- Replaced four duplicate covers between articles and guides.
- Replaced the miniature-forest cover that lacked a creator credit.
- Rewrote repeated sentences shared between articles and their companion guides.
- Reduced repeated phrasing such as "The useful question is" and "The goal is".
- Normalised reading times to 4–6 minutes based on the live word count.
- Confirmed every new article is `status: published` in both Sanity and the seed layer.
