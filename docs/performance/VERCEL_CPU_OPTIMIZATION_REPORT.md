# BioTerraLab — Vercel CPU Optimization Report

> **Post-approval production release update (28 Dec 2026):** After local/Preview validation below, the owner explicitly approved merging to `main` and pushing to deploy. `perf/vercel-cpu-optimization` was fast-forward merged into `main` (`bfd960f`) and pushed; Vercel production deployment `dpl_3STJm5zewmQRHgErCSanoYZ558yQ` from `bfd960f` became READY. Live production verification: converted listing/tool pages and tested `/terrarium-types/[slug]` pages are 200 `PRERENDER`/`HIT` with public ISR cache headers; `/feed.xml` and `/sitemap.xml` are `PRERENDER`; `/api/search` MISS→HIT; `/search` and `/plants/compare` remain dynamic MISS + `private, no-store`; canonicals/titles/JSON-LD/meta robots verified with no Preview `noindex` header. Statements below about “production unchanged” describe the audit/pre-approval phase before this authorized release.

**Date:** 28 December 2026  
**Repository:** `F:\TerraLab\bio_terra_lab`  
**Branch:** `perf/vercel-cpu-optimization` (from `main` at `75fec81`)  
**Audit companion:** [`VERCEL_RESOURCE_AUDIT.md`](./VERCEL_RESOURCE_AUDIT.md)  
**Consolidated overview (shared docs):** `F:\Application\utility_platform\docs\performance\VERCEL_MULTI_WEBSITE_RESOURCE_OVERVIEW.md`  
**Production:** `https://www.bioterralab.space` (unchanged; no production deployment performed)

## 1. Executive summary

BioTerraLab's verified 30-day Vercel usage is healthy (1.13345 h / 4 h Fluid Active CPU, 28.34%; 1.01 GB / 10 GB Fast Origin Transfer; 56,492 / 1,000,000 CDN requests; 17,300 / 1,000,000 function invocations). This work is therefore a **measured baseline + preventive optimization**, not an incident mitigation.

The highest-value verified issue was structural: 13 public routes read `searchParams` on the server, which forced a dynamic Node render (`Cache-Control: private, no-cache, no-store`, `X-Vercel-Cache: MISS`) for clean and filtered URLs alike. In addition, all 181 prerendered routes used a 300-second ISR fallback, `/feed.xml` was dynamic, `/api/search` had no CDN cache header, and `/api/og` accepted unbounded `kind` input for a ~2 s `ImageResponse` render.

Implemented changes:

1. **Static/ISR listing hubs** for `/plants`, `/moss`, `/ferns`, `/materials`, `/guides`, `/problems`, `/blog`, `/scapes`, `/glossary`: filters, search and pagination run client-side from a static/ISR payload; canonical server HTML still contains the full clean listing.
2. **Prerendered ecosystem detail pages**: added `generateStaticParams` for all 10 `/terrarium-types/[slug]` pages, which production was rendering dynamically on every request (`MISS` + `private, no-store`).
3. **Static/ISR tool routes** for `/tools/substrate-calculator` and `/scapes/planner`: `?volume=`, `?plant=` and `?scape=` handoffs are resolved client-side after hydration.
4. **Sanity cache TTL** raised from 300 s to 3600 s with shared `"sanity"` tag invalidation plus `/sitemap.xml` and `/feed.xml` path revalidation in `/api/revalidate`.
5. **RSS feed** made a static ISR route (`revalidate = 3600`).
6. **API hardening/caching**: `/api/search` gains 300 s data cache, CDN `s-maxage=300` and bounded rate-limit map; `/api/og` normalizes and caps query text.

`/search` (noindex, robots-disallowed) and `/plants/compare` (noindex, per-id comparison state) remain dynamic intentionally. No content, canonical URL, robots rule, CMS record, dependency, DNS, plan or production deployment was changed.

## 2. Changes and rationale

### 2.1 Sanity caching and invalidation

