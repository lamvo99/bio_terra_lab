# SEO state — 2026-12-17

- Run started: 2026-12-17 (UTC+07 / Asia/Ho_Chi_Minh), branch `seo/phase0-audit-loop`.
- Live site: `https://www.bioterralab.space` (Vercel; `bioterralab.space` 308 → `https://www.bioterralab.space/` in one hop).
- Repo baseline commit: `05b708f` (`Add native Sanity multi-workspace Studio`).

## Google updates (checked live 2026-12-17)

Source: https://status.search.google.com/ and https://developers.google.com/search/updates/ranking

- **January 2027 core update — ACTIVE**, start 16 Dec 2026 10:00 PST, last update 16 Dec 2026 14:51 PST.
- **December 2026 core update — ACTIVE**, start 24 Nov 2026 07:02 PST, last update 16 Dec 2026 08:35 PST.
- December 2026 spam update — completed (8–9 Dec 2026).

**Decision: FREEZE all content rewrites** (Phase 3) until all active core updates complete + 7 days, per shared protocol §1. Technical, rendering, safety and source-integrity fixes for Phase 2 continue. No new articles or template-generated pages were created.

## Data sources

- Google Search Console / API / CSV export: **not available** (`data/gsc/` missing; no credentials in env). Phases 4–5 are running in reduced mode and the missing data is logged in `reports/NEEDS_HUMAN.md`.
- Live Google SERP check (protocol §7.2): **blocked on the first query** with Google’s “unusual traffic” page / CAPTCHA on our IP. Run stopped immediately; no CAPTCHA was solved; wait at least 24 hours before another single run. See `reports/SERP-LOG.jsonl`.
- Seed queries from `02-BIOTERRALAB-MASTER-TASK.md` are used only for planning and content priorities, not as ranking measurements.

## Backup before CMS mutation

- Full Sanity export: `C:\Users\lam72\AppData\Local\Temp\opencode\bioterra-backups\production-2026-12-17.tar.gz` (outside repo).
- Size: 105,398,721 bytes.
- SHA-256: `404AB8887FBF750FAC8C62BF1DD73392F03D43B45C50A623CD73C8AE7E69DAEC`.
- Exported: 229 documents, 130 assets (before any CMS change). Backup verified present before every mutation.
- Mutations log (before/after): `reports/sanity-mutations.jsonl`.
- CMS mutations this run: 15 public content documents (8 guides + 7 plants) and 3 new `source` reference records, all at 2026-12-17 ~05:56 UTC; a second patch to one of the same guide docs fixed its SEO meta description. No documents deleted, no dataset/permission changes.

## Deployment verification

- Merged fast-forward to `main` and pushed `05b708f..17fd772` at 2026-12-17 ~07:48 UTC; Vercel production new build live by 07:50 UTC (14:50 +07).
- Live 201-URL crawl clean (0 loader fallback, 0 mojibake, 0 FAQPage, 0 invalid JSON-LD, 0 canonical/noindex/h1/duplicate heading issues, 201/201 status 200).
- Live changed-page checks passed; `reports/INVENTORY.csv` regenerated from live final crawl.
- Lighthouse post-deploy run affected by host CPU benchmark drop; see `FINAL-VERIFICATION.md` / `NEEDS_HUMAN.md` for the blocked G5 re-run.

## Open decisions / human items

See `reports/NEEDS_HUMAN.md`.

## Evaluation timing

Not due yet. Earliest fair evaluation date = (both active core updates marked complete) + 7 days. Then compare the week after completion against the pre-update baseline week (25 Nov–1 Dec 2026, noisy due to US Thanksgiving) and against the previous 28 days, separated from our changes via `reports/CHANGELOG.md`.

## Round 2 — 2026-12-17 afternoon (owner answers + cleanup)

- Branch: `seo/phase2-round2`; pre-mutation backup `production-2026-12-17-round2.tar.gz` (13,221,888 bytes, SHA-256 `675538DA8330E1C0CE4BE779C897A92F7DA81BB7B72851895A0E2C3E1198F861`, 232 docs + 130 assets).
- Owner-confirmed identity applied: editor **Xing Zhuang** (role Editor, no invented credentials), contact email **qingxun5201314@gmail.com** across site pages, footer, schema seed, live siteSettings and import UA.
- Source/trust enrichment: added verified Penn State / Mississippi State / Iowa State Extension refs to 7 more guides (8 total) and 6 high-intent closed-terrarium articles; 5 remaining exact ASPCA species URLs added to live plants (9 total exact species URLs live); mount-epiphytes/cleanup-crew relabelled `community-observation` to match grower-observation sources; all guides now honest labels (8 `needs-review`, 2 `community-observation`, 2 existing grower/needs-review).
- Images: 3 CC-licensed representative photos imported via Openverse/Flickr after visual check and metadata logging (fibreglass mesh — warrenski CC BY-SA 2.0; Ohko/dragon stone — Joel Carnat CC BY 2.0; low-light apartment living wall — mannewaar CC BY 2.0). Image audit now 122 covers / 67.4% all docs, 35 image-required records remain (substrates/scapes/problems diagrams by design + 1 seiryu stone). Unlicensed Facebook/Instagram images were not used.
- Trends/priority research completed from live Google status + Google Trends Year in Search Gardening 2026 signal (“mini garden” all-time high) + niche publications; no GSC/ranking numbers invented. Plan in `reports/TRENDS-AND-PRIORITIES-2026-12-17.md`: keep broad rewrites frozen while both core updates are active (dashboard last updated 2026-12-17 01:20 PST), do Tier 1 trust/source/safety only, queue Tier 2 drafts for after completion + 7 days.
- Google SERP 24h wait: previous CAPTCHA at 2026-12-17T05:13:47Z; earliest Chrome agent capped Google run is 2026-12-18T05:13Z. Current time at round 2 ~09:xx UTC, so no Google query was retried.
- Owner asked for Google Search data via Chrome agent without API; blocked by the 24h rule today; Chrome agent itself is connected (`browse` status connected) for tomorrow's capped run / other non-Google tasks.
