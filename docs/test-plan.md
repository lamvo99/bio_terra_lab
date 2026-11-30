# Test plan and results

Date: 29 November 2026  
Target: production build at `http://localhost:3000`

## 1. Commands

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run start
PLAYWRIGHT_SKIP_WEBSERVER=1 npx playwright test
npm run a11y:audit
npm run images:audit
npm run release:validate -- --allow-local   # local only
```

The release gate is `npm run release:validate` without `--allow-local`; it requires a verified HTTPS site URL.

## 2. Unit tests (`tests/unit`)

87 tests across 10 files.

| File | Scope |
|---|---|
| `volume.test.ts` | Rectangular/cylindrical volume, units, fill height, usable %, invalid input, drainage estimate |
| `substrate.test.ts` | Ratio normalization, waste allowance, non-round totals, validation |
| `compatibility.test.ts` | Environment scoring, plant conflicts, missing data, temperature failure |
| `humidity.test.ts` | Target ranges, enclosure ceilings, stagnant-air risk |
| `lighting.test.ts` | Photoperiod ranges, distance warnings, no invented PPFD |
| `maintenance.test.ts` | Intervals, preference scaling, paludarium tasks |
| `room-planner.test.ts` | Room/light/humidity recommendations |
| `content.test.ts` | Slugs, SEO helper, search validation, seed integrity, references |
| `labels.test.ts` | Group/difficulty labels, query aliases, source URL validation, strata derivation, heading anchors |

New regression coverage in this pass:

- `beginner` normalizes to `easy`; filter query includes the legacy value.
- Generic source homepages and search pages are rejected.
- Explicit scape layers override the derived fallback.
- Duplicate headings get readable, unique anchors (`why-it-works`, `why-it-works-2`).
- Plant group labels are shared between filters and cards.

## 3. End-to-end tests (`tests/e2e/smoke.spec.ts`)

39 passed, 13 skipped by project design (desktop-only or mobile-only checks).

| Journey | Coverage |
|---|---|
| Homepage | Six-block content, hero image loads, no console errors, no overflow |
| Theme | Toggle changes theme; preference survives navigation |
| Main navigation | Header link reaches plant database |
| Search overlay | Query → result → detail |
| Plant directory | Quick filter → `/ferns` → detail and field note |
| Mobile filters | Disclosure opens; plant group selection navigates |
| Compatibility | Searchable combobox selects a plant; score and heuristic explanation appear; URL restores selection |
| Comparison | Add two plants from the directory → tray → comparison table and compatibility link |
| Workflow | Volume result prefills substrate target; plant detail prefills the layout planner |
| Layout planner | Add plant/hardscape, drag, keyboard nudge, section view, local restore, JSON export |
| Plant detail | Licensed image credit visible |
| Material detail | Properties and sources |
| Blog | Listing → article body and sources |
| Scape | Detail plants and build sequence |
| Ecosystem | Closed tropical hero and conditions |
| Bog / temperate open | New classification pages render |
| Guide | Checklist interaction and readable anchors |
| Calculators | Volume validation, substrate scaling, compatibility |
| 404 | Not-found page |
| Mobile menu | Opens and navigates |
| Studio | Embedded Studio route loads |

Console errors are collected per test and fail the test unless they are known browser noise (favicon/404 resource messages). The hydration marker `data-hydrated` is set by the theme toggle and awaited before interactive directory tests.

## 4. Accessibility audit

`npm run a11y:audit` injects `axe-core` and runs WCAG 2.0/2.1/2.2 A/AA rules on:

- `/`
- `/plants`
- `/plants/ficus-pumila`
- `/plants/compare?ids=plant-ficus-pumila,plant-asplenium-nidus`
- `/scapes/planner`
- `/tools/plant-compatibility`
- `/blog`
- `/guides/build-closed-terrarium`
- `/privacy`
- `/terrarium-types/paludarium`

Each route is tested in light and dark themes (20 runs). Result: **0 violations**.

Manual keyboard checks:

- Skip link is the first Tab stop and moves focus to `main`.
- Search dialog opens, traps Tab, closes on Escape and returns focus to its trigger.
- Theme toggle is reachable and has an accessible name/state.
- Combobox supports ArrowUp/ArrowDown, Enter and Escape.
- Layout objects are keyboard-focusable; Arrow keys, `R`, `+/-`, Delete and Escape work.
- Mobile menu opens, closes on navigation/Escape and does not overflow at 320 px.

Lighthouse on the production build:

| Route | Accessibility | Best Practices | SEO |
|---|---:|---:|---:|
| `/` | 100 | 100 | 100 |
| `/plants` | 100 | 100 | 100 |
| `/plants/ficus-pumila` | 100 | 100 | 100 |
| `/tools/plant-compatibility` | 100 | 100 | 100 |
| `/blog` | 100 | 100 | 100 |
| `/scapes` | 100 | 100 | 100 |

## 5. Crawl, images and responsive checks

- Sitemap: **169 URLs**, all return 200 on retry.
- `/search?q=moss`: 200.
- Intentional missing route: 404.
- Homepage server HTML: `<main>` appears before `<footer>`; no “Loading content” copy.
- Image audit: 22 representative routes, **133 image elements**, 0 persistent broken images after retry, 0 images missing the `alt` attribute.
- Responsive overflow: **320, 360, 390, 768, 1024 and 1440 px** across the page families listed in the test script; no horizontal overflow after the 320 px header and filter fixes.
- Image metadata: 0 metadata issues in `docs/image-audit-report.md`.

## 6. Dependency security audit

`npm audit --omit=dev` after this pass:

- **29 advisories** in production-scope dependencies: 18 moderate, 10 high, 1 critical.
- Full dependency tree (`npm audit` including dev): 32 advisories (19 moderate, 10 high, 3 critical).
- Next.js upgraded `15.5.22` → `15.5.29`; the critical Windows-hosted Next RCE advisory is gone.
- `sharp` forced to `0.35.6`; direct `zod` upgraded to `4.6.7`.
- Remaining critical: `decompress` through `sanity@3 → @sanity/cli`, an archive-extraction utility in Studio/CLI tooling, not a public request handler.
- Remaining high: Studio/CLI tooling (`@architect/*`, `@sanity/cli`, `@sanity/codegen`, `@sanity/runtime-cli`, `adm-zip`, `glob`, transitive `zod`) plus `postcss` nested inside Next 15.
- Clearing these requires Sanity 6 and/or Next 16 major upgrades. `npm audit fix --force` was deliberately not applied.
- Risk ownership and exact classification: `docs/release-blockers.md`.

## 7. Visual review

Desktop and mobile captures are in `screenshots/redesign/`. The review covers:

- Homepage light and dark.
- Plant listing and mobile listing.
- Plant detail.
- Scape listing and detail.
- Tools and compatibility.
- Guide.
- Blog.
- Indoor spaces.
- Search.

The review checked hierarchy, clipped text, empty image slots, gauge legibility, dark-mode contrast, and mobile header/filter behaviour. No known visual regression remains at the tested widths.

## 8. Deliberate skips / limits

- Studio interior editing screens are Sanity-owned and not restyled.
- Real screen-reader testing with a human participant was not available; axe, Lighthouse and keyboard checks were used.
- Vietnamese long-form article bodies are not in the current content set; font subsets include Vietnamese glyphs, but real Vietnamese copy still needs a typography review.
- Visual regression is screenshot-based and manual; no Percy/Chromatic baseline service is configured.
- Tests depend on the live Sanity dataset, so fixture drift is possible; content-integrity tests cover the seed set.
