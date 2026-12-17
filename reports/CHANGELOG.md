# CHANGELOG — BioTerraLab SEO audit & fixes

All timestamps UTC unless stated. `reports/sanity-mutations.jsonl` contains before/after payloads for every CMS mutation.

## 2026-12-17 — Phase 0/1 setup & read-only audit

- 2026-12-17T04:48Z | all 201 sitemap URLs + 303 linked URLs | Full pre-fix live crawl, template/evidence/tool audit, Lighthouse baseline on 5 URLs; baseline JSON not committed (outside repo) | Establish evidence before changes; GSC absent, SERP blocked by CAPTCHA | `f0e5cdd` (reports commit adds `reports/BASELINE-2026-12-17.md`, `reports/BASELINE-urls.csv`, `reports/AUDIT-2026-12-17.md`, `reports/INVENTORY.csv`)
- 2026-12-17T04:50Z | dataset `ild69yhn/production` | Full Sanity export to external temp path, 229 docs + 130 assets, SHA-256 recorded | Protocol requires backup before any CMS mutation | n/a (backup artifact outside repo)
- 2026-12-17T05:56Z | `guide-build-closed-terrarium`, `guide-maintain-terrarium`, `guide-moss-carpet`, `guide-paludarium-land-area`, `guide-drainage-layer`, `guide-planting-terrarium`, `guide-troubleshoot-terrarium`, `guide-choose-plants` (CMS) + matching seed data | Fixed mojibake (`â€“`/`â€”` → `–`/`—`), lowered displayed/CMS confidence to `needs-review`; removed pure duplicate sections from build (materials list, first-watering note, lid note), moss (duplicate water-quality note), choose-plants (duplicate plant-lists note); added verified extension sources to build guide | Eliminate visible encoding errors and overconfident labels; remove exact duplicate filler while content rewrites are frozen | `f0e5cdd`
- 2026-12-17T05:56Z | `plant-asplenium-nidus`, `plant-adiantum-raddianum`, `plant-maranta-leuconeura` (CMS + seed) | Changed toxicity from `non-toxic` to `unknown`, notes/petSafety to “Not yet verified”, confidence to `needs-review`, lastReviewedAt 2026-12-17 | No species-specific ASPCA record could be verified; wrong “non-toxic” is safety-harmful | `f0e5cdd`
- 2026-12-17T05:56Z | `plant-begonia-rex`, `plant-epipremnum-aureum`, `plant-philodendron-hederaceum`, `plant-syngonium-podophyllum` (CMS + seed) | Added exact ASPCA species `toxicitySourceUrl`, lastReviewedAt 2026-12-17 | Specific source support for toxic claims; URLs fetched HTTP 200 | `f0e5cdd`
- 2026-12-17T05:56Z | `plant-chlorophytum-comosum`, `plant-nephrolepis-exaltata`, `plant-platycerium-bifurcatum`, `plant-peperomia-caperata`, `plant-hedera-helix` (seed only this batch) | Added exact ASPCA species URLs in seed data for next-day live migration | Stay within ≤15 public content docs/day cap; UI shows conservative `Needs review` until URL is attached live | `f0e5cdd`
- 2026-12-17T05:56Z | new sources `source-penn-state-closed-terrarium`, `source-msstate-closed-terrarium`, `source-isu-terrarium` (CMS + seed); `guide-build-closed-terrarium` sources now point to them | Added 3 verified university-extension pages supporting closed-terrarium claims; fetched HTTP 200 and read | Replace generic home-page citations on main build guide with specific references | `f0e5cdd`
- 2026-12-17T05:57Z | `guide-maintain-terrarium` | Fixed remaining mojibake in `seo.metaDescription` (same doc as earlier encoding patch) | Complete removal of mojibake from CMS fields | `f0e5cdd`

## 2026-12-17 — Phase 2 technical/safety fixes (code)