| File | Change | Why |
| --- | --- | --- |
| `src/lib/sanity/fetch.ts` | Added `SANITY_REVALIDATE_SECONDS = 3600`; `sanityFetch` now uses it instead of `300` | Cuts the scheduled ISR fallback frequency 12x (from 288 to 24 potential refresh cycles per route per 30 days) while keeping tag-based instant invalidation on publish. |
| `src/app/api/revalidate/route.ts` | Calls `revalidateTag("sanity")` in addition to per-type tags; adds `revalidatePath("/sitemap.xml")` and `revalidatePath("/feed.xml")` | Every `sanityFetch` query carries the shared `"sanity"` tag. Clearing it keeps cross-referenced pages and the sitemap/feed fresh on publish without relying on a 300 s TTL; per-type tags/paths remain for targeted invalidation. |

**Dependency/assumption:** Sanity's publish webhook must keep calling `/api/revalidate` with the configured secret. If the webhook fails or is not configured, content can be stale for up to 3600 s instead of 300 s. The webhook already existed before this change; no webhook configuration or secret was modified.

### 2.2 Static listing hubs with client-side URL state

New shared helpers:

- `src/lib/listing-query.ts` — `useListingQuery(basePath)` reads URL filters after mount, listens to `popstate`, and updates the URL via `history.pushState`/`replaceState` without an RSC/server request; also exports `matchesSearch`, `cleanListingValues`, `withoutPage`.
- `src/components/filters/listing-search-form.tsx` — client search input for native GET form pages; keeps the input synchronized with `?q=` after navigation while the form submit remains a normal browser GET to the static page.
- `src/components/filters/directory-filters.tsx` — optional `onChange` callback so listings can update local state + URL instead of calling `router.push` (existing router behavior preserved as fallback).
- `src/components/ui/navigation.tsx` — optional `onPageChange` callback on `Pagination`; links remain real `<a href>` targets for open-in-new-tab/no-JS, with normal clicks intercepted for client-side pagination.

Converted routes:

| Route(s) | Server change | Client view |
| --- | --- | --- |
| `/plants`, `/moss`, `/ferns` | `sanity/lib/queries.ts`: new `plantDirectoryQuery` (full published set with filter/sort fields); `src/features/plants/plant-directory.tsx` is now a lean server wrapper that fetches once and emits default ItemList JSON-LD | `src/features/plants/plant-directory-client.tsx`: group/difficulty/light/humidity/pet-safety/text filters, sorting, 12-per-page pagination, quick-filter chips |
| `/materials` | Page fetches all published materials with `{type: null, ecosystem: null, q: null}`; removed `searchParams` | `materials-client.tsx`; `materialCardProjection` now includes `description` for the same text search |
| `/guides` | Page fetches all guides; keeps the static onboarding block and full ItemList JSON-LD | `guides-client.tsx`: difficulty + title/summary search |
| `/problems` | Page fetches all problems; static `ListingSearchForm` | `problems-client.tsx`: title/summary search |
| `/glossary` | Page fetches all terms; static `ListingSearchForm` | `glossary-client.tsx`: term/summary/alsoKnownAs search + A–Z grouping |
| `/blog` | Page fetches all articles + categories; full ItemList JSON-LD | `blog-client.tsx`: category tabs, featured first article, category filtering |
| `/scapes` | Page fetches all design plans + ecosystem types | `scapes-client.tsx`: ecosystem/difficulty/text filtering |

Each converted page exports `revalidate = 3600`. On the server the canonical HTML is the default unfiltered view (same canonical URL and JSON-LD strategy as before), so crawlers see the same content; share/filter query parameters apply after hydration. Filter changes no longer invoke a server function.

**Behavior/SEO notes:**

- Clean URLs, canonical URLs, titles, descriptions, `robots` metadata and sitemap entries are unchanged.
- Filtered URLs remain canonical to their clean hub URL (same as before); no new redirects, no noindex change, no crawler blocking.
- Sharing a filtered URL still works after hydration; browser Back/Forward restores filter state.
- Text filtering uses case-insensitive substring matching across the same fields previously searched in GROQ. It is intentionally slightly more permissive than GROQ `match` tokenization for scientific/common names, while preserving the user-visible filter semantics.
- The search forms on `/problems` and `/glossary` remain ordinary GET forms; with JavaScript disabled the page still renders the full static list.
- Default ItemList JSON-LD is now generated from the full clean collection (previously it reflected the filtered/page result), matching the canonical static view.

