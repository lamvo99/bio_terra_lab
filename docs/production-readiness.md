# Production readiness

Date: 30 November 2026  
Decision: **NOT READY FOR PRODUCTION DEPLOYMENT** — code and automated gates pass, but the custom domain/DNS and production environment values are not verified.

This is not a deployment. No production release was performed as part of this task.

## 1. Release gates

| Gate | Result | Evidence |
|---|---|---|
| Production build | Pass | `npm run build` |
| Lint | Pass | `npm run lint` |
| TypeScript | Pass | `npm run typecheck` |
| Unit tests | Pass — 68 | `npm run test` |
| E2E | Pass — 36 passed, 10 project-design skips | Playwright |
| Accessibility | Pass — 0 axe violations, 18 route/theme runs | `npm run a11y:audit` |
| Lighthouse | 100/100/100 on 6 representative routes | Home, plants, plant detail, compatibility, blog, scapes |
| Route crawl | 169 sitemap URLs 200; search 200; intentional missing route 404 | Fetch crawl |
| Initial HTML | `<main>` before `<footer>`; no “Loading content” copy | HTML order check |
| Broken images | 0 persistent failures after retry across 133 image elements | Image crawl |
| Alt attributes | 0 images without `alt` | Image crawl |
| Responsive | No overflow at 320/360/390/768/1024/1440 px in audited families | Playwright overflow checks |
| Metadata | Canonicals/OG use configured HTTPS site URL; dynamic OG route | Metadata + `/api/og` |
| Secrets | No write token in client bundle; `.env.local` ignored | Build inspection / git status |
| Content migrations | Backups written before patches | `sanity-backups/*.json` |
| Domain/DNS | **Blocked** | Domain currently serves a parking page |
| Production env values | **Blocked** | Not visible from this workspace |

## 2. Environment requirements

Required in Vercel Production:

```env
NEXT_PUBLIC_SANITY_PROJECT_ID=ild69yhn
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2026-05-25
NEXT_PUBLIC_SITE_URL=https://<verified-custom-domain>
SANITY_REVALIDATE_SECRET=<new production secret>
# Optional for the public runtime; required only for seed/migration jobs.
# Do not expose this to the browser or reuse the local token.
SANITY_API_TOKEN=<server-only, migration scope only>
```

Optional:

```env
NEWSLETTER_PROVIDER_API_KEY=<provider key>
NEWSLETTER_LIST_ID=<list id>
```

If `NEXT_PUBLIC_SITE_URL` is omitted, the app falls back to `VERCEL_PROJECT_PRODUCTION_URL`. It refuses to use localhost when `VERCEL_ENV=production`.

Run:

```bash
npm run release:validate
```

Do not use `--allow-local` for a release.

## 3. Verified live state

- Local release candidate is committed on `main` but **not pushed** (see `git log -1`), so it has not triggered a Vercel deployment.
- Latest pushed commit: `55def4a`; the existing Vercel deployment therefore still serves the previous build.
- Current Vercel production URL: `https://bio-terra-lab.vercel.app`
- Latest deployed sitemap observed: `2026-11-29T05:56:49Z`, generated after the `55def4a` push.
- `https://bioterralab.com` and `https://www.bioterralab.com` currently return a 114-byte parking/lander document, not the application.
- Therefore the custom domain and its 301 redirect are **not active**.

## 4. External blockers and exact actions

1. **Attach the custom domain in Vercel**
   - Vercel → Project → Settings → Domains → add `bioterralab.com` and `www.bioterralab.com`.
   - Update the registrar DNS records exactly as Vercel instructs.
   - Set the apex as primary and redirect `www` to the apex (or the reverse, consistently).
2. **Set the production site URL**
   - Add `NEXT_PUBLIC_SITE_URL=https://bioterralab.com` in Vercel Production.
   - Redeploy and confirm canonical and `og:url` in the live HTML.
3. **Redirect `vercel.app` to the custom domain**
   - Add a Vercel redirect from `bio-terra-lab.vercel.app` to `https://bioterralab.com` (301) at the project/domain level.
   - Verify with `curl -I`.
4. **Production Sanity values**
   - Confirm project/dataset/API version and a server-only token exist only where seed/migration jobs run.
   - Create a new `SANITY_REVALIDATE_SECRET`; update the Sanity webhook to the production URL; verify 401 without secret and 200 with it.
5. **Preview protection**
   - The app sends `X-Robots-Tag: noindex, nofollow` when `VERCEL_ENV=preview`. Confirm the header on a live preview deployment.
6. **Search Console / Bing**
   - Submit `https://bioterralab.com/sitemap.xml` after the domain is live.
7. **Legal review**
   - Privacy, terms and affiliate disclosure remain plain-language drafts for the operating jurisdiction.
8. **Content/editorial**
   - 53 image-required records still lack a verified photograph.
   - Four Guide/Blog topic overlaps and one `mold`/`mould` body/title inconsistency need an editor decision.
   - No real named author has been supplied; no fake Person schema was created.

## 5. Why the decision is NOT READY

The application build is release-shaped, but the audit’s highest-severity production issue — the custom domain and canonical origin — is still external to the codebase. Shipping now would leave the public brand domain on a parking page and would make the Vercel URL the only working origin. That is a release blocker, not a code defect.

Additional release concern: after upgrading Next.js from `15.5.22` to the patched `15.5.29`, adding a `sharp@0.35.6` override and upgrading direct `zod` to `4.6.7`, `npm audit --omit=dev` reports **29 transitive advisories**: 18 moderate, 10 high and 1 critical. The full tree including development dependencies reports 32 (19 moderate, 10 high, 3 critical). The single critical advisory is `decompress`, reached through `sanity@3 → @sanity/cli`; it is an archive-extraction utility used by Studio/CLI tooling, not by a public request handler or the public browser bundle. The high `postcss` advisory is inside Next.js’s nested dependency; fixing it requires a Next 16 major upgrade. The remaining high packages are Sanity Studio/CLI tooling (`@architect/*`, `@sanity/cli`, `@sanity/codegen`, `@sanity/runtime-cli`, `adm-zip`, `glob`, `zod`). A Studio major upgrade is required to clear them; `npm audit fix --force` proposes `sanity@6` and must not be applied without a dedicated upgrade branch and Studio validation.

The public runtime uses anonymous Sanity reads and does not need `SANITY_API_TOKEN`. Do not add a write token to the public runtime merely because the Studio dependency tree has advisories.

Once items 1–4 are completed and `npm run release:validate` passes without `--allow-local`, and the dependency advisory set is triaged, the codebase can be re-evaluated for **READY FOR PRODUCTION DEPLOYMENT**.
