# Trends & priority plan — 2026-12-17 (round 2)

## 1. Current Google update state (live check)

Checked https://status.search.google.com/ at 2026-12-17 (dashboard last updated 2026-12-17 01:20 PST):

- **January 2027 core update — ACTIVE**, start 16 Dec 2026 10:00 PST, last update 14:51 PST.
- **December 2026 core update — ACTIVE**, start 24 Nov 2026 07:02 PST, last update 16 Dec 2026 08:35 PST.
- December 2026 spam update — **complete** (8–9 Dec 2026).

Public reporting (Search Engine Journal, Seroundtable, WebmasterWorld) confirms the December core update is a broad relevance/quality rollout affecting longer questions and personalized results; ranking flux is elevated. **Decision: keep Phase 3 content rewrites frozen** until active core updates complete + 7 days. Continue Tier 1/technical/safety/source/trust fixes only. This matches the owner's question: the spam update is over, but core updates are still active, so broad rewrites now would be hard to attribute and risky.

## 2. Niche trend signals (desk research, no ranking claims)

Sources checked: Google Trends Year in Search — Gardening 2026 (`trends.withgoogle.com/trends/us/gardening/` headline in search results: “mini garden” hit an all-time high in 2026 among small-scale garden types); Pennsylvania Horticultural Society / Scenic Hudson (terrariums as a top gardening trend, especially for limited space/light); current 2026 terrarium articles and boards (UrbanJngl, VivaDecor, Pinterest, Garden Design, Toronto Reptiles). No Ahrefs/Semrush or GSC data is available; these are directional content signals only.

What is getting attention in the niche:

1. **Closed terrariums / beginner first builds** — step-by-step layers, drainage, watering, troubleshooting, “closed terrarium plants”, low-maintenance self-sustaining jars.
2. **Mould, condensation and humidity troubleshooting** — “white fuzz”, over-wet substrate, airflow; high-intent problem queries.
3. **Bioactive and naturalistic builds** — cleanup crew (springtails/isopods), leaf litter, moss, true-to-nature layers; “bioactive vs sterile” trade-off content.
4. **Mini gardens / low-light / apartment and desk greenery** — Google Trends Year in Search calls out “mini garden” at an all-time high; low-light apartment and desk terrariums fit limited space/light.
5. **Pet safety** — “pet safe terrarium plants” and toxicity checks are a trust differentiator; competitors often publish listicles without species-level veterinary sources.
6. **Tools and calculators** — size/volume, substrate mix quantities, lighting schedules and compatibility checkers are useful edges against content-only competitors.

## 3. Priority decisions for BioTerraLab

**Do now (Tier 1 / technical / safety / trust, no broad content rewrites):**

- Fix owner-confirmed identity and trust data (done round 2): editor **Xing Zhuang**, contact email **qingxun5201314@gmail.com** across site pages, footer fallback, siteSettings, schema seed and importer user agent; author JSON-LD now uses Person only for the named editor; bio contains no invented credentials.
- Attach verified, claim-specific sources where already fetched and checked: 8 guides + 6 high-intent closed-terrarium articles now cite Penn State Extension, Mississippi State University Extension and Iowa State University Extension; all 9 verified ASPCA plant toxicity checks now have exact species URLs live; 3 plants with unverifiable non-toxic claims remain explicitly `unknown` / `Not needed` / `Needs review` as appropriate.
- Source honesty: records still citing only institutional home/search pages display `Needs review` via the conservative evidence helper; SourceList labels them as background pages. No silent overclaiming.
- Image improvements within protocol: added 3 verified free/CC images (fibreglass mesh by warrenski CC BY-SA 2.0; Ohko/dragon stone by Joel Carnat CC BY 2.0; low-light apartment living wall by mannewaar CC BY 2.0), all with creator, source page, licence URL, alt/caption, `editor_verified` and credit. Coverage moved 119→122 covers (75.8%→77.7% of image-required records; 65.7%→67.4% all published docs reported by audit). No unlicensed Facebook/Instagram images were copied; no stock photo was labelled as a BioTerraLab build. Specific scapes/problems/substrates keep their explanatory diagrams until real photos exist.
- Keep performance/technical baseline checks and monitoring; Google live SERP run cannot be repeated until 24h after the 05:13 UTC CAPTCHA on 2026-12-17 (earliest 2026-12-18 05:13 UTC). Use Chrome agent then, logged-out, ≤25 seed queries, random 20–60s delay, stop immediately on any block.