### 2.2b Static ecosystem detail pages

| File | Change | Why |
| --- | --- | --- |
| `src/app/(site)/terrarium-types/[slug]/page.tsx` | Added `generateStaticParams` using the existing `slugsByTypeQuery` for document type `terrariumType` | The route had no generated params, so all 10 ecosystem detail pages (linked from `/terrarium-types`, guides and scapes) were dynamic SSR (`X-Vercel-Cache: MISS`, `private, no-store`) on production. They are now prerendered static/ISR with the shared 3600 s fallback and tag invalidation. |

### 2.3 Shareable tool URLs moved client-side

| Route | Change | Why / preservation |
| --- | --- | --- |
| `/tools/substrate-calculator` | Removed `searchParams` from page (now static ISR, `revalidate = 3600`); `SubstrateCalculator` reads `?volume=` in a mount effect, validates/normalizes it (>0, 2 decimal places), applies the same prefill message and reset value | Previously every visit and every share link ran a full dynamic server render. The volume calculator → substrate calculator handoff and prefill message are preserved. |
| `/scapes/planner` | Removed `searchParams` and the extra `plantPresetQuery` from the page (now static ISR, `revalidate = 3600`); `ScapeLayoutPlanner` resolves `?plant=`/`?scape=` from `window.location.search` during its existing mount effect and builds the same preset plan (plant preset is derived from the already-loaded planner plant list) | Previously every planner visit did a dynamic render plus an extra Sanity query when `?plant=` was present. Plant detail → scape planner handoff and saved-layout behavior remain intact. |

### 2.4 RSS feed

| File | Change | Why |
| --- | --- | --- |
| `src/app/feed.xml/route.ts` | Added `export const revalidate = 3600` | Turns the route handler into a static ISR route. Live production had shown `X-Vercel-Cache: MISS` and `Cache-Control: public` with no lifetime. Content is regenerated hourly or immediately via `/api/revalidate` path invalidation. |

### 2.5 API routes

| File | Change | Why |
| --- | --- | --- |
| `src/app/api/search/route.ts` | Data-cache TTL 60 → 300 s; success responses send `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`; error responses send `no-store`; rate-limit map opportunistically removes expired entries when it exceeds 5,000 clients | Repeated identical queries are served by CDN/Data Cache instead of the function/Sanity; protects memory without adding Redis/queues/paid infrastructure. |
| `src/app/api/og/route.tsx` | `cleanText` strips control characters, collapses whitespace and caps title at 96 chars and `kind` at 32 chars | Prevents arbitrarily long/multiline query values from expanding Satori layout/CPU work. Existing cache headers retained. |

### 2.6 Explicitly not changed

- No middleware/proxy added (would add an execution layer to every matched request).
- No changes to `next.config.ts` headers, redirects, `htmlLimitedBots`, or image configuration.
- No changes to `/search` (noindex, robots-disallowed) or `/plants/compare` (noindex, per-id state).
- No changes to content, Sanity schemas, CMS data, dependencies, Vercel project settings, domains, or plan.
- No removal of `sanity/lib/client.ts` `maxRetries: 2` or the wrapper retry (resilience vs. retry-amplification tradeoff documented in the audit).

## 3. Verification

### 3.1 Commands and results

