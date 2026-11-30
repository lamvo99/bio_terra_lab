# Release blockers and external actions

Date: 30 November 2026  
Branch: `main`  
Local release candidate: see `git log -1` (not pushed)  
Remote `origin/main`: `55def4a`  
Deployment: **none performed**

## 1. Custom domain and DNS — ACTIVE ON `.space`, `.com` PARKED

Observed on 30 November 2026:

| Host | DNS | Response |
|---|---|---|
| `www.bioterralab.space` | CNAME `ff2cefc7ffcc6f85.vercel-dns-017.com` | 200, Next.js application |
| `bioterralab.space` | A `216.198.79.1` | 308 permanent redirect to `https://www.bioterralab.space/` |
| `bioterralab.com` | NS `ns1.afternic.com`, `ns2.afternic.com`; A `13.248.169.48`, `76.223.54.146` | 200, 114-byte parking/lander document |
| `www.bioterralab.com` | A `13.248.169.48`, `76.223.54.146` | 200, 114-byte parking/lander document |
| `bio-terra-lab.vercel.app` | Vercel anycast A records | 200, Next.js application |

The `.space` domain is the production canonical. The `.com` domain is still a parked/for-sale domain and must not be used. No Vercel CLI, `.vercel/project.json` or dashboard access is available in this workspace.

### Exact owner actions

1. Keep `bioterralab.space` and `www.bioterralab.space` attached to the Vercel project.
2. Keep the apex → `www` 308 redirect; do not reverse it without a redirect update.
3. Redirect `bio-terra-lab.vercel.app` to `https://www.bioterralab.space` with a single 301 hop.
4. Wait for DNS propagation and Vercel-issued HTTPS, then verify:
   - `curl -I https://www.bioterralab.space` → 200 + `/`
   - `curl -I https://bioterralab.space` → 308 to the `www` host
   - `curl -I https://bio-terra-lab.vercel.app` → 301/308 to `https://www.bioterralab.space`
   - no redirect loop
   - deep routes such as `/plants/ficus-pumila` and `/terrarium-types/closed-tropical` resolve.
5. Set `NEXT_PUBLIC_SITE_URL=https://www.bioterralab.space` in Vercel Production and redeploy.
6. Leave `bioterralab.com` parked unless the owner explicitly buys/attaches it; it is not part of this release.

## 2. Production environment — BLOCKED (owner action)

The local release validator passes against the Vercel URL, but Vercel Production scopes cannot be inspected from this workspace.

Required Production values:

```env
NEXT_PUBLIC_SANITY_PROJECT_ID=ild69yhn
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2026-05-25
NEXT_PUBLIC_SITE_URL=https://www.bioterralab.space
SANITY_REVALIDATE_SECRET=<new production-only secret>
```

- `SANITY_API_TOKEN` is **not required by the public runtime**; it is only needed for seed/migration jobs. Do not expose it to the browser.
- Do not reuse the local token or local webhook secret in production.
- Set the Sanity webhook to `https://<canonical-domain>/api/revalidate` with the production secret.
- Verify 401 without the secret and 200 with it.
- Confirm the Vercel Preview scope sends `X-Robots-Tag: noindex, nofollow`.
- Run `npm run release:validate` in the production environment; it must pass without `--allow-local`.

No secret values are printed or committed by this audit.

## 3. Dependency security — PARTIAL / OWNER RISK ACCEPTANCE

Changes made in this pass:

- Next.js `15.5.22` → `15.5.29` (removes the critical unauthenticated RCE advisory on Windows-hosted Next servers).
- `sharp` override to `0.35.6` (removes the libvips/sharp high advisories).
- Direct `zod` `3.25.76` → `4.6.7`; validation schema adjusted and re-tested.
- `next-sanity` and `sanity` remain on the 3.x/9.x line because a Sanity 6 + Next 16 upgrade is a major Studio/Next migration.

Current `npm audit --omit=dev` result: **29 advisories — 18 moderate, 10 high, 1 critical.** The full tree including dev reports 32 (19 moderate, 10 high, 3 critical).

| Advisory | Severity | Reachability | Status / mitigation |
|---|---|---|---|
| `decompress` (Zip Slip/archive extraction) | Critical | `sanity@3 → @sanity/cli`; Studio/CLI archive tooling, not a public request handler | Requires Sanity 6 major upgrade; document/accept for Studio-only tooling |
| `@architect/*`, `@sanity/runtime-cli`, `@sanity/cli` | High | Studio/CLI toolchain | Sanity 6 major upgrade required |
| `adm-zip`, `glob` | High | Studio/CLI archive/glob tooling | Sanity 6 major upgrade required |
| `postcss` | High | Nested inside Next 15; CSS inputs are repository-authored, not user-supplied | Next 16 major upgrade required |
| `zod` (transitive under `@sanity/codegen`) | High | Studio codegen; direct runtime zod is 4.6.7 | Sanity 6 major upgrade required |
| 18 moderate Sanity UI/preview/uuid/i18next/prism advisories | Moderate | Studio/editor tooling | Sanity 6 major upgrade required |

`npm audit fix --force` proposes `sanity@6` and Next 16 upgrades and was **not** run. A production sign-off requires either:

1. a separately validated Sanity 6 + Next 16 upgrade, or
2. explicit owner acceptance that the remaining advisories are Studio/CLI-only and not exposed by the public runtime.

## 4. Image records — PARTIAL

- 73 licensed covers / 126 image-required records = **57.9%**.
- **53 records remain unresolved**, represented by labelled data-driven diagrams:
  - botanical plates for plants,
  - climate diagrams for ecosystems,
  - strata cross-sections for scapes,
  - room-placement diagrams for indoor concepts,
  - component-texture strips for substrates.
- No generic stock or AI photograph is used as a specific species, symptom or build.
- 19 weak alt values were regenerated; every image has an `alt` attribute, 0 metadata issues.
- Latest report: `docs/image-audit-report.md`.

Do not claim 100% photographic coverage; diagrams are not photographs.

## 5. Editorial decisions — RESOLVED / DOCUMENTED

- Four Guide/Blog pairs are **differentiated**, not merged:
  - Guides remain the procedural, step-by-step canonical pages.
  - Blog articles remain contextual essays with their own internal cross-links.
  - No URLs were retired and no 301s were needed.
- UI spelling is standardised to UK **mould**; the article title was changed to “Preventing Mould in a Terrarium” while preserving its `/blog/preventing-mold` URL.
- No real named author is available. The byline remains a truthful organisational attribution (“BioTerraLab Editorial Team”); no fake Person schema, credentials or dates were created.

## 6. Release gate status

| Blocker | Status |
|---|---|
| Custom domain/DNS/301 | **Active on `.space`** — legacy `vercel.app` redirect still owner-checked; `.com` remains parked and unused |
| Production env/Vercel scopes | **Owner-blocked** |
| Dependency critical/high review | **Partial** — Studio/CLI risk acceptance or major upgrade |
| Image coverage | **Partial** — 73/126, 53 unresolved, diagrams not photos |
| Editorial duplicates/spelling/author | **Resolved/documented** |
| Code, build, tests, a11y, responsive | **Pass** |
| Push/deploy | **Not performed** |

Release decision remains **NOT READY** until the production environment, the legacy `vercel.app` redirect and the dependency-risk decision are confirmed by the owner. The `.space` canonical host itself is live.
