# Visual & image overhaul report

Date: 28 November 2026

## 1. Design system

Reworked the existing Tailwind 4 theme in `src/app/globals.css`:

- Palette: Forest Ink `#20352B`, Deep Moss `#344C3B` (mapped through the existing forest/moss tokens), Botanical Green `#657B50`, Sage `#A7B69A`, Mist Green `#E8EDE4`, Warm Ivory `#F7F5EF`, Paper White `#FFFEFA`, Bark Brown `#80664B`, Clay `#C47D5A`, Muted `#68736A`, Border `#DDE2D8`.
- Typography: Newsreader (display serif) + Inter (body), self-hosted via Fontsource so there is no third-party font request or layout shift.
- Radius: 6–10 px buttons, 10–14 px cards, pills only for taxonomy/severity.
- Surface hierarchy: ivory page background, paper cards, mist section bands.
- Contrast fixes: small green labels now use Forest Ink at 75–80% rather than Botanical Green; the hero accent is Clay at display size; footer small text raised to 65% cream.

## 2. Components and pages redesigned

### Cards (each content type now has its own structure)

| Component | Design |
|---|---|
| `PlantCardItem` | Portrait 4:5 field-guide card, italic scientific name above common name, taxonomy line, light/humidity panel, group label in the image corner |
| `MaterialCardItem` | Horizontal specimen card with square material photo, bark-brown type label, retention/drainage columns |
| `TerrariumTypeCardItem` | Cinematic 3:4 image card with a dark gradient overlay, enclosure label, title, summary and build meta |
| `ScapeCardItem` | Editorial image-first layout with a floating ecosystem tag, serif title, description and build statistics below the image |
| `GuideCardItem` | Compact scan-first row with category, title, excerpt, reading/project time and a square cover thumbnail |
| `ArticleCardItem` | Magazine card: 16:9 editorial image, kicker/date, serif headline, excerpt, author/reading time |
| `ProblemCardItem` | Typographic diagnostic card with a severity-coloured left rule (only high/critical use clay), severity label, summary |
| `GlossaryCardItem` | Compact dictionary row, no large image |
| `IndoorSpaceCardItem` | 4:3 room/scene image, maintenance label, description |
| `ToolCardItem` | Numbered typographic card, no stock image |
| `SubstrateCardItem` | Recipe card with component count and part total instead of a stock photo |

All cards support keyboard focus, have visible hover states that do not hide information, and use fixed aspect ratios to avoid layout shift.

### Pages

- **Homepage** — new asymmetric editorial hero: label, strong serif headline, short description, search, primary/secondary CTAs, four real field-data counters and a large licensed terrarium photograph with an overlapping “featured build” paper card. Below: quick paths, ecosystem gallery, dark field-note band, plant field-guide grid, guide list, tools, materials library, recently updated index, newsletter state.
- **Ecosystem detail** — entirely rebuilt: full-bleed photographic cover with overlay title, enclosure/difficulty/confidence badges, conditions grid, suitable plant groups plus matched plant cards, substrate recipes, numbered setup sequence, maintenance, gallery, common problems, sticky field-parameter sidebar, related builds, sources.
- **Image schema** — `imageWithAlt` now stores alt, caption, creator, source name/URL, licence name/URL, rights status, attribution flag and internal notes. `terrariumType` gained a gallery; `siteSettings` gained homepage hero image/label/featured-build fields.
- **Search** — result rows and the overlay now show thumbnails.
- **Detail pages** — plant, material, article, guide, scape, indoor concept and ecosystem pages render captions and credits from Sanity.
- **Open Graph** — site metadata uses the Sanity hero image when available.

## 3. Image replacement

Source: Wikimedia Commons only, through the Commons API. Accepted licences: CC0, public domain, CC BY, CC BY-SA. No hotlinks; every file is downloaded, uploaded to Sanity and served from the Sanity image CDN.

| Metric | Result |
|---|---:|
| Content cover images in use | 72 |
| Gallery images in use | 12 |
| Homepage hero | 1 |
| Total photographs in use | 85 |
| Image-required records | 124 |
| Coverage | **58.1%** |
| Metadata issues (alt/source/licence/rights) | 0 |
| Licence mix | CC BY-SA 47, CC BY 17, CC0 5, public domain 3 |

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
| Indoor space | 0 / 6 |

### Records still missing photography (52)

- **Plants (3):** Christmas moss, Java moss, Phoenix moss — no Commons file whose title verifies the binomial; common-name aquarium photos were rejected rather than mislabelled.
- **Materials (4):** Akadama, dragon stone, fibreglass mesh, Seiryu stone — search returned unrelated products or statues; rejected. A previous Seiryu statue and coco-fibre machine image were removed.
- **Terrarium types (1):** Mossarium — outdoor moss-garden photos were rejected because they are not container builds.
- **Guides (1):** drainage layers/false bottoms — only an outdoor drainage ditch matched; rejected.
- **Articles (3):** beginner closed terrarium, mould prevention, drainage/substrate — no distinct, correctly matched licensed image found without duplicating another page.
- **Substrates (10), scapes (12), problems (12), indoor spaces (6):** deliberately not assigned generic stock photography. A generic scene would misrepresent a specific recipe, build or symptom. These are listed in `docs/image-audit-report.md`.

One duplicate remains: a fern terrarium photograph is used for both the semi-open ecosystem record and the “Ferns for humid miniature ecosystems” article. Both are directly fern-related; it is recorded here rather than hidden.

## 4. Verification

- `npm run lint` — pass
- `npm run typecheck` — pass
- `npm run test` — 62 unit tests pass
- `npm run build` — pass
- Playwright — 28 passed, 2 skipped by design (desktop-only / mobile-only checks)
- No horizontal overflow at 1440 px, 768 px and 390 px on audited pages
- No console errors on audited pages
- No secret in the client bundle
- Image audit: 0 metadata issues

## 5. Limitations

- This is not a complete photographic archive. 52 records remain explicitly pending; the UI shows a neutral “Photograph pending” surface for them rather than an illustration pretending to be a photo.
- Wikimedia Commons identification is community-maintained. Plant images were limited to file titles containing the binomial, but a spot-check by an editor is still required before treating any image as a definitive species record.
- The remaining scape, problem, substrate and indoor records need original photography or an editor with the ability to verify a specific image against the exact build or symptom.