| Check | Result |
| --- | --- |
| Typecheck (`npm run typecheck`) | **Pass** (exit 0) on final source |
| Lint (`npm run lint`) | **Pass** (exit 0) on the final tree; final targeted `npx eslint src tests/unit/listing-query.test.ts` also **pass** (exit 0) |
| Unit tests (`npm test`) | **Pass** — final full run: **18 files / 154 tests passed** (exit 0), including `tests/unit/listing-query.test.ts` (3 tests) |
| Production build (`npm run build`) | **Pass** (exit 0). Final build: compile 80 s; `Generating static pages (212/212)`; route table marks listing hubs, tools, feed, sitemap, `/terrarium-types/[slug]` (10 paths) and all other content pages as Static/SSG with `1h` revalidate. Only `ƒ` Dynamic entries are `/api/newsletter`, `/api/og`, `/api/revalidate`, `/api/search`, `/plants/compare`, `/search`, `/studio/[[...tool]]` |
| Build manifest | Final `.next/prerender-manifest.json`: **205 static routes** (203 with `initialRevalidateSeconds: 3600`, 2 static `false`) and **10 dynamic route templates with `generateStaticParams`** (the 9 prior templates plus `/terrarium-types/[slug]` with 10 generated paths) |
| Local route probes | All 10 `/terrarium-types/*` URLs: HTTP 200, `x-nextjs-cache: HIT`, `Cache-Control: s-maxage=3600, stale-while-revalidate=31532400`, HTML `<h1>` present. All converted listing/tool URLs in the benchmark below: `HIT` + `s-maxage=3600` |
| Playwright E2E (full suite) | **87 passed, 43 skipped, 0 failed** (exit 0, 9.7 min, desktop + mobile, 1 worker) against the local production server of the first successful build (all main changes; before the final terrarium static tweak) |
| Playwright E2E (targeted after final build) | **8 passed, 2 skipped, 0 failed** (26.4 s): SEO hub titles, RSS feed, mobile filter disclosure, and both ecosystem-page tests on desktop + mobile against the final build |
| Preview deployment | See section 3.3 |
| Production | Not modified; no production deployment or traffic change |

#### 3.1.1 Unit-test note

Final full run on the final tree: `npm test` — **18 test files passed, 154 tests passed** (exit 0; 42.91 s local, `transform 7.04s, collect 45.64s, tests 2.06s`). This includes the new `tests/unit/listing-query.test.ts` (3 tests).

Earlier in the session, a full run under heavy concurrent machine load was terminated while collecting the last file (`studio-workspaces.test.ts`); its isolated rerun passed 4/4, and the final clean full run above supersedes that result.

### 3.2 Local route benchmark (baseline vs after)

Local production server (`next start -p 3021`), 3 sequential GETs per route, median wall-clock milliseconds. This measures local rendering/cache behaviour, **not** Vercel Fluid Active CPU. The "Before" column is the pre-change build served locally on the same workstation; "After" is the final build. Cache column is the local Next header (`HIT`/dynamic) and the `s-maxage`/Cache-Control seen on the response.

| Route | Before median | After median | After cache / Cache-Control | After bytes |
| --- | ---: | ---: | --- | ---: |
| `/` | 42.7 ms | 23 ms | HIT / s-maxage=3600 | 222,593 |
| `/plants` | 400.9 ms | 29.4 ms | HIT / s-maxage=3600 | 185,045 |
| `/plants?light=low` | 141.9 ms | 21.8 ms | HIT / s-maxage=3600 | 185,045 |
| `/moss` | 307.5 ms | 24.6 ms | HIT / s-maxage=3600 | 159,755 |
| `/ferns` | 241.1 ms | 18.4 ms | HIT / s-maxage=3600 | 142,995 |
| `/materials` | 787.3 ms | 20.9 ms | HIT / s-maxage=3600 | 125,391 |
| `/materials?type=drainage` | 279.2 ms | 16.3 ms | HIT / s-maxage=3600 | 125,391 |
| `/guides` | 731 ms | 13 ms | HIT / s-maxage=3600 | 104,208 |
| `/guides?difficulty=beginner` | 307.9 ms | 12.9 ms | HIT / s-maxage=3600 | 104,208 |
| `/problems` | 299 ms | 10.8 ms | HIT / s-maxage=3600 | 59,932 |
| `/problems?q=mould` | 221.8 ms | 13.8 ms | HIT / s-maxage=3600 | 59,932 |
| `/blog` | 712.5 ms | 21 ms | HIT / s-maxage=3600 | 237,056 |
| `/blog?category=guides` | 90.9 ms | 18.8 ms | HIT / s-maxage=3600 | 237,056 |
| `/scapes` | 409.3 ms | 12.1 ms | HIT / s-maxage=3600 | 195,594 |
| `/glossary` | 231.4 ms | 8.1 ms | HIT / s-maxage=3600 | 54,629 |
| `/glossary?q=moss` | 50.2 ms | 11.3 ms | HIT / s-maxage=3600 | 54,629 |
| `/tools/substrate-calculator` | 377.5 ms | 10.8 ms | HIT / s-maxage=3600 | 67,923 |
| `/tools/substrate-calculator?volume=10` | 226.2 ms | 13.8 ms | HIT / s-maxage=3600 | 67,923 |
| `/scapes/planner` | 225.7 ms | 14.8 ms | HIT / s-maxage=3600 | 143,876 |
| `/search?q=moss` | 476.5 ms | 136 ms | dynamic / private, no-store | 144,039 |
| `/plants/compare?ids=test` | 347 ms | 68.6 ms | dynamic / private, no-store | 40,713 |
| `/guides/build-closed-terrarium` | 1,148.8 ms | 16.7 ms | HIT / s-maxage=3600 | 173,782 |
| `/feed.xml` | 414.5 ms | 12.6 ms | HIT / s-maxage=3600 | 24,084 |
| `/sitemap.xml` | 532.3 ms | 7.6 ms | HIT / max-age=0, must-revalidate | 35,034 |
| `/api/og?title=Test&kind=record` | 1,639 ms | 849.6 ms | dynamic / s-maxage=86400 | 17,590 |

