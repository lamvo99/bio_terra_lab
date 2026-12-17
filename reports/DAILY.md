# Daily monitoring — 2026-12-17

- **Google update state:** January 2027 core update ACTIVE (started 16 Dec 2026 10:00 PST; last update 14:51 PST); December 2026 core update ACTIVE (started 24 Nov 2026 07:02 PST; last update 16 Dec 2026 08:35 PST); Dec 2026 spam update complete. Content rewrites frozen.
- **Uptime / status checks:** live sitemap 201 URLs and 303 unique linked internal URLs (incl. query filters) checked; all HTTP 200; 0 broken internal links; self-canonicals/noindex/h1 pass on sitemap URLs; non-www → www 308 one hop; `/robots.txt`, `/sitemap.xml`, `/feed.xml` available.
- **Baseline:** Lighthouse mobile run on 5 representative URLs (see `BASELINE-2026-12-17.md`); pre-fix crawl recorded 201 raw SSR loader fallbacks, 25 mojibake pages, 51 FAQPage schemas.
- **GSC:** unavailable; reduced mode.
- **SERP capped run:** blocked on first query by CAPTCHA/unusual-traffic; stopped; wait 24h (`SERP-LOG.jsonl`).
- **Phase 2 work:** code + CMS + tests completed; 15 public content documents + 3 new `source` records updated (logged in `sanity-mutations.jsonl`); no deletions, no new pages, no noindex/redirect/canonical/robots changes.
- **Gates (pre-deploy):** `npm run typecheck` pass; `npm run lint` pass; `npm test` 16 files / 147 tests pass; `npm run build` pass; local `next start` crawl 201/201 HTTP 200 with 0 raw loader fallback, 0 mojibake, 0 FAQPage, 0 invalid JSON-LD, 0 canonical/noindex/h1 errors, 0 duplicate headings. Playwright homepage smoke pass; Studio route passed on retry; SEO spec 5 passed / 1 assertion fixed + re-run passed (`bc6b970`). Final per-URL state in `INVENTORY.csv`; details in `FINAL-VERIFICATION.md`.
