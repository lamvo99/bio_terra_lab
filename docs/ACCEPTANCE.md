# Acceptance status

Verified against the running production build on 28 November 2026. Anything marked **manual** requires the project owner.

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
- [x] 169 discovered internal URLs return 200 (crawl from the homepage and sitemap)
- [x] Lighthouse on the homepage: Accessibility 100, Best Practices 100, SEO 100
- [x] No horizontal overflow at 1440 px, 768 px and 390 px on audited pages
- [x] No console errors on main pages (Studio emits none after CORS configuration)
- [x] Build output has no client-side secrets
- [x] Image overhaul: 72 content covers + 12 gallery + 1 hero in use; 0 metadata issues; 58.1% coverage of image-required records (see `docs/VISUAL_REPORT.md`)
- [x] Visual overhaul report: `docs/VISUAL_REPORT.md`; image audit: `docs/image-audit-report.md`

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

- Images are generated SVG botanical illustrations until licensed photography is uploaded to Sanity.
- Search is GROQ match-based, not semantic.
- Compatibility scoring is heuristic and labelled as such.
- Newsletter signup is intentionally disabled because no provider is connected.
- The local `SANITY_API_TOKEN` and webhook secret must not be reused in production.