Key observations:

- Every converted route changed from a dynamic server render (`MISS`, `private, no-store`) to a local cache hit with `s-maxage=3600`; filter query variants return the same static payload, as intended.
- The 10 terrarium detail pages were verified separately after the final build: all returned 200 / HIT / `s-maxage=3600` with HTML `<h1>`.
- `/search` and `/plants/compare` remain dynamic by design.
- `/api/og` remains dynamic and CPU-heavy on cache miss (local median 850 ms; live baseline ≈2.0 s); the input caps are a protection, not a cure. Its production CDN header should be verified on Preview.
- Headers/canonicals checked locally for all converted routes: titles, self-canonical URLs, `index, follow` on clean pages, `noindex, nofollow` on `/search` and `/plants/compare`, JSON-LD blocks present. HTML body sizes decreased for most listing pages because the server no longer renders filtered-state markup.

### 3.3 Production / Preview

- **Production:** not deployed or modified; production remains on the previous build.
- **Preview:** **Preview deployment performed (not production):**

- Command: `vercel deploy --environment preview --yes --logs` from the working tree at the reviewed commit.
- Deployment: `dpl_BrwsmUrsCR7VhPRjQGPhPzUpaPZH` — `environment: preview`, `target: null` (not production), `readyState: READY`, `productionUrl: null`.
- URL: `https://bio-terra-scie32q3a-xing-zhuang.vercel.app` (Deployment Protection: Vercel Authentication).
- Remote build: completed in 144 s (2 min); 212/212 static pages generated; route table showed listing pages, `/feed.xml`, `/sitemap.xml`, `/tools/substrate-calculator` and `/terrarium-types/[slug]` as static/SSG with `1h` revalidate.
- Preview is protected by Vercel Authentication; verification used `vercel curl` (which required automatic protection bypass). **Side effect to disclose:** `vercel curl` automatically created a Deployment Protection Bypass for Automation secret on project `bio-terra-lab` to reach the Preview deployment. The secret was not printed or committed; the owner may revoke it in Vercel project settings if not wanted.

Preview probes (via `vercel curl`, response headers observed):

