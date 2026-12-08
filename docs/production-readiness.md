# Production readiness

Date: 30 November 2026  
Decision: **NOT READY FOR PRODUCTION DEPLOYMENT** — the `https://www.bioterralab.space` host is live, but production environment values, the legacy `vercel.app` redirect and the dependency-risk decision are not verified.

This is not a deployment. No production release was performed as part of this task.

## 1. Release gates

| Gate | Result | Evidence |
|---|---|---|
| Production build | Pass | `npm run build` |
| Lint | Pass | `npm run lint` |
| TypeScript | Pass | `npm run typecheck` |
| Unit tests | Pass — 90 | `npm run test` |
| E2E | Pass — 87 passed, 43 project-design skips | Playwright |
| Accessibility | Pass — 0 axe violations, 20 route/theme runs | `npm run a11y:audit` |
| Lighthouse | 100/100/100 on 6 representative routes | Home, plants, plant detail, compatibility, blog, scapes |
| Route crawl | 201 sitemap URLs 200; search 200; intentional missing route 404 | Fetch crawl |
| Initial HTML | `<main>` before `<footer>`; no “Loading content” copy | HTML order check |
| Broken images | 0 persistent failures after retry across 133 image elements | Image crawl |
| Alt attributes | 0 images without `alt` | Image crawl |
| Responsive | No overflow at 320/360/390/768/1024/1440 px in audited families | Playwright overflow checks |
| Metadata | Canonicals/OG use configured HTTPS site URL; dynamic OG route | Metadata + `/api/og` |
| Secrets | No write token in client bundle; `.env.local` ignored | Build inspection / git status |
| Content migrations | Backups written before patches | `sanity-backups/*.json` |
| Domain/DNS | **Active** | `https://www.bioterralab.space` serves 200; apex 308 to `www`; `.com` remains parked/unused |
| Production env values | **Blocked** | Not visible from this workspace |

## 2. Environment requirements

Required in Vercel Production:

```env
NEXT_PUBLIC_SANITY_PROJECT_ID=ild69yhn
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2026-05-25
NEXT_PUBLIC_SITE_URL=https://www.bioterralab.space
SANITY_REVALIDATE_SECRET=<new production secret>
# Optional for the public runtime; required only for seed/migration jobs.
# Do not expose this to the browser or reuse the local token.
SANITY_API_TOKEN=<server-only, migration scope only>
```

Optional:

```env
NEWSLETTER_PROVIDER_API_KEY=<provider key>
NEWSLETTER_LIST_ID=<list id>
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<search-console-token>
NEXT_PUBLIC_BING_SITE_VERIFICATION=<bing-token>
NEXT_PUBLIC_PLAUSIBLE_DOMAIN=<domain>
```

If `NEXT_PUBLIC_SITE_URL` is omitted, the app falls back to `VERCEL_PROJECT_PRODUCTION_URL`. It refuses to use localhost when `VERCEL_ENV=production`.

Run:

```bash
npm run release:validate
```

Do not use `--allow-local` for a release.

## 3. Verified live state

- Canonical host: `https://www.bioterralab.space` (verified 200, Next.js application).
- The apex `https://bioterralab.space` returns a 308 permanent redirect to `https://www.bioterralab.space`.
- `https://bioterralab.com` remains a parked/lander domain and is **not** the canonical host.
- Local release work is committed on `main` but not pushed, so the live `.space` deployment may serve an older build until an authorised push.
- The previous Vercel URL `https://bio-terra-lab.vercel.app` still exists; confirm whether it redirects to the `.space` host before release.

## 4. External blockers and exact actions

1. **Keep the custom domain attached**
   - Vercel → Project → Settings → Domains must keep `bioterralab.space` and `www.bioterralab.space` attached.
   - Keep the apex → `www` 308 redirect and confirm HTTPS.
   - The older `bioterralab.com` remains parked; do not use it as the canonical host.
2. **Set the production site URL**
   - Add `NEXT_PUBLIC_SITE_URL=https://www.bioterralab.space` in Vercel Production.
   - Redeploy and confirm canonical and `og:url` in the live HTML.
3. **Redirect the old `vercel.app` host**
   - Add a Vercel redirect from `bio-terra-lab.vercel.app` to `https://www.bioterralab.space` (301) at the project/domain level.
   - Verify with `curl -I`.
4. **Production Sanity values**
   - Confirm project/dataset/API version and a server-only token exist only where seed/migration jobs run.
   - Create a new `SANITY_REVALIDATE_SECRET`; update the Sanity webhook to the production URL; verify 401 without secret and 200 with it.
5. **Preview protection**
   - The app sends `X-Robots-Tag: noindex, nofollow` when `VERCEL_ENV=preview`. Confirm the header on a live preview deployment.
6. **Search Console / Bing / analytics**
   - Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and `NEXT_PUBLIC_BING_SITE_VERIFICATION` in Vercel Production.
   - Set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` if aggregate analytics is approved.
   - Submit `https://www.bioterralab.space/sitemap.xml` and `https://www.bioterralab.space/feed.xml`.
7. **Legal review**
   - Privacy, terms and affiliate disclosure remain plain-language drafts for the operating jurisdiction.
8. **Content/editorial**
   - 53 image-required records still lack a verified photograph.
   - Four Guide/Blog topic overlaps and one `mold`/`mould` body/title inconsistency need an editor decision.
   - No real named author has been supplied; no fake Person schema was created.

## 5. Why the decision is NOT READY

The canonical host `https://www.bioterralab.space` is live and the apex redirects to it, so the earlier parking-domain blocker is resolved for `.space`. The release is still held because the production environment values and the legacy `bio-terra-lab.vercel.app` redirect are unverified, and the dependency advisory set still needs an owner decision. The parked `bioterralab.com` domain must not be used as canonical.

Additional release concern: after upgrading Next.js from `15.5.22` to the patched `15.5.29`, adding a `sharp@0.35.6` override and upgrading direct `zod` to `4.6.7`, `npm audit --omit=dev` reports **29 transitive advisories**: 18 moderate, 10 high and 1 critical. The full tree including development dependencies reports 32 (19 moderate, 10 high, 3 critical). The single critical advisory is `decompress`, reached through `sanity@3 → @sanity/cli`; it is an archive-extraction utility used by Studio/CLI tooling, not by a public request handler or the public browser bundle. The high `postcss` advisory is inside Next.js’s nested dependency; fixing it requires a Next 16 major upgrade. The remaining high packages are Sanity Studio/CLI tooling (`@architect/*`, `@sanity/cli`, `@sanity/codegen`, `@sanity/runtime-cli`, `adm-zip`, `glob`, `zod`). A Studio major upgrade is required to clear them; `npm audit fix --force` proposes `sanity@6` and must not be applied without a dedicated upgrade branch and Studio validation.

The public runtime uses anonymous Sanity reads and does not need `SANITY_API_TOKEN`. Do not add a write token to the public runtime merely because the Studio dependency tree has advisories.

Once items 1–4 are completed and `npm run release:validate` passes without `--allow-local`, and the dependency advisory set is triaged, the codebase can be re-evaluated for **READY FOR PRODUCTION DEPLOYMENT**.
