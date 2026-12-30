# BioTerraLab

A knowledge platform and working toolset for terrariums, paludariums, mossariums and indoor green worlds.

- **Framework:** Next.js 15 App Router (React 19, TypeScript strict)
- **CMS:** Sanity Studio embedded at `/studio`
- **Styling:** Tailwind CSS 4 with CSS-variable design tokens
- **Tests:** Vitest (unit) and Playwright (E2E)
- **Deployment target:** Vercel

The site is built as a real product: every calculator runs a tested formula, every database page is populated from Sanity, and technical claims carry a visible editorial confidence level.

**BioTerra World** adds an interactive atlas of 25 real-world biomes and landscapes at `/world`, dedicated field guides at `/world/[slug]`, and a browser-local Explorer Journal at `/world/journal`. The map uses a public-domain NASA Blue Marble satellite base, and each region is presented with a licensed real landscape photograph with visible creator, licence and source attribution (stored locally under `public/world/`, metadata in `src/content/world/media.ts`). Each region guide also includes a biome-specific **terrarium build guide** (conditions to aim for, step-by-step build, common mistakes, ethical sourcing notes and existing plant-profile links) plus a region-specific note in `src/content/world/terrarium-guides.ts`. Search-indexed biome landing pages live at `/world/terrarium-guides` and `/world/terrarium-guides/[biome]` (for example `/world/terrarium-guides/tropical-rainforest`), with unique titles, descriptions, H1s, FAQs, Article/HowTo JSON-LD, internal links and sitemap entries configured in `src/content/world/seo.ts`. The interactive Three.js 3D landscape module remains in the codebase (`src/features/world/region-3d.tsx` and `public/world/3d/`) but is temporarily hidden from region pages while the guides focus on terrarium-building content. World content is typed in `src/content/world/` (with a matching `worldRegion` Sanity schema for future editorial migration), and every related BioTerraLab link is validated against the existing content inventory.

Design and release documentation:

- [`docs/ui-ux-audit.md`](docs/ui-ux-audit.md) — earlier UI/UX audit
- [`docs/audit-remediation-matrix.md`](docs/audit-remediation-matrix.md) — current audit remediation
- [`docs/design-system.md`](docs/design-system.md) and [`docs/ui-ux-redesign-report.md`](docs/ui-ux-redesign-report.md) — implemented Living Laboratory system
- [`docs/test-plan.md`](docs/test-plan.md) — test scope and results
- [`docs/production-readiness.md`](docs/production-readiness.md) — release gates and external blockers
- [`docs/release-blockers.md`](docs/release-blockers.md) — exact domain/env/dependency actions
- [`docs/feature-development-report.md`](docs/feature-development-report.md) — plant comparison and tool workflow phase
- [`docs/visual-refresh-report.md`](docs/visual-refresh-report.md) — brighter palette, signature cards and `.space` canonical link
- [`docs/scape-layout-planner.md`](docs/scape-layout-planner.md) — layout planner specification, geometry, storage and testing
- [`docs/scape-layout-planner-test-cases.md`](docs/scape-layout-planner-test-cases.md) — full test matrix and execution record
- [`docs/growth-seo-audit.md`](docs/growth-seo-audit.md) — growth, SEO, content and measurement audit
- [`docs/competitor-analysis.md`](docs/competitor-analysis.md) — competitor search landscape and execution plan
- [`docs/search-console-launch.md`](docs/search-console-launch.md) — verification, indexing requests, sitemap and monthly review checklist
- [`docs/content-plan-30-articles.md`](docs/content-plan-30-articles.md) — proposed 30-article SEO plan, batches, image policy and audit rubric
- [`docs/content-audit-report.md`](docs/content-audit-report.md) — before/after audit of the 9 existing articles and 12 guides

---

## Requirements

- Node.js 22 LTS (tested with 22.17.0)
- npm 10 (tested with 10.9.2)
- A Sanity project with read access; write access is only needed for seeding

## 1. Install

```bash
npm ci
```

## 2. Environment

Copy the template and fill in the values:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SANITY_PROJECT_ID=ild69yhn
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2026-05-25
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Server-only. Never prefix with NEXT_PUBLIC_.
SANITY_API_TOKEN=

# Server-only shared secret for the Sanity → /api/revalidate webhook.
SANITY_REVALIDATE_SECRET=