| Preview path | Status | `X-Vercel-Cache` | Effective `Cache-Control` | Notes |
| --- | ---: | --- | --- | --- |
| `/plants` | 200 | `PRERENDER` | `public, max-age=0, must-revalidate` | `X-Nextjs-Prerender: 1`; `X-Robots-Tag: noindex, nofollow` (preview header) |
| `/plants?light=low` | 200 | `HIT` | `public, max-age=0, must-revalidate` | Same static payload; no dynamic SSR |
| `/materials`, `/guides`, `/problems?q=mould`, `/glossary?q=moss`, `/tools/substrate-calculator?volume=10`, `/scapes/planner?plant=ficus-pumila` | 200 | `PRERENDER` | `public, max-age=0, must-revalidate` | Static/ISR confirmed on Vercel Preview; `X-Nextjs-Prerender: 1` |
| `/terrarium-types/bog` | 200 | `PRERENDER` | `public, max-age=0, must-revalidate` | Newly generated ecosystem page served static |
| `/feed.xml` | 200 | `PRERENDER` | `public, s-maxage=3600, stale-while-revalidate=86400` | RSS content verified (`<rss version="2.0">`, `<item>`) |
| `/sitemap.xml` | 200 | `PRERENDER` | `public, max-age=0, must-revalidate` | Contains `terrarium-types/bog` and `/plants` URLs |
| `/api/search?q=moss` | 200 | `MISS` then `HIT` (Age 30 s) | `public` (visible header; Vercel normalizes internal TTL) | CDN cached on repeated request; JSON results returned |
| `/search?q=moss` | 200 | `MISS` | `private, no-cache, no-store, max-age=0, must-revalidate` | Intentionally dynamic |
| `/plants/compare?ids=test` | 200 | `MISS` | `private, no-cache, no-store, max-age=0, must-revalidate` | Intentionally dynamic |
| `/api/revalidate` (GET) | 405 | `MISS` | `public, max-age=0, must-revalidate` | `Allow: POST` preserved |

Preview HTML markers verified for `/plants` (title, self-canonical `https://www.bioterralab.space/plants`, `ItemList` JSON-LD, “Filter the database”) and `/terrarium-types/bog` (title, self-canonical, JSON-LD). `/api/og?title=Preview%20Check&kind=record` returned a PNG body; its headers could not be captured cleanly through the Preview bypass curl wrapper (local and live baseline headers were verified separately).

**Production remains unchanged** (no promote, no production alias, no DNS). Preview traffic from these probes is negligible and cannot validate Fluid Active CPU savings; post-deploy measurement still requires project telemetry.

## 4. Verified facts vs estimates

| Claim | Classification |
| --- | --- |
| BioTerraLab used 1.13345 h / 4 h Fluid Active CPU, 1.00999 GB / 10 GB Fast Origin Transfer, 56,492 / 1,000,000 CDN requests and 17,300 / 1,000,000 function invocations in the 30-day window ending 2026-12-28 | **Verified** — `vercel billing usage --json`, team has only `bio-terra-lab` |
| 13 public routes forced dynamic SSR via `searchParams`; live listing/tool probes returned `MISS` + `private, no-store` | **Verified** — source, pre-change build manifest, live headers |
| 181 prerendered routes used 300 s ISR revalidate before this change | **Verified** — pre-change `.next/prerender-manifest.json` + `sanityFetch` source |
| `/feed.xml` was dynamic with missing production cache lifetime | **Verified** — source + live `X-Vercel-Cache: MISS`, `Cache-Control: public` |
| `/api/og` took ~2 s in live and local probes; `kind` was uncapped | **Verified** — live/local measurement + source |
| Converted listing pages, tools and terrarium detail pages are now statically generated/ISR with `revalidate = 3600` and no server `searchParams` reads | **Verified** — post-change build manifest/output, local header probes, and Vercel Preview `X-Vercel-Cache: PRERENDER/HIT` probes |
| Filtering/search/pagination and `?volume=`/`?plant=`/`?scape=` handoffs still work | **Verified** — final unit suite (154 tests) + Playwright E2E (87 passed / 43 skipped full run; 8 passed / 2 skipped targeted after final build) |
| Preview deployment is Preview-only and serves the static/ISR behavior | **Verified** — deployment target `null`/`environment: preview`, `productionUrl: null`, route table `1h`, Preview header probes above |
| A 12x reduction in scheduled ISR refresh opportunities (300 s → 3600 s for 181 routes) | **Verified arithmetic; runtime-effect estimate** — actual regenerations depend on traffic, cache hit rate, and publish webhook frequency. 181 routes × 12 fewer TTL cycles is an upper-bound opportunity, not a measured CPU reduction |
| Absolute Fluid Active CPU saved after deployment | **Estimate / unverified** — no route-level observability and no production deployment; needs 7–14 days of project telemetry |
| Production vs Preview usage attribution | **Unverified** — not exposed by CLI; Preview traffic may be included in team totals |
| Deployment Storage, Image Optimization, Build Minutes | **Unverified** — not exposed in accessible CLI usage output; browser dashboard unavailable |

