# Deployment

Target: Vercel. This document describes what is prepared in the repository and what must be done manually. No production deployment has been performed by the build process.

## 1. Prerequisites

- A Vercel account with access to the repository.
- Authorisation to deploy to the chosen domain.
- Sanity project access (project `ild69yhn`, dataset `production`).
- The production domain, `https://www.bioterralab.space` (apex redirects to `www`).

## 2. Vercel project

1. Import the repository into Vercel.
2. Framework preset: **Next.js**.
3. Install command: `npm ci`.
4. Build command: `npm run build`.
5. Output: default (`.next`).
6. Node.js version: **22.x**.

## 3. Environment variables

Add these in Vercel → Project → Settings → Environment Variables for Production (and Preview where useful):

| Name | Scope | Notes |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Public | `ild69yhn` |
| `NEXT_PUBLIC_SANITY_DATASET` | Public | `production` |
| `NEXT_PUBLIC_SANITY_API_VERSION` | Public | `2026-05-25` |
| `NEXT_PUBLIC_SITE_URL` | Public | `https://www.bioterralab.space` |
| `SANITY_API_TOKEN` | Server only | Write-capable token, only if server writes are needed |
| `SANITY_REVALIDATE_SECRET` | Server only | New random value for production |
| `NEWSLETTER_PROVIDER_API_KEY` | Server only | Optional; leave unset to keep signup disabled |
| `NEWSLETTER_LIST_ID` | Server only | Optional |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Public | Optional Search Console meta tag |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Public | Optional Bing meta tag |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Public | Optional; enables cookieless aggregate analytics |
| `NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL` | Public | Optional self-hosted Plausible script |

Do not reuse the local development token or secret in production. Generate a fresh revalidation secret, for example:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 4. Sanity CORS

In Sanity project settings → API → CORS origins, add:

- `https://www.bioterralab.space`
- `https://bioterralab.space` (apex redirects to `www`)
- Vercel preview URLs if Studio should work on previews

Allow credentials only if you use authenticated Studio requests from those origins. The public site only needs read access.

For this project the three origins above plus `http://localhost:3000` were added through the Sanity Management API during setup. Verify them in the dashboard before deploying.

## 5. Domain

1. Add the domain in Vercel → Domains.
2. Point DNS as instructed by Vercel (A / CNAME records).
3. Set the preferred domain (apex or `www`) and redirect the other.
4. Update `NEXT_PUBLIC_SITE_URL` to the final origin and redeploy.
5. Confirm `https://<domain>/sitemap.xml` and `https://<domain>/robots.txt` resolve.

Do not assume the domain is owned or available. Confirm before configuring DNS.

## 6. Revalidation webhook

Sanity → API → Webhooks → Create webhook:

- Name: `BioTerraLab revalidate`
- URL: `https://<domain>/api/revalidate`
- Dataset: `production`
- Trigger: create, update, delete
- Filter: `_type in ["plant","material","substrate","terrariumType","scape","problem","guide","article","glossaryTerm","indoorGreenSpace","tool","siteSettings"]`
- Projection: `{_type, "slug": slug}`
- HTTP method: POST
- HTTP header: `x-bioterralab-secret: <SANITY_REVALIDATE_SECRET>`

The endpoint returns 401 without the correct secret and 400 for unsupported types. It revalidates only the affected cache tags and paths.

## 7. Sanity Studio access

The Studio is served at `/studio` from the same deployment and uses Sanity's native multi-workspace setup. `/studio` redirects to the default Production workspace at `/studio/production`; the Life Explorer workspace is at `/studio/life-explorer` and uses dataset `life_explorer` in the same `ild69yhn` project. Users sign in with Sanity accounts and can switch workspaces in the Studio. Manage members and roles in Sanity project settings; there is no separate Studio password.

## 8. Post-deploy verification

- [ ] Homepage, plant listing, plant detail and one tool load.
- [ ] `/studio` redirects to `/studio/production`, loads and signs in.
- [ ] `/studio/life-explorer` loads the Life Explorer workspace with dataset `life_explorer`.
- [ ] `/sitemap.xml` contains detail URLs.
- [ ] `/robots.txt` disallows `/studio` and `/api/`.
- [ ] 404 returns the custom page.
- [ ] Search dialog returns results.
- [ ] Revalidation webhook returns 200 for a small content edit.
- [ ] Mobile layout at 360 px has no horizontal overflow.
- [ ] No secret appears in the client bundle (`grep` the build output for the token prefix).

## 9. Search Console

1. Verify the domain (DNS or HTML meta tag).
2. Submit `https://<domain>/sitemap.xml`.
3. Check a sample of canonical URLs.
4. Request indexing for the homepage and a few key records.
5. Monitor 404s and redirects after the first crawl.

## 10. Not done automatically

- DNS changes.
- Vercel project creation or deployment.
- Sanity production webhook creation.
- Domain purchase or verification.
- Search Console ownership verification.
- Legal review of privacy/terms for the operating jurisdiction.