# Optional. The newsletter UI stays disabled until both are set.
NEWSLETTER_PROVIDER_API_KEY=
NEWSLETTER_LIST_ID=
```

`.env.local` is ignored by Git. The public project ID, dataset and API version are safe to expose; the write token and webhook secret are not.

## 3. Run locally

```bash
npm run dev
```

- Site: http://localhost:3000
- Studio: http://localhost:3000/studio
- Sanity Studio uses Sanity account authentication (OAuth). There is no custom password or basic-auth layer.

## 4. Schema and content

```bash
npm run sanity:check            # extracts the schema to schema.json to validate it
npm run sanity:validate-content # structural integrity report (offline)
npm run sanity:seed:dry         # validates the seed set without writing
npm run sanity:seed             # backs up existing data, then upserts the seed set
npm run sanity:validate-content -- --remote # compare the seed set with the live dataset
npx tsx scripts/sanity/migrate-image-alts.ts   # dry-run alt-text remediation
npx tsx scripts/sanity/normalize-difficulty.ts # dry-run difficulty normalization
npx tsx scripts/sanity/add-missing-ecosystems.ts # dry-run bog/temperate ecosystem records
```

Migrations are non-destructive: run without `--apply` first; `--apply` writes a timestamped backup to `sanity-backups/` before patching.

Seed behaviour:

- Stable `_id` values, so reruns update rather than duplicate.
- Documents are written in two passes (staged without references, then linked) because Sanity validates strong references at write time.
- A JSON backup is written to `sanity-backups/` before writing when the dataset already contains documents.
- Nothing is deleted.
- Validation covers required fields, duplicate slugs, broken references, temperature ranges and substrate ratios.

Target content shipped:

| Type | Records |
|---|---:|
| Plants (including moss and ferns) | 36 |
| Materials | 20 |
| Substrate recipes | 10 |
| Ecosystem types | 10 |
| Scapes | 12 |
| Guides | 12 |
| Articles | 8 |
| Glossary terms | 15 |
| Troubleshooting entries | 12 |
| Indoor space concepts | 6 |
| Tools | 8 |
| Sources | 13 |

## 5. Tests

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

E2E tests need a running production server:

```bash
npm run build
npm run start
# in a second terminal:
PLAYWRIGHT_SKIP_WEBSERVER=1 npx playwright test
```

Or let Playwright build and start the server itself:

```bash
npm run test:e2e
```

The first E2E run requires the browser: `npx playwright install chromium`.

## 6. Interface direction: "Cross-section"

The public interface uses a field-notebook and technical cross-section language rather than a beige marketing template: a cool `--glass` background, ink and line tokens, soil only for substrate and the footer, moss as the single action colour, and water reserved for humidity and water diagrams. Typography is **Archivo** for headings, UI and tabular figures with **Source Serif 4** for prose and Latin names. The homepage opens with a live container volume calculator that reuses `src/features/tools/lib/volume.ts` and draws a proportional cross-section; environments are compared in a table, plants in a specimen register, builds through measured cross-sections, and guides as an editorial list. Tokens live in `src/app/globals.css`.

## 7. Build and start

```bash
npm run build
npm run start
```

## 8. Release validation

Run this before a production release. It checks the site URL, Sanity configuration, server token and revalidation secret.

```bash
npm run release:validate
# local development only:
npm run release:validate -- --allow-local
```

A production release must use an HTTPS `NEXT_PUBLIC_SITE_URL` (or Vercel's `VERCEL_PROJECT_PRODUCTION_URL`) and must not fall back to localhost.

## 9. Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the Vercel checklist, environment variables, domain setup, revalidation webhook and Search Console steps.

## 10. Photography

See [`docs/IMAGES.md`](docs/IMAGES.md) for the Sanity image schema, rights statuses, the Wikimedia Commons import pipeline and the coverage audit. The current report is [`docs/image-audit-report.md`](docs/image-audit-report.md).

## Project structure

```text
src/
  app/
    (site)/          public pages (header + footer layout)
    api/search/      server-side search endpoint
    api/revalidate/  Sanity webhook (secret-verified)
    studio/          embedded Sanity Studio
  components/        layout, cards, content renderers, UI, tools, filters
  content/world/     BioTerra World region dataset, taxonomy and validated resource links
  features/
    plants/          plant directory
    tools/           calculation modules + tool UIs
    world/           satellite map, real landscape photography, terrarium guides, journal and activities
  lib/
    content/         routes, portable text helpers
    sanity/          cached fetch wrapper + cache tags
    seo/             metadata helpers
    utils/           formatting, slugs
    validation/      Zod schemas
    world/           map projection + browser-local journal state
  types/             GROQ result types and World data model
sanity/
  schemaTypes/       modular document + object schemas
  lib/               clients, image builder, GROQ queries
  structure.ts       custom Studio desk structure
scripts/sanity/      seed data, seed runner, integrity validation
tests/unit/          Vitest tests
tests/e2e/           Playwright tests
```

## Imagery

BioTerraLab does not use generated imagery as a false photograph of a species, symptom or build. Records use licensed photographs stored in Sanity, or clearly labelled data-driven botanical/climate/strata/room illustrations. Where no photograph exists, empty developer placeholders are not left in the layout.

Sources, licences, creators and rights status are stored in the CMS. The import pipeline only accepts CC0, public domain, CC BY and CC BY-SA material and never hotlinks an external image. See [`docs/IMAGES.md`](docs/IMAGES.md) and the generated coverage report at [`docs/image-audit-report.md`](docs/image-audit-report.md).

```bash
npm run images:import:dry
npm run images:import
npm run images:audit
```

Scapes and problem entries are deliberately left without generic stock photography: a generic terrarium photo would misrepresent a specific build or a specific symptom. Indoor concepts receive a representative interior photograph only when the source clearly depicts that setting. Unresolved records are listed in the audit report until original or correctly matched photography is supplied.

## Notes and limitations

- No analytics or advertising script is configured. The newsletter form is hidden until a real provider is connected; the public page links to the Blog instead.
- Search and tool calculations run without storing personal data. Recent search terms live in browser `localStorage` only.
- The legal pages are clear working drafts; jurisdiction-specific review is required before commercial launch.
