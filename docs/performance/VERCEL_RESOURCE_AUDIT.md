# BioTerraLab — Vercel Resource Audit

> **Post-approval production release update (28 Dec 2026):** After the audit and Preview checks in this report, the owner explicitly approved merging to `main` and pushing to deploy. `perf/vercel-cpu-optimization` was fast-forward merged into `main` (`bfd960f`) and pushed; Vercel production deployment `dpl_3STJm5zewmQRHgErCSanoYZ558yQ` from `bfd960f` became READY. Live production probes confirmed converted listing/tool pages and tested `/terrarium-types/[slug]` pages return 200 with `X-Vercel-Cache: PRERENDER`/`HIT` and public ISR cache headers; `/feed.xml` and `/sitemap.xml` are `PRERENDER`; `/api/search` returned MISS then HIT; `/search` and `/plants/compare` remain dynamic MISS + `private, no-store`; titles, canonicals, JSON-LD and meta robots were validated with no Preview `noindex` header in Production. Statements below describing the audit/pre-approval phase (“production unchanged”, etc.) refer to the period before this authorized release.

**Audit date:** 28 December 2026  
**Production:** `https://www.bioterralab.space`  
**Repository:** `F:\TerraLab\bio_terra_lab`  
**Branch:** `perf/vercel-cpu-optimization` (created from `main` at `75fec81`)  
**Companion report:** [`VERCEL_CPU_OPTIMIZATION_REPORT.md`](./VERCEL_CPU_OPTIMIZATION_REPORT.md)  
**Consolidated overview (shared docs):** `F:\Application\utility_platform\docs\performance\VERCEL_MULTI_WEBSITE_RESOURCE_OVERVIEW.md`

## 1. Executive summary

BioTerraLab is well inside its Vercel Hobby allowances: **1.13345 h of a 4 h Fluid Active CPU allowance (28.34%)**, 1.01 GB of 10 GB Fast Origin Transfer, and 56,492 of 1,000,000 CDN requests in the rolling 30-day window ending 28 December 2026. There is no evidence that BioTerraLab is responsible for the AquaMind reference incident (≈3 h 49 m Fluid Active CPU, 5.81 GB Fast Origin Transfer, 4.52 GB Deployment Storage).

The audit still found a clear, avoidable runtime pattern:

- **13 public routes read `searchParams` on the server**, turning every visit (including clean canonical URLs) into a dynamic Node function render with `Cache-Control: private, no-cache, no-store`. Live probes on 28 December 2026 confirmed `/plants`, `/guides`, `/materials`, `/problems?q=mould`, `/search?q=moss`, `/tools/substrate-calculator?volume=10` and `/scapes/planner` were `X-Vercel-Cache: MISS` dynamic responses.
- **All 10 `/terrarium-types/[slug]` detail pages were dynamic SSR** because the route had no `generateStaticParams`; live probes on 28 December 2026 returned `X-Vercel-Cache: MISS` and `private, no-store` for `/terrarium-types/bioactive-vivarium` and `/terrarium-types/bog`.
- **181 static/ISR routes carried a 300-second revalidate interval** (from the shared `sanityFetch` default), even though publish events already call `/api/revalidate`. That is up to 12x more potential ISR regeneration cycles than an hourly fallback.
- **`/feed.xml` was a dynamic route handler** (live header: `X-Vercel-Cache: MISS`, `Cache-Control: public` with no cache lifetime), rebuilding XML on origin requests.
- **`/api/og` renders PNGs with Node `ImageResponse`** (≈2 s in live and local probes) from arbitrary `title`/`kind` query text, with no input caps on `kind`.
- **`/api/search`** had no CDN cache header and kept an unbounded in-memory per-IP rate-limit map.

The implemented changes remove the dynamic SSR path from the 11 crawlable listing/tool routes and the 10 `/terrarium-types/[slug]` detail pages, convert the two shareable tool URLs to client-side state, raise the Sanity fallback TTL to 1 hour with webhook tag invalidation, make the RSS feed static ISR, and add caching/input protections to the API routes. See the companion report for the exact diff, validation and estimates.

## 2. Vercel project, team and plan

