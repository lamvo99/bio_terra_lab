> Current full test plan and final results: `docs/test-plan.md`.

# Testing

## Commands

```bash
npm run lint          # ESLint (Next.js core-web-vitals + TypeScript rules)
npm run typecheck     # tsc --noEmit, strict
npm run test          # Vitest unit tests
npm run build         # production build (also typechecks)
npm run test:e2e      # Playwright; builds and starts a server unless skipped
```

Against an already-running production server:

```bash
npm run build
npm run start
PLAYWRIGHT_SKIP_WEBSERVER=1 npx playwright test
```

## Unit tests (`tests/unit`)

| File | Coverage |
|---|---|
| `volume.test.ts` | Rectangular/cylindrical volume, cm↔in, fill height, usable %, invalid input, drainage estimate |
| `substrate.test.ts` | Ratio normalisation, waste allowance, non-round totals, validation, formatting |
| `compatibility.test.ts` | Environment scoring, plant-pair conflicts, missing-data reporting, temperature failures |
| `humidity.test.ts` | Target ranges, enclosure ceilings, unachievable targets, stagnant-air risk |
| `lighting.test.ts` | Species photoperiod ranges, distance warnings, no invented PPFD claims |
| `maintenance.test.ts` | Ecosystem intervals, preference scaling, paludarium water tasks, setup-date notes |
| `room-planner.test.ts` | Low-light, bright/dry, water-inspired and small-surface recommendations |
| `content.test.ts` | Slugs, SEO helper, search validation, full seed integrity, duplicate slug and broken reference detection |

The seed integrity test runs against the same dataset used by `npm run sanity:seed`, so a broken reference or duplicate slug fails the test suite before it reaches the CMS.

## E2E tests (`tests/e2e`)

Playwright runs against desktop Chrome and a Pixel 7 viewport. Covered flows:

1. Homepage content and horizontal overflow.
2. Main navigation.
3. Search dialog → results → navigation.
4. Plant directory filter → detail page.
5. Material detail and sources.
6. Blog listing → article body.
7. Scape detail: planting plan, build sequence.
8. Size calculator: valid volume and invalid input.
9. Substrate calculator: scaled quantities and shopping list.
10. Compatibility checker: score and heuristic explanation.
11. 404 page.
12. Mobile menu (mobile project only).
13. Studio route responds.

Console errors are collected per test and fail the test if the app logs an uncaught error (known browser noise such as favicon 404s is filtered). Click-driven tests wait for `networkidle` after navigation so the first click always lands on a hydrated page.

Final run: **83 passed, 43 skipped by design** (desktop-only and mobile-only checks). Playwright is configured with one retry because this test machine occasionally takes several seconds to hydrate; the retry did not trigger in the final run.

New coverage for the visual overhaul: homepage photographic hero and naturalWidth check, ecosystem detail cover/conditions, plant image credit, search thumbnails, and the existing calculator flows.

## Manual checks performed

- Schema extraction (`sanity schema extract`) succeeds.
- Seed dry run validates 197 documents with no errors.
- Live seed wrote 197 documents and verified counts and slug uniqueness.
- Production build completes and all routes render.
- Metadata is rendered inside `<head>` for search-param pages via `htmlLimitedBots`; Lighthouse SEO is 100 on the homepage, plant directory, journal, materials and scapes.
- Revalidation route rejects unauthorised requests and accepts a valid header (verified locally with `curl`/PowerShell).
- Studio route loads (Sanity auth screen / Studio shell).

## Known limits

- Playwright screenshots are useful for layout, but Lighthouse scores are only meaningful against a production server on stable hardware.
- Search ranking is GROQ match-based, not semantic. It is fast and dependency-free, not a full-text engine.
- The compatibility score is a heuristic; the UI and docs say so explicitly.
