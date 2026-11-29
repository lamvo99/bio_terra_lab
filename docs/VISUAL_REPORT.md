> Historical note: the current Living Laboratory redesign is documented in `docs/ui-ux-redesign-report.md`. This report describes the earlier Botanical Editorial pass.

# Visual & image overhaul report

Date: 29 November 2026

## 1. Design system

Reworked the existing Tailwind 4 theme in `src/app/globals.css`:

- Palette: Forest Ink `#20352B`, Deep Moss `#344C3B` (mapped through the existing forest/moss tokens), Botanical Green `#657B50`, Sage `#A7B69A`, Mist Green `#E8EDE4`, Warm Ivory `#F7F5EF`, Paper White `#FFFEFA`, Bark Brown `#80664B`, Clay `#C47D5A` (large display) and Clay Ink `#B26A47` (contrast-safe display), Muted `#626E64`, Border `#DDE2D8`.
- Typography: Newsreader (display serif) + Inter (body), self-hosted via Fontsource so there is no third-party font request or layout shift.
- Radius: 6–10 px buttons, 10–14 px cards, pills only for taxonomy/severity.
- Surface hierarchy: ivory page background, paper cards, mist section bands.
- Contrast fixes: small green labels now use Forest Ink at 70–80% rather than Botanical Green; the hero accent uses Clay Ink because base Clay measured 2.99:1 on ivory; Muted was darkened to `#626E64` after Lighthouse found 4.34:1 on mist.

## 2. Components and pages redesigned

### Cards (each content type now has its own structure)

| Component | Design |
|---|---|
| `PlantCardItem` | Portrait 4:5 field-guide card; moss and fern variants change labels, metadata and footer while keeping a stable image band; missing photos use a deep-forest “No verified photograph” plate |
| `MaterialCardItem` | Horizontal specimen card with square material photo, bark-brown type label, retention/drainage columns |
| `TerrariumTypeCardItem` | Cinematic 3:4 image card with a dark gradient overlay, enclosure label, title, summary and build meta; featured variant spans two columns |
| `ScapeCardItem` | Editorial image-first card when photographed; a dark “build plan” card with ecosystem, dimensions, difficulty and time when not |
| `GuideCardItem` | Compact scan-first row with category, title, excerpt, reading/project time and an optional square thumbnail |
| `ArticleCardItem` | Magazine card with 16:9 image; a text-first dark feature card and clean text-only cards when no photograph exists |
| `ProblemCardItem` | Typographic diagnostic card with a severity rule (only high/critical use clay), severity label, summary |
| `GlossaryCardItem` | Compact dictionary row, no image |
| `IndoorSpaceCardItem` | 4:3 room/scene image; a dark text plate when no photograph exists |
| `ToolCardItem` | Numbered typographic card, no stock image |
| `SubstrateCardItem` | Recipe card with a component-texture triptych, component count and part total instead of a stock photo |

All cards support keyboard focus, have visible hover states that do not hide information, and use fixed aspect ratios to avoid layout shift.

### Pages

- **Homepage** — new asymmetric editorial hero: label, strong serif headline, short description, search, primary/secondary CTAs, four real field-data counters and a large licensed terrarium photograph with an overlapping “featured build” paper card. Below: quick paths, ecosystem gallery with one wide feature card, dark field-note band, plant field-guide grid, guide list, tools, materials library, recently updated index, newsletter state.
- **Ecosystem detail** — entirely rebuilt: full-bleed photographic cover with overlay title, enclosure/difficulty/confidence badges, conditions grid, suitable plant groups plus matched plant cards, substrate recipes, numbered setup sequence, maintenance, gallery, common problems, sticky field-parameter sidebar, related builds, sources.
- **Tools index** — featured dark calculator band with a worked formula example, numbered editorial list for the remaining calculators, and two differentiated planner panels.
- **Glossary** — two-column dictionary with a sticky A–Z rail and letter anchors.
- **Plant directory** — filters collapse into a labelled mobile disclosure with an active-filter count; the grid keeps a stable 4:5 image band and compact no-photo plates.
- **Policy pages** — privacy, terms and affiliate disclosure share a sticky policy rail, last-updated metadata and editorial typography; editorial policy links to the other policies.
- **404** — a designed deep-forest “field note” panel replaces the old empty illustration slot.
- **Image schema** — `imageWithAlt` now stores alt, caption, creator, source name/URL, licence name/URL, rights status, attribution flag and internal notes. `terrariumType` gained a gallery; `siteSettings` gained homepage hero image/label/featured-build fields.
- **Search** — result rows and the overlay show thumbnails only when an asset exists.
- **Detail pages** — plant, material, article, guide, scape, indoor concept and ecosystem pages render captions and credits from Sanity. Records without photography use an explicit no-photograph note instead of a giant empty hero.
- **Open Graph** — site metadata uses the Sanity hero image when available.