| Item | Verified value | Source |
| --- | --- | --- |
| Vercel account | `lam82625-5100` | `vercel whoami` |
| Team | `XingZhuang` (slug `xing-zhuang`, id `team_iYt0uAlfXcNpMG1y63JTAQ4G`) | `vercel teams ls --json` |
| Plan | **Hobby** | `vercel billing usage --json`, `vercel teams ls` |
| Project | `bio-terra-lab` (`prj_lnAUA9Rs5crGwqd99BNZPPi0YZ0I`) | `vercel project ls --all --json` |
| Production URL | `https://www.bioterralab.space` | `vercel project ls --all --json` / live HTTP |
| Latest project update shown by CLI | 2026-12-17T10:20:45.406Z | `vercel project ls --all --json` |
| Node version on Vercel | `26.x` | `vercel project ls --all --json` |
| Project count in team | 1 (`bio-terra-lab`) | `vercel project ls --all --json` |
| Local `.vercel/project.json` | Not present before audit | repository inspection |

The team contains only `bio-terra-lab`, so the team-level Hobby usage below is fully attributed to BioTerraLab. No other project (including AquaMind) is visible under this authenticated Vercel account.

## 3. Verified Vercel usage telemetry

### 3.1 Rolling 30-day allowance usage

**Window:** 2026-11-28T04:25:17Z → 2026-12-28T04:25:17Z (Hobby rolling 30 days)  
**Source:** `vercel billing usage --json` and `vercel billing usage --group-by project --json`; all six allowances listed below reported 100% under project `bio-terra-lab`.

| Allowance | Used | Included | % used | Period / overage |
| --- | ---: | ---: | ---: | --- |
| Fluid Active CPU | **1.13345 h** | 4 h | **28.34%** | rolling 30 days; overage blocked |
| Fast Origin Transfer | **1.00999 GB** | 10 GB | **10.10%** | rolling 30 days; overage blocked |
| CDN Requests | **56,492** | 1,000,000 | **5.65%** | rolling 30 days; overage blocked |
| Function Invocations | **17,300** | 1,000,000 | **1.73%** | rolling 30 days; overage blocked |
| Provisioned Memory | **3.9844 GB-hrs** | 360 GB-hrs | **1.11%** | rolling 30 days; overage blocked |
| Fast Data Transfer | **0.71682 GB** | 100 GB | **0.72%** | rolling 30 days; overage blocked |

**Derived (arithmetic from the verified totals, not a separate Vercel metric):** average active CPU per function invocation = `1.13345 × 3600 / 17,300 ≈ 0.236 CPU-seconds (236 ms)`. Average provisioned memory per invocation = `3.9844 × 3600 / 17,300 ≈ 0.829 GB-seconds`. These averages mix ISR renders, dynamic page renders, API routes and any Preview invocations; they are not route attribution.

### 3.2 Daily pattern

Source: `vercel billing usage --breakdown daily --json` (2026-11-28 → 2026-12-28).

| Metric | Last 7 full days (22–27 Dec) | Peak days in window |
| --- | --- | --- |
| Active CPU | 0.030–0.050 h/day | 2026-12-17: 0.083 h; 2026-12-15: 0.063 h; 2026-12-02: 0.059 h |
| Fast Origin Transfer | 0.015–0.034 GB/day | 2026-12-17: 0.141 GB; 2026-12-08: 0.081 GB; 2026-11-30: 0.071 GB |
| CDN Requests | 857–1,633/day | 2026-12-17: 15,098; 2026-11-30: 6,031; 2026-12-02: 3,296 |
| Function Invocations | 364–762/day | 2026-12-17: 2,729; 2026-11-30: 1,379; 2026-12-02: 1,146 |
| Provisioned Memory | 0.099–0.171 GB-hrs/day | 2026-12-17: 0.297; 2026-12-15: 0.228; 2026-11-30: 0.202 |
| Fast Data Transfer | 0.0087–0.0171 GB/day | 2026-12-17: 0.212 GB; 2026-11-30: 0.086 GB; 2026-12-02: 0.040 GB |

The 17 December spike coincides with the SEO release/production deployment and verification activity, not an ongoing baseline. The steady-state recent daily CPU is ≈0.03–0.05 h/day (2–3 CPU-minutes/day), consistent with low bot/crawler and human traffic.

### 3.3 Attribution and telemetry limitations

- **Project attribution is verified:** 100% of the team allowance is attributed to `bio-terra-lab`; the team has no other visible project.
- **Production vs Preview split is not available** from `vercel billing usage` (no environment breakdown exposed). Preview deployments can contribute to team usage, so the exact Production share is unverified.
- **Route/function-level metrics are unavailable:** the Vercel CLI `vercel metrics` query returned `payment_required` (`Observability Plus is required for function invocations that start more than 30 minutes ago`). No route-level Fluid Active CPU, duration, ISR read/write, or Fast Origin Transfer breakdown was obtained.
- **Deployment Storage, Image Optimization and Build Minutes are not part of the CLI `billing usage --json` allowances returned for this Hobby team.** The browser dashboard could not be reached reliably during the audit. Those metrics are therefore **unverified** for BioTerraLab; the AquaMind incident's 4.52 GB/10 GB Deployment Storage figure is not assumed here.
- Live HTTP observations below are single-sample client probes from the workstation, not Vercel server duration telemetry. Local timings are wall-clock measurements on the workstation, not Fluid Active CPU.