- 2026-12-17 | all `(site)` routes (201 pages) | Deleted `src/app/(site)/loading.tsx` | Remove SSR skeleton / “Loading page” text and ensure real content is server-rendered synchronously inside `<main>` | `bc90fe9`
- 2026-12-17 | `/guides/[slug]`, `/blog/[slug]` | Removed `FAQPage` JSON-LD generation; visible FAQ Q&A retained | Protocol G4: no restricted FAQPage rich-result markup | `bc90fe9`
- 2026-12-17 | `/guides/[slug]`, `/blog/[slug]`, all detail pages using `ConfidenceBadge` | Added evidence-based conservative confidence helper: `Verified` needs ≥1 claim-specific URL, `Well supported` needs ≥2; otherwise displays `Needs review`; `SourceList` now labels overview pages and no longer claims every reference proved each claim | Eliminate 160-record confidence overclaim without hiding uncertainty | `bc90fe9`
- 2026-12-17 | `/indoor-green-spaces/[slug]` (6 URLs) | Added missing `SourceList` and `ConfidenceBadge` | CMS stored sources/confidence but template omitted them | `bc90fe9`
- 2026-12-17 | `/scapes`, `/scapes/[slug]`, scape cards | Added `Design plan · not built by us` badge/note, “Est. build time”, “Planned build sequence”, design-plan library headings/alt text | No owner evidence builds were completed; avoid implying real builds | `bc90fe9`
- 2026-12-17 | `/blog/[slug]` (35 URLs with body “The next useful step”) | Suppressed duplicate `ArticleNextSteps` heading when body already has the same H2 | Fix duplicate heading structure flagged in crawl | `bc90fe9`
- 2026-12-17 | `/search` | Replaced mojibake `Â·` with `·` | Remove remaining code mojibake | `bc90fe9`
- 2026-12-17 | `/editorial-policy` | Added sentence explaining conservative confidence display when only general overview pages are cited | Keep trust policy aligned with actual UI logic | `bc90fe9`
- 2026-12-17 | `/tools/*` components (volume, substrate, lighting, humidity, maintenance, compatibility, symptom) | Added worked example and explicit limits paragraphs | Tool methodology/expectation clarity under Phase 2 trust fixes | `ae73a53`
- 2026-12-17 | `src/features/tools/lib/humidity.ts` | Changed high-ventilation risk condition from `targetMin > 70` (unreachable; max group min = 70) to `>= 70` | Fix dead warning branch; test added | `ae73a53`
- 2026-12-17 | tests | Added encoding/SSR/FAQPage regression tests, evidence-label tests, and raised calculator/checker test files to ≥10 tests each (147 unit tests total); updated SEO e2e FAQPage assertions | Prevent regression and satisfy calculator test expectation | `ae73a53`
- 2026-12-17 | `tests/e2e/seo.spec.ts` | Scoped visible FAQ assertion to heading role after removing FAQPage schema | Avoid strict locator ambiguity in E2E | `bc6b970`

## 2026-12-17 — Reports & monitoring artifacts

- 2026-12-17 | reports | Created `INVENTORY.csv`, `AUDIT-2026-12-17.md`, `BASELINE-2026-12-17.md`, `BASELINE-urls.csv`, `SCHEMA-MAP.md`, `STATE.md`, `NEEDS_HUMAN.md`, `OPPORTUNITIES-2026-12-17.md`, `SERP-LOG.jsonl`, `DAILY.md`, `EVAL-2026-12-17.md`, `sanity-mutations.jsonl`, `CHANGELOG.md` | Protocol section 2 required files and audit trail | `5d156dc`
- 2026-12-17 | production `main` (`05b708f..17fd772`) | Fast-forward merged `seo/phase0-audit-loop`, pushed to main; Vercel production deployed and verified with clean 201-URL live crawl and changed-page checks | Complete Phase 2 deployment and live verification | `17fd772`
- 2026-12-17 | reports | Regenerated final `INVENTORY.csv` from live final crawl and added `FINAL-VERIFICATION.md` (live clean crawl; Lighthouse G5 blocked by host benchmark drop logged to NEEDS_HUMAN) | Final evidence and gate record | `17fd772` + follow-up reports commit
