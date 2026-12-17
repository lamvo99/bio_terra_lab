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

- Vercel deployment: live new build detected at 2026-12-17 14:50 +07 (`main` push `17fd772`).
- Live `/studio` returns HTTP 307 → `/studio/production`; `/robots.txt` still disallows `/studio`, `/studio/`, `/api/`, `/search` and points to sitemap.
- Live full crawl of all 201 sitemap URLs (`bioterra-live-final-crawl.json`): 201/201 HTTP 200; **0** raw loader fallback/streaming hidden body, **201/201** main H1/content SSR directly; **0** mojibake, **0** FAQPage, **0** invalid JSON-LD, **0** non-self canonical, **0** noindex, **0** h1≠1, **0** duplicate title/description, **0** same-tag duplicate headings, **0** placeholder text. 36 empty alt attributes remain on decorative planner thumbnails only.
- Live changed-page checks (24 representative/changed URLs fetched with no-cache): guide build has 3 extension sources and no removed duplicate sections; all 7 mojibake guides clean; `asplenium-nidus`/`adiantum-raddianum`/`maranta-leuconeura` show unknown/Needs review; toxic plants link exact ASPCA pages; indoor space shows sources; all 12 scapes show design-plan badge/label; blog pages have no FAQPage and correct heading structure; tool pages contain worked examples/limits; editorial policy explains conservative confidence; property/material pages show `Needs review` + institutional overview label where sources are general. Two text-check misses were raw HTML entity (`&amp;`) / non-rendered note for `unknown` toxicity, not failures.
- `reports/INVENTORY.csv` regenerated from live final crawl + live CMS: 201 rows, avg rubric 64.0 (articles 67.6, guides 68.0), 186 IMPROVE / 15 REWRITE (remaining issue categories: general-source-only 176, glossary <250 words 14, decorative alt 1 page/36 images).
- Live Lighthouse 5-URL comparison (Lighthouse 12.8.2, mobile, same command as baseline):

| URL | Baseline perf | Post perf | Baseline LCP | Post LCP | Baseline TBT | Post TBT | Host benchmarkIndex base → post |
|---|---:|---:|---:|---:|---:|---:|---|
| `/` | 88 | 35 | 2.6 s | 5.8 s | 360 ms | 4,150 ms | 1513 → 486 |
| `/guides/build-closed-terrarium` | 74 | 71 | 2.6 s | 2.2 s | 1,100 ms | 1,980 ms | 1033 → 402 |
| `/plants/nephrolepis-exaltata` | 67 | 52 | 4.1 s | 4.3 s | 790 ms | 2,020 ms | 811 → 533 |
| `/tools/terrarium-size-calculator` | 93 | 69 | 1.8 s | 2.2 s | 300 ms | 1,630 ms | 1513 → ~400-500 |
| `/scapes/misty-ravine` | 78 | 61 | 1.9 s | 3.2 s | 990 ms | 1,750 ms | 1033 → ~400-500 |

**Gate G5 status: inconclusive / not fair to pass or fail.** The Lighthouse host `environment.benchmarkIndex` fell from 810–1513 during baseline to 401–533 during post-deploy runs (Chrome host was 2–3× slower; shared host had 100% CPU load from other apps). Build output shows no client-bundle growth regression: shared First Load JS stayed 103 kB; guide detail stayed 170 kB total / 3.1 kB page; plant detail stayed 169 kB / 2.43 kB; scape detail stayed 169 kB / 2.43 kB; volume tool went 174 kB → 175 kB (+0.14 kB page). Re-run Lighthouse on an idle host before drawing a performance conclusion — logged as a blocked-gate item in `NEEDS_HUMAN.md`. CLS remained 0 on all URLs except home 0.036 (still good); accessibility/best-practices/SEO all 100.

## Round 2 — 2026-12-17 afternoon (owner answers + cleanup)

- Pre-mutation backup: `production-2026-12-17-round2.tar.gz`, 13,221,888 bytes, SHA-256 `675538DA8330E1C0CE4BE779C897A92F7DA81BB7B72851895A0E2C3E1198F861` (232 docs, 130 assets).
- Owner answers applied live + seed: editor **Xing Zhuang** (role Editor, minimal truthful bio; Article/Guide JSON-LD Person; metadata author), public email **qingxun5201314@gmail.com** everywhere in the app/footer/legal/editorial pages, live siteSettings, schema default, seed and image importer UA.
- Live CMS updates: 7 additional guides + 6 high-intent articles now cite the 3 verified university-extension sources (total 8 guides + 6 articles); mount-epiphytes/cleanup-crew relabelled `community-observation`; 5 additional plants have exact ASPCA species `toxicitySourceUrl` (9 total live); 3 CC-licensed images uploaded and patched with full metadata (122 covers, 67.4% all docs; 35 image-required records remain diagrams by design + 1 seiryu stone).
- Code/data tests: typecheck pass; lint pass; **17 test files / 151 unit tests pass**; `sanity:validate-content` no errors; seed dry-run validation pass; final production build pass (shared First Load JS 103 kB, no bundle growth).
- Local production crawl (201 URLs): 201/201 HTTP 200; 0 loader fallback, 0 mojibake, 0 FAQPage, 0 invalid JSON-LD, 0 canonical/noindex/H1/title/description/heading issues; 179 pages render sources; institutional-overview labels reduced 155 → 142 pages after source enrichment; 36 decorative alt attributes remain on scape-planner thumbnails.
- Live changed-page verification (`verify-round2-live.cjs` against `https://www.bioterralab.space`): all 22 checks passed — new email on all trust pages; editor name/Person schema; sources on guides/articles; grower labels; all 9 exact ASPCA links visible (including non-toxic/unknown note); all 3 new image credits/licences present; no old email/mojibake/loader/FAQPage.
- Live 201-URL crawl (after Vercel deploy of `abb7df8`): 201/201 HTTP 200; **0** raw loader fallback/streaming body; **0** mojibake; **0** FAQPage; **0** invalid JSON-LD; **0** non-self canonical/noindex/H1/duplicate-title/duplicate-description/same-tag duplicate-heading/placeholder text. Pages with sources: 179; pages still showing institutional-overview labels: 142 (down from 155); 36 decorative alt attributes remain on scape-planner thumbnails. `reports/INVENTORY.csv` regenerated from live crawl: 201 rows, avg rubric 64.8 (guides 73.8, articles 69.1), 186 IMPROVE / 15 REWRITE; remaining gaps are source enrichment (158 general-source-only records), 14 short glossary pages and decorative alt attributes.
- Image sourcing policy update: `docs/IMAGES.md` documents Openverse/Flickr/CC accepted sources and explicitly forbids copying unlicensed Facebook/Instagram/Pinterest images or presenting stock as BioTerraLab builds; `docs/image-audit-report.md` regenerated with metadata issues 0.
- Trends & priorities: `reports/TRENDS-AND-PRIORITIES-2026-12-17.md` records live Google status (both core updates active; freeze kept), Google Trends Year in Search “mini garden” all-time-high signal, niche trend summary and prioritized Tier 2 plan for after core updates complete + 7 days.
- Google Chrome agent: connected; Google query was NOT retried today because protocol requires 24h after the 05:13 UTC CAPTCHA; earliest 2026-12-18 05:13 UTC (logged in STATE/NEEDS_HUMAN/SERP-LOG).
