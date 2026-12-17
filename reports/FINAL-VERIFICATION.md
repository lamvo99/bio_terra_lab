# Final verification — 2026-12-17

## Local production build (commit f0e5cdd + 5d156dc, live CMS data)

- `npm run typecheck`: pass
- `npm run lint`: pass
- `npm test`: 16 files / **147 tests passed** (incl. new encoding/SSR/FAQPage regression tests; all calculator/checker suites ≥10 tests)
- `npm run sanity:validate-content`: no structural errors; `npm run sanity:seed:dry`: validation passed (232 seed documents)
- `npm run build`: **pass** (Next.js 15.5.29; all static/SSG/dynamic routes built)
- Local production server (`next start -p 3000`) crawl of all 201 sitemap URLs:
  - 201/201 HTTP 200; 0 errors; 0 redirects on sitemap URLs
  - **0** raw HTML “Loading page” / streaming fallback; **201/201** now contain H1/content directly inside `<main>` (no hidden streamed body)
  - **0** mojibake (raw or visible), **0** FAQPage JSON-LD, **0** invalid JSON-LD, **0** duplicate title/description, **0** non-self canonical, **0** noindex, **0** pages with H1 count ≠ 1
  - **0** same-tag duplicate headings across 201 pages (duplicate NextSteps H2 suppressed on 35 articles)
  - 36 empty `alt` attributes remain, all decorative `/scapes/planner` plant thumbnails adjacent to visible names
  - 179 pages render a sources list; 155 still show at least one “institutional overview page (background only)” label (source enrichment deferred; displayed confidence is conservatively downgraded to `Needs review` where specific sources are missing)
  - `reports/INVENTORY.csv` regenerated from the final crawl + live CMS: 201 rows; rubric average 64.0 (articles 67.6, guides 68.0); remaining issues: 176 general-source-only records, 14 under-250-word glossary pages, 1 planner with decorative empty alts
- Playwright E2E checks: homepage smoke passed; Studio route flaky due concurrent test artifact conflict then passed on retry; SEO spec 5 tests passed, one new FAQ heading assertion failed due strict locator matching 3 nodes (TOC + heading); fixed to target heading role in `bc6b970` and targeted test passed (20.1s).
- CMS verified: 362 docs queried (incl. assets); **0 docs with mojibake**; 3 new source docs present; 8 guides patched; 7 plant records patched (3 safety downgrades + 4 exact ASPCA URLs).

## Production deployment verification

Pending push to `main` and Vercel deployment; append live smoke + Lighthouse results here after deployment.

- Vercel deployment status: pending
- Live `/studio` → `/studio/production` redirect: pending
- Live 201-page re-crawl summary: pending
- Live Lighthouse 5-URL comparison: pending