**Prepare for after core updates complete + 7 days (Tier 2 drafts, not published now):**

| Priority | Target pages / queries | Proposed update | Why it should win traffic / edge |
|---:|---|---|---|
| 1 | `/guides/build-closed-terrarium`, `/blog/beginner-closed-terrarium`, `/guides/drainage-layer`, `/blog/drainage-and-substrate`, `/guides/planting-terrarium` — “how to build a closed terrarium”, “terrarium drainage layer”, “terrarium substrate recipe” | Rewrite confusing universal drainage/mix claims into an explicit “example vs universal rule” section; reconcile Penn State’s note that a bottom pebble layer is no longer considered necessary with MSU/ISU gravel-layer examples; add worked layer-volume example linking to size + substrate calculators; strengthen internal links to tool and materials records. | Competitors are mostly generic listicles; a sourced, honest, tool-backed procedure with diagrams is a real edge. |
| 2 | `/guides/humidity-without-mould`, `/blog/preventing-mold`, `/problems/mould-substrate`, `/blog/fungus-gnats-terrarium` — “terrarium mould white fuzz”, “terrarium too much condensation” | Add a symptom→cause→first move→what not to do table (white fuzz vs mineral crust vs webbing/mites), verified extension citations, link to humidity planner and symptom checker; remove remaining “A note on…” filler. | High-intent troubleshooting queries; competitors give generic “increase airflow” advice without differentiating causes. |
| 3 | `/blog/pet-safe-terrarium-plants` + plant records — “pet safe terrarium plants” | After sourcing remaining unknowns from ASPCA/veterinary sources (never guess), add a visible “check the species with ASPCA/your vet” note and a verified/unknown table; finish seed migration for exact ASPCA URLs. | Safety-critical trust topic; many competitors claim “pet safe” without species-level citations. |
| 4 | `/blog/low-light-terrarium-plants`, `/blog/desk-terrarium-setup`, `/indoor-green-spaces/*`, `/tools/room-planner` — “low-light terrarium”, “desk terrarium”, “mini garden” | Refresh with low-light measurement guidance, honest limits of low-light plant lists, representative licensed photos and room planner examples; add internal links from home/indoor hub. | “Mini garden” hit an all-time high in Google Trends Year in Search gardening; limited space/light is a durable use case. |
| 5 | `/tools/terrarium-size-calculator`, `/tools/substrate-calculator`, `/tools/plant-compatibility`, `/tools/lighting-planner`, `/tools/humidity-planner`, `/tools/maintenance-planner`, `/tools/symptom-checker`, `/scapes/planner` | Add one worked example + limitations per tool (done round 1); next add contextual deep links from top guides and a shareable “plan result” explanation block; keep all calculator tests ≥10 each. | Unique utility vs content-only competitors; strong for tool-intent queries and internal workflow carry-over. |

**Do not do now:** no mass rewrite of all 181 records while core updates are active; no new thin pages; no fake reviews/experience; no bought links; no unlicensed social images; no invented author credentials; no mass noindex/merge without owner approval and GSC data.

## 4. Owner answers incorporated

- Contact email: **qingxun5201314@gmail.com** — updated in site pages/footer/CMS/seed and importers.
- Editor name: **Xing Zhuang** — set as `author-editorial-team` name, role `Editor`, truthful minimal bio, About/Editorial policy/Article/Guide Person schema and metadata authors; no credentials invented.
- Image sourcing: free/CC sources accepted with licence/credit (Pixabay/Unsplash/free-stock/Openverse/Wikimedia); unlicensed Facebook/Instagram images not used; 3 verified images added; real build photos from the owner remain the best E-E-A-T upgrade.
- Google data: GSC API not available; Chrome-based Google SERP capture requested. A prior Google query today returned CAPTCHA; protocol requires 24h wait, so earliest retry is **2026-12-18 05:13 UTC** (logged in `STATE.md` / `NEEDS_HUMAN.md` / `SERP-LOG.jsonl`).