## 3. Image replacement

Source: Wikimedia Commons only, through the Commons API. Accepted licences: CC0, public domain, CC BY, CC BY-SA. No hotlinks; every file is downloaded, uploaded to Sanity and served from the Sanity image CDN.

| Metric | Result |
|---|---:|
| Content cover images in use | 73 |
| Gallery images in use | 10 |
| Homepage hero | 1 |
| Total photographs in use | 84 |
| Image-required records | 126 |
| Coverage | **57.9%** |
| Metadata issues (alt/source/licence/rights) | 0 |
| Licence mix | CC BY-SA 46, CC BY 17, CC0 6, public domain 4 |

Coverage by type:

| Type | With image / total |
|---|---:|
| Plant | 33 / 36 (92%) |
| Material | 16 / 20 (80%) |
| Terrarium type | 7 / 8 (88%) |
| Guide | 11 / 12 (92%) |
| Article | 5 / 8 (63%) |
| Substrate | 0 / 10 |
| Scape | 0 / 12 |
| Problem | 0 / 12 |
| Indoor space | 2 / 6 (33%) |

### Records still missing photography (50)

- **Plants (3):** Christmas moss, Java moss, Phoenix moss — no Commons file whose title verifies the binomial; common-name aquarium photos were rejected rather than mislabelled.
- **Materials (4):** Akadama, dragon stone, fibreglass mesh, Seiryu stone — search returned unrelated products or statues; rejected. A previous Seiryu statue and coco-fibre machine image were removed.
- **Terrarium types (1):** Mossarium — outdoor moss-garden photos were rejected because they are not container builds.
- **Guides (1):** drainage layers/false bottoms — only an outdoor drainage ditch matched; rejected.
- **Articles (3):** beginner closed terrarium, mould prevention, drainage/substrate — no distinct, correctly matched licensed image found without duplicating another page.
- **Substrates (10), scapes (12), problems (12), indoor spaces (4):** deliberately not assigned generic stock photography. A generic scene would misrepresent a specific recipe, build or symptom. Substrate cards derive a component-texture strip from their actual materials, and scapes use the plan-card fallback. These are listed in `docs/image-audit-report.md`.

One duplicate remains: a fern terrarium photograph is used for both the semi-open ecosystem record and the “Ferns for humid miniature ecosystems” article. Both are directly fern-related; it is recorded here rather than hidden.

## 4. Verification

- `npm run lint` — pass
- `npm run typecheck` — pass
- `npm run test` — 62 unit tests pass
- `npm run build` — pass
- Playwright — 28 passed, 2 skipped by design (desktop-only / mobile-only checks)
- Route crawl — 169 URLs: 167 sitemap pages + search return 200; intentional missing route returns 404
- Images — no broken images and no missing `alt` attributes after scrolling all 169 URLs
- Responsive — 105 checks at 360, 390, 768, 1024 and 1440 px across 21 routes; no horizontal overflow, including the open mobile filter panel
- Lighthouse — Accessibility 100, Best Practices 100, SEO 100 on the homepage, plant directory, journal, materials library and scape library
- No unexpected console errors; no secret in the client bundle
- Image audit — 0 metadata issues

## 5. Limitations

- This is not a complete photographic archive. 53 records remain explicitly pending; the UI shows a dark “No verified photograph” plate on cards and an explicit note on detail pages rather than an illustration pretending to be a photo.
- Wikimedia Commons identification is community-maintained. Plant images were limited to file titles containing the binomial, but a spot-check by an editor is still required before treating any image as a definitive species record.
- The remaining scape, problem, substrate and indoor records need original photography or an editor with the ability to verify a specific image against the exact build or symptom.
- Screen-reader testing was automated (Lighthouse/axe, keyboard and focus checks), not carried out with a human assistive-technology user.
- Vietnamese long-form copy has not been tested with real Vietnamese article bodies; current editorial content is English.
