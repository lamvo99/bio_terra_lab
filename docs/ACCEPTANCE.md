# Acceptance status

Verified against the running production build on 29 November 2026. Anything marked **manual** requires the project owner.

## Project

- [x] Next.js App Router project with TypeScript strict
- [x] Dependencies pinned, `package-lock.json` present
- [x] `README.md`, `.env.example`, `docs/*`
- [x] `.env.local` created and ignored by Git
- [x] `npm ci`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` all pass

## Sanity

- [x] Project `ild69yhn`, dataset `production`, API version `2026-05-25`
- [x] Schema extracted successfully (`sanity schema extract`)
- [x] Studio served at `/studio`; Sanity login screen loads
- [x] CORS origins created for `http://localhost:3000`, `https://bioterralab.com`, `https://www.bioterralab.com`
- [x] Seed script is idempotent (second run: 195 updated, 0 created)
- [x] 195 documents, 147 published, no duplicate slugs, no broken references
- [x] Write token is server-only; not present in `.next/static`
- [x] Revalidation endpoint returns 401 without the secret and 200 with it

## Website

- [x] Homepage, navigation, mobile menu
- [x] Search dialog + `/search` + `/api/search`
- [x] Plant database, moss, ferns, filters, pagination
- [x] Materials and substrate recipes
- [x] Ecosystem types
- [x] Guides and blog with Portable Text, TOC and sources
- [x] Scape library and detail pages
- [x] Troubleshooting entries
- [x] Glossary
- [x] Indoor green spaces and room planner
- [x] Six calculators plus the scape builder
- [x] Legal pages: privacy, terms, editorial policy, affiliate disclosure, contact
- [x] 404, error boundary, loading skeleton
- [x] Sitemap (167 URLs) and robots.txt
- [x] JSON-LD for organization, website, breadcrumbs and articles

## Quality

- [x] 62 unit tests pass
- [x] 28 E2E checks pass (2 project-specific skips by design)
- [x] 169 URLs checked: 167 sitemap pages plus search return 200; the intentional missing route returns 404
- [x] No broken images and no missing `alt` attributes after scrolling all 169 URLs
- [x] Lighthouse: Accessibility 100, Best Practices 100, SEO 100 on the homepage, plant directory, journal, materials library and scape library
- [x] No horizontal overflow at 1440, 1024, 768, 390 and 360 px across 21 representative routes (105 checks), including the open mobile filter panel
- [x] No unexpected console errors across the crawled routes
- [x] Build output has no client-side secrets
- [x] Image overhaul: 74 content covers + 12 gallery + 1 hero in use; 0 metadata issues; 59.7% coverage of image-required records (see `docs/VISUAL_REPORT.md`)
- [x] UI/UX audit and implemented design system: `docs/ui-ux-audit.md`, `docs/design-system.md`

## Production

- [x] Vercel build command and environment list documented
- [x] Domain, webhook, Search Console steps documented
- [x] Production deployment status: **not deployed**
- [ ] **Manual:** create/import the Vercel project and deploy
- [ ] **Manual:** set production env values, including a new `SANITY_REVALIDATE_SECRET`
- [ ] **Manual:** point DNS and confirm domain ownership
- [ ] **Manual:** create the Sanity webhook with the production secret
- [ ] **Manual:** submit the sitemap in Search Console
- [ ] **Manual:** legal review of privacy/terms for the operating jurisdiction

## Known limitations

- Images are real, licensed Wikimedia Commons photographs where a verified subject match exists; 50 records remain explicitly unphotographed rather than using generic stock.
- Search is GROQ match-based, not semantic.
- Compatibility scoring is heuristic and labelled as such.
- Newsletter signup is intentionally disabled because no provider is connected.
- The local `SANITY_API_TOKEN` and webhook secret must not be reused in production.
