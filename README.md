# BioTerraLab

A knowledge platform and working toolset for terrariums, paludariums, mossariums and indoor green worlds.

- **Framework:** Next.js 15 App Router (React 19, TypeScript strict)
- **CMS:** Sanity Studio embedded at `/studio`
- **Styling:** Tailwind CSS 4 with CSS-variable design tokens
- **Tests:** Vitest (unit) and Playwright (E2E)
- **Deployment target:** Vercel

The site is built as a real product: every calculator runs a tested formula, every database page is populated from Sanity, and technical claims carry a visible editorial confidence level.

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
```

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
| Ecosystem types | 8 |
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

## 6. Build and start

```bash
npm run build
npm run start
```

## 7. Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the Vercel checklist, environment variables, domain setup, revalidation webhook and Search Console steps.

## 8. Photography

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
  features/
    plants/          plant directory
    tools/           calculation modules + tool UIs
  lib/
    content/         routes, portable text helpers
    sanity/          cached fetch wrapper + cache tags
    seo/             metadata helpers
    utils/           formatting, slugs
    validation/      Zod schemas
  types/             GROQ result types
sanity/
  schemaTypes/       modular document + object schemas
  lib/               clients, image builder, GROQ queries
  structure.ts       custom Studio desk structure
scripts/sanity/      seed data, seed runner, integrity validation
tests/unit/          Vitest tests
tests/e2e/           Playwright tests
```

## Imagery

BioTerraLab does not use generated illustrations as content photography. Records are illustrated with licensed photographs stored in Sanity, served through the Sanity image CDN. If a record has no verified photograph, the UI shows a clearly labelled deep-forest “No verified photograph” plate on cards and an explicit note on detail pages — never a fake photograph.

Sources, licences, creators and rights status are stored in the CMS. The import pipeline only accepts CC0, public domain, CC BY and CC BY-SA material and never hotlinks an external image. See [`docs/IMAGES.md`](docs/IMAGES.md) and the generated coverage report at [`docs/image-audit-report.md`](docs/image-audit-report.md).

```bash
npm run images:import:dry
npm run images:import
npm run images:audit
```

Scapes and problem entries are deliberately left without generic stock photography: a generic terrarium photo would misrepresent a specific build or a specific symptom. Indoor concepts receive a representative interior photograph only when the source clearly depicts that setting. Unresolved records are listed in the audit report until original or correctly matched photography is supplied.

## Notes and limitations

- No analytics or advertising script is configured. Newsletter signup is disabled until a real provider is connected.
- Search and tool calculations run without storing personal data. Recent search terms live in browser `localStorage` only.
- The legal pages are clear working drafts; jurisdiction-specific review is required before commercial launch.