## 4. Application architecture and execution surface

### 4.1 Stack

- **Framework:** Next.js `15.5.29` (App Router), React `19.2.8`, TypeScript.
- **CMS:** Sanity `3.99.0`; public project id `ild69yhn`, dataset `production`, with a second embedded Studio workspace `life-explorer` (`ild69yhn` / `life_explorer`). No CMS mutations were made in this audit.
- **Runtime:** Vercel Node.js functions (project Node `26.x`). No `middleware.ts` or `proxy.ts`; redirects are static `next.config.ts` entries.
- **Analytics:** optional Plausible script only when `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` is configured; no `@vercel/analytics` package.
- **Images:** content images are plain responsive `<img>` elements with `srcset` pointing at `cdn.sanity.io` (Sanity's CDN handles resizing/format); BioTerraLab does **not** use the Next.js / Vercel Image Optimization endpoint for content images. The only server-side image generator is `/api/og` (`next/og` `ImageResponse`, Node runtime).

### 4.2 Route execution map before this change

Verified from source, the pre-change `.next/prerender-manifest.json` (build of 17 December 2026) and live production headers:

| Surface | Pre-change behavior | Evidence |
| --- | --- | --- |
| Static/ISR pages | 183 entries in `prerender-manifest.json`: 181 pages/routes with `initialRevalidateSeconds: 300`, 2 static (`robots.txt`, `_not-found`); 9 dynamic `[slug]` route patterns with `generateStaticParams` | `.next/prerender-manifest.json`; `src/lib/sanity/fetch.ts` |
| Detail routes (`/plants/[slug]`, `/guides/[slug]`, `/blog/[slug]`, `/materials/[slug]`, `/substrates/[slug]`, `/scapes/[slug]`, `/problems/[slug]`, `/glossary/[slug]`, `/indoor-green-spaces/[slug]`) | Prerendered with `generateStaticParams`; ISR revalidate inherited from `sanityFetch` (`300 s` pre-change) | source + manifest |
| `/terrarium-types/[slug]` (10 published ecosystem pages) | **No `generateStaticParams`** → dynamic SSR on every request; live probes returned `MISS` + `private, no-store` | source + build route table; live probes |
| Listing hubs (`/plants`, `/moss`, `/ferns`, `/materials`, `/guides`, `/problems`, `/blog`, `/scapes`, `/glossary`) | Read `searchParams` on the server → dynamic SSR per request; filters/pagination executed GROQ + React server render | source; live probes `X-Vercel-Cache: MISS`, `private, no-store` |
| `/search` | Reads `q` on server; dynamic SSR; `noindex`; disallowed in `robots.ts` | source; live probe |
| `/plants/compare` | Reads `ids` on server; dynamic SSR; `noindex` | source |
| `/tools/substrate-calculator` | Read `volume` in the page to prefill a client calculator; dynamic SSR on every visit | source; live probe |
| `/scapes/planner` | Read `plant`/`scape` on server and performed an extra Sanity preset query; dynamic SSR on every visit | source; live probe |
| `/api/search` | Dynamic route; per-IP in-memory rate limit (40/min); Sanity query cached 60 s; no response `Cache-Control` | source |
| `/api/og` | Dynamic Node route generating 1200×630 PNG with `ImageResponse`; title truncated to 96 chars; `kind` uncapped; response header attempted `s-maxage=86400` | source; live probe |
| `/api/revalidate` | `force-dynamic` POST; timing-safe secret check; previously revalidated type tags + collection/detail paths only | source |
| `/api/newsletter` | POST returns `503` unless provider configured; no external call in current deployment | source |
| `/feed.xml` | Route handler without `revalidate`; `Cache-Control` intended `s-maxage=3600` but live response showed `Cache-Control: public` and `X-Vercel-Cache: MISS` | source; live probe |
| `/sitemap.xml` | Metadata route generated from Sanity query with 300 s revalidate; live `STALE` | source; live probe |
| Embedded Studio (`/studio`) | Client Studio route, excluded from robots; no runtime content rendering for public pages | source / `robots.ts` |
| Middleware / Edge | None | repository file search |

### 4.3 Data fetching, caching and retries

- `sanity/lib/client.ts` uses `next-sanity` with `useCdn: false`, `perspective: "published"`, `timeout: 10_000 ms`, `maxRetries: 2`.
- `src/lib/sanity/fetch.ts` (`sanityFetch`) wraps every server read with Next.js fetch cache tags `["sanity", ...typeTags]` and, before this change, `revalidate: 300`. It also catches a transport error, waits 300 ms and retries once. Combined with the client's `maxRetries: 2`, a worst-case persistent failure can issue multiple upstream attempts; the wrapper retry is intentional for idle keep-alive resets.
- `/api/revalidate` validates the webhook secret with `timingSafeEqual`, then revalidates per-type tags and affected collection/detail paths. Before this change it did **not** clear the shared `"sanity"` tag, `/sitemap.xml` or `/feed.xml`; a 300-second TTL was therefore the freshness safety net for anything not path-revalidated.
- The public search API uses `client.fetch` with `revalidate: 60` and tags `["sanity", "sanity:search"]`; the server search page used `sanityFetch` with the same 300-second default.
- Static listing pages now execute full Sanity queries on each request when `searchParams` are present; identical URLs may reuse Next fetch cache entries, but unique query strings/filters require fresh server work.

### 4.4 Middleware, proxy and request headers

No middleware or proxy file exists. `next.config.ts` provides:

- `htmlLimitedBots: /.*/i` — treats every user-agent as a limited bot so metadata is resolved blocking in `<head>` on dynamic pages. This was an intentional prior SEO fix; it does not itself invoke a function, but on dynamic routes it increases blocking render time before HTML is sent. Converting the listing routes to static/ISR removes most of this exposure.
- Static redirects: `/studio` → `/studio/production` (temporary); `/plant-database` → `/plants`, `/inspiration` → `/scapes`, `/tools/size-calculator` → `/tools/terrarium-size-calculator` (308).
- Security headers: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`; Preview deployments add `X-Robots-Tag: noindex, nofollow`.

There are no bot/crawler blocks in `robots.ts`; only `/studio`, `/api/` and `/search` are disallowed, with a sitemap reference. No traffic logs were available to attribute requests to bots vs humans.

### 4.5 Image optimization

- Content images bypass Vercel Image Optimization entirely (Sanity CDN responsive `<img>`).
- `/api/og` is the only runtime image generator. Its body uses the title and `kind` strings; at 2 s per generation on both live and local probes, repeated unique OG requests are CPU-expensive. The route sends an image cache header, but the live response observed `Cache-Control: public, max-age=3600` (the local Next server returned the configured `public, max-age=3600, s-maxage=86400`); edge caching behavior should be verified on Preview. Input sanitization was added as a lightweight protection.

## 5. Live production baseline probes (28 December 2026)

Single GET per URL from the workstation with a desktop browser User-Agent, before deployment of this branch. Latency is client-observed elapsed time including network and is directional only.

| URL | Status | `X-Vercel-Cache` | `Cache-Control` | Bytes | Elapsed | Age |
| --- | ---: | --- | --- | ---: | ---: | ---: |
| `/` | 200 | STALE | `public, max-age=0, must-revalidate` | 222,513 | 1,088 ms | 1,283 s |
| `/plants` | 200 | MISS | `private, no-cache, no-store, max-age=0, must-revalidate` | 213,515 | 1,566 ms | 0 |
| `/plants?light=low` | 200 | MISS | `private, no-cache, no-store, max-age=0, must-revalidate` | 51,346 | 726 ms | 0 |
| `/guides` | 200 | MISS | `private, no-cache, no-store, max-age=0, must-revalidate` | 120,778 | 638 ms | 0 |
| `/materials` | 200 | MISS | `private, no-cache, no-store, max-age=0, must-revalidate` | 162,777 | 647 ms | 0 |
| `/problems?q=mould` | 200 | MISS | `private, no-cache, no-store, max-age=0, must-revalidate` | 41,065 | 469 ms | 0 |
| `/search?q=moss` | 200 | MISS | `private, no-cache, no-store, max-age=0, must-revalidate` | 144,313 | 706 ms | 0 |
| `/tools/substrate-calculator?volume=10` | 200 | MISS | `private, no-cache, no-store, max-age=0, must-revalidate` | 67,949 | 704 ms | 0 |
| `/scapes/planner` | 200 | MISS | `private, no-cache, no-store, max-age=0, must-revalidate` | 143,473 | 532 ms | 0 |
| `/guides/build-closed-terrarium` | 200 | STALE | `public, max-age=0, must-revalidate` | 173,978 | 371 ms | 13,549 s |
| `/terrarium-types/bioactive-vivarium` | 200 | MISS | `private, no-cache, no-store, max-age=0, must-revalidate` | not recorded | not recorded | 0 |
| `/terrarium-types/bog` | 200 | MISS | `private, no-cache, no-store, max-age=0, must-revalidate` | not recorded | not recorded | 0 |
| `/api/og?title=Test&kind=record` | 200 | MISS | `public, max-age=3600` | 18,521 | 2,011 ms | 0 |
| `/feed.xml` | 200 | MISS | `public` | 24,086 | 844 ms | 0 |
| `/sitemap.xml` | 200 | STALE | `public, max-age=0, must-revalidate` | 35,034 | 434 ms | 17,229 s |

The STALE page/sitemap ages (3.8 h / 4.8 h) exceed their configured 300-second TTL in this observation; Vercel serves stale content while revalidating asynchronously, so age alone is not proof of a missed refresh. The important verified contrast is that the dynamic listing/tool routes returned **MISS + private, no-store**, while clean static routes were cache-served.

## 6. Findings register

| # | Finding | Evidence | Classification | Disposition |
| --- | --- | --- | --- | --- |
| B1 | 13 public routes forced dynamic server rendering because they read `searchParams` | Source grep; live `MISS` + `private, no-store` probes | Verified | **Fixed** for 11 routes: 9 listing hubs + substrate calculator + scape planner; `/search` and `/plants/compare` remain dynamic by choice (noindex/low-value per-request state) |
| B2 | 181 prerendered routes inherited a 300 s ISR TTL | Pre-change `.next/prerender-manifest.json`; `sanityFetch` source | Verified | **Fixed:** fallback TTL 3600 s; webhook invalidates shared `sanity` tag + sitemap/feed |
| B3 | `/feed.xml` rebuilt on origin and lacked a cache lifetime in production | Live `MISS`, `Cache-Control: public`; route had no `revalidate` export | Verified | **Fixed:** static ISR route (`revalidate = 3600`) |
| B4 | `/api/og` runs Node `ImageResponse` (~2 s) with unbounded `kind` input | Live/local probes; source | Verified | **Mitigated:** control-character/whitespace cleanup and length caps (title 96, kind 32); cache behavior retained |
| B5 | `/api/search` had no CDN cache header and an unbounded IP rate-limit map | Source | Verified | **Fixed:** 300 s data cache, CDN `s-maxage=300`, stale-while-revalidate 600, error `no-store`, opportunistic map pruning at 5,000 entries |
| B6 | Sanity client `maxRetries: 2` plus wrapper retry can amplify failures | `sanity/lib/client.ts`; `src/lib/sanity/fetch.ts` | Verified code behavior; frequency unmeasured | Left unchanged for reliability; noted as residual risk |
| B7 | `htmlLimitedBots: /.*/i` makes metadata blocking for every UA | `next.config.ts`; prior SEO requirement | Verified tradeoff | Retained to preserve SEO; impact reduced by static listing conversion |
| B8 | No middleware/proxy; plain Sanity CDN `<img>` avoids Vercel Image Optimization | Repository search; `sanity-image.tsx` | Verified positive | No change |
| B9 | Route-level CPU/ISR/transfer, Deployment Storage, Image Optimization and Build Minutes not available through the accessible CLI | `vercel metrics` returns `payment_required`; `billing usage --json` lacks those dimensions; dashboard unavailable | Access limitation | Documented; no values assumed |
| B10 | Residual dynamic routes `/search` and `/plants/compare` (plus API routes and Studio) | Build route table after fixes; source | Verified residual | Kept dynamic intentionally; both are `noindex`, and search is disallowed in robots |
| B11 | All 10 `/terrarium-types/[slug]` pages rendered dynamically on demand | `src/app/(site)/terrarium-types/[slug]/page.tsx` had no `generateStaticParams`; live probes `MISS` + `private, no-store` | Verified | **Fixed:** added `generateStaticParams` from the existing `slugsByTypeQuery`; route is now prerendered/ISR with the shared 3600 s TTL |

## 7. Hosting recommendation

**Stay on Vercel Hobby for BioTerraLab.** Usage is 28.34% of the Fluid Active CPU allowance and ≤10.10% of every other exposed allowance; the 30-day trend (≈0.03–0.05 CPU-hours/day) does not justify a Pro upgrade or a VPS migration. The implemented caching/static changes are preventive and reduce sensitivity to crawler bursts. Re-evaluate only if project-level telemetry after the change shows Fluid Active CPU approaching the 4 h allowance (for example during repeated deploy/verification or crawler spikes); at that point the first comparison is Vercel Pro for simpler operations versus CDN/VPS only if operational control is required. No plan, DNS, production deployment or hosting migration was performed.