## 5. Expected impact (labelled estimates)

- **Listing/tool/ecosystem routes:** Eliminates a Node function invocation for every visit to `/plants`, `/moss`, `/ferns`, `/materials`, `/guides`, `/problems`, `/blog`, `/scapes`, `/glossary`, `/tools/substrate-calculator`, `/scapes/planner` and all 10 `/terrarium-types/[slug]` pages that previously hit dynamic SSR (including clean canonical URLs). Baseline local median times for the listing/tool routes were roughly 140–790 ms; after conversion they serve from CDN/ISR with no server render.
- **ISR fallback:** Raising the fallback TTL from 300 s to 3600 s removes up to 11 of every 12 scheduled refresh opportunities per prerendered route. With 181 routes, the upper-bound reduction is from ~52k to ~4.3k route-refresh opportunities per 30 days, but actual savings depend entirely on which routes receive traffic and how often stale responses are requested.
- **Feed/API:** `/feed.xml` becomes origin-free between hourly regenerations; `/api/search` repeats within 5 minutes and same-query CDN requests avoid function/Sanity work.
- **OG:** Input caps reduce abuse ceiling; cache behavior still depends on Vercel honoring `s-maxage` (production header observation previously showed only `public, max-age=3600`), so no large CPU saving is claimed.

## 6. Remaining risks and follow-ups

1. **Webhook dependency:** verify Sanity's production webhook still targets `/api/revalidate` with the valid secret and covers publish/update/delete. Without it, tag/path invalidation will not run and content may be stale up to 1 hour.
2. **Preview verified, with follow-ups:** the authorized Preview confirmed `PRERENDER`/`HIT` static responses for converted routes and `/feed.xml`, and repeated `/api/search` requests hit Vercel's CDN (`X-Vercel-Cache: HIT`). Vercel exposes the visible API header as `Cache-Control: public` (s-maxage normalized internally), so confirm effective cache TTL/behavior in the owning dashboard if needed. The automated protection-bypass secret created by `vercel curl` should be revoked if the owner does not want it retained.
3. **Client-side filter UX:** filtered views render the canonical unfiltered HTML first and apply URL filters after hydration. This is intentional and SEO-safe, but the small hydration delay should be confirmed on low-end mobile if filter deep links are promoted.
4. **Residual dynamic routes:** `/search`, `/plants/compare`, `/api/search`, `/api/og`, `/api/newsletter` remain dynamic. Monitor route-level telemetry when accessible; `/search` is noindex and `/plants/compare` is low-volume share state.
5. **Telemetry access:** request project-scoped Vercel usage/Observability access to measure Fluid Active CPU, ISR reads/writes, Fast Origin Transfer, Deployment Storage and Image Optimization before/after over 7–14 days.
6. **Deployment storage:** not measured; review retained deployments in the Vercel dashboard only if project storage becomes a constraint.

## 7. Hosting recommendation

**Keep BioTerraLab on Vercel Hobby.** Usage is comfortably below all exposed allowances and the optimized build should reduce, not increase, runtime work. Do not upgrade to Pro or migrate to a VPS/CDN hybrid on the current evidence. Reassess only if post-deploy project telemetry shows Fluid Active CPU trending toward the 4 h allowance or Fast Origin Transfer toward 10 GB; even then, first confirm whether the growth comes from Preview deployments, crawler bursts or a specific dynamic route. Vercel Pro is the lowest-friction next step for better observability/limits; a VPS/CDN hybrid only makes sense if operational control or cost modeling justifies the added maintenance. No plan, DNS or hosting change was made.
