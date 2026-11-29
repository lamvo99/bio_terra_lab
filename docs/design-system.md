# Design system — Botanical Editorial / Living Field Guide

This document describes the system actually implemented in `src/app/globals.css`, `src/components/ui`, `src/components/cards`, and the page templates. It is not an aspirational specification.

## 1. Visual direction

BioTerraLab should read as a natural-science journal with the visual confidence of a botanical field guide:

- Warm paper surfaces, forest-ink typography, real photography.
- Serif display type for editorial hierarchy; sans-serif for UI, data and metadata.
- Dense enough to be useful, never a generic white SaaS dashboard.
- Asymmetric compositions where they help discovery; strict grid where users compare data.
- Photography carries emotion; it is never replaced by decorative illustration.

Anti-patterns: neon green, gradient blobs, glassmorphism, every card rounded, every section a 3-column card grid, empty minimal pages.

## 2. Color tokens

Defined in `@theme` in `src/app/globals.css`.

| Token | Value | Role |
|---|---|---|
| `--color-forest` / Forest Ink | `#20352B` | Primary text, dark bands, primary UI |
| `--color-deep-forest` | `#16261E` | Hero overlays, footer, featured panels |
| `--color-moss` / Botanical Green | `#657B50` | Accent lines, large accents, selected states |
| `--color-sage` | `#A7B69A` | Secondary accents, separators, numerals |
| `--color-mist` | `#E8EDE4` | Section bands, image placeholders, soft surfaces |
| `--color-cream` / Warm Ivory | `#F7F5EF` | Page background |
| `--color-paper` | `#FFFEFA` | Cards, reading surfaces |
| `--color-earth` / Bark | `#80664B` | Material accents, category labels |
| `--color-clay` | `#C47D5A` | Sparse warm accent; borders and rules |
| `--color-clay-ink` | `#B26A47` | Darkened Clay for large display text (3.8:1) |
| `--color-charcoal` | `#242923` | Body text |
| `--color-muted` | `#626E64` | Secondary text; 4.7:1 on mist, 5.3:1 on paper |
| `--color-border` | `#DDE2D8` | Hairlines, card borders |

Rules enforced:

- Small green labels use `text-forest/75` or `text-forest/80`, not Botanical Green, because `#657B50` on ivory is ~3.9:1.
- Clay is used for the large hero italic and danger/warning rules only; the hero uses the darkened `clay-ink` because the base Clay measured 2.99:1 on ivory, just below the 3:1 large-text threshold. Small clay text was replaced with Bark.
- Severity and status always include a text label, not colour alone.
- Dark sections use cream at ≥60% opacity for small text; 45% was removed after contrast review.

## 3. Typography

- Display/editorial: **Newsreader Variable** (`--font-display`), self-hosted via Fontsource.
- Body/UI: **Inter Variable** (`--font-sans`), self-hosted.
- Body: 16 px base, line-height 1.65; long-form uses 17 px / 1.75.
- Article measure: `46rem` (`container-reading`), roughly 68–72 characters.
- Page width: `84rem` (`container-page`).
- Hierarchy:
  - Hero H1: 2.9–4.5 rem, leading 0.94–1.05.
  - Section H2: 1.5–2 rem display.
  - Card H3: 1.2–1.75 rem.
  - Eyebrow: 11 px, 600 weight, 0.16em tracking, uppercase, rule line.
  - Metadata: 11–13 px, muted.
- Scientific names are italic display text at 80% forest.
- Numerals in calculators use font-mono where alignment matters.

Avoid oversized headings that push actions below the fold; mobile H1 is capped at 2.9 rem.

## 4. Layout and spacing

- Page container: 84 rem max, 20 px mobile padding, 32 px tablet, 40 px desktop.
- Article container: 46 rem.
- Section rhythm: 56–80 px vertical on mobile/desktop; `py-16` is the default section.
- Grid: 1 column mobile, 2 tablet, 3 desktop unless a content type defines a different composition.
- Homepage ecosystems use an asymmetric grid: the first card spans two columns on ≥640 px.
- Cards use 20 px gutters and 36 px row gaps; reading sections use 32–56 px.
- Radius: 6 px small controls, 10 px cards/inputs, 14 px large panels. No pill cards; pills only for badges/taxonomy.
- Elevation: borders first. `shadow-soft` is reserved for overlays and the hero metadata panel.

## 5. Responsive breakpoints

Tailwind defaults:

- `sm` 640 px — two-column cards.
- `md` 768 px — two-column editorial splits, legal/support layouts.
- `lg` 1024 px — three-column databases, sticky sidebars, wide ecosystem card.
- `xl` 1280 px — header navigation appears; below that the mobile menu is used.
- `2xl` 1536 px — no additional layout changes.

Tested widths: 1440, 1024, 768, 390, 360 (final QA). No horizontal overflow.

## 6. Image treatment

- All images have a defined aspect ratio per role:
  - Plant: 4:5 for all groups, with 16:10 no-photograph plates.
  - Material: square.
  - Ecosystem: 3:4 portrait, 21:10 when featured/wide; hero 21:9 desktop.
  - Scape: 16:10.
  - Article: 16:9; guide thumb: square.
  - Indoor: 4:3.
- `object-fit: cover` with Sanity hotspot; alt text from CMS.
- Hero/LCP images use `loading="eager"` + `fetchPriority="high"`; all others lazy.
- Sanity CDN supplies responsive `srcSet` at 400/640/900/1200/1600/2000 px; no custom Next image loader (avoids server/client function props).
- Missing images use a deep-forest “No verified photograph” plate on cards, with a hairline frame and cream label. Large detail heroes are omitted in favour of a text note; never a generated illustration pretending to be a photo.
- Image credits render creator, source link and licence from Sanity.

## 7. Card principles

Each content type has a distinct composition:

| Type | Signature |
|---|---|
| Plant | Field-guide 4:5 portrait; moss and fern variants change labels and metadata, not the image plate |
| Moss | Bryophyte label, humidity/light only, compact footer |
| Fern | Growth habit line, two-column care footer |
| Material | Horizontal specimen card, square image, Bark label |
| Substrate | Component-texture triptych, part total, recipe meta |
| Ecosystem | Image-led overlay card; featured variant spans two columns |
| Scape | Large photographic card; dark “build plan” fallback when no photo |
| Guide | Scan-first row, optional square thumbnail |
| Article | Magazine card with kicker/date and excerpt; a text-first forest feature card when no photograph exists |
| Problem | Typographic diagnostic card with severity rule |
| Glossary | Dictionary row, no image |
| Indoor | Architectural image card; dark text plate when no photo |
| Tool | Typographic list/feature panel, no stock image |

## 8. Page-family treatments

- **Directories** (plants, materials, substrates, scapes, guides, blog, problems, indoor, glossary): a page header, a filter/utility band, then the type-specific card grid. Filters collapse to a labelled disclosure below 1024 px and auto-open when active.
- **Details** (plant, material, substrate, ecosystem, scape, guide, article, problem, glossary, indoor): breadcrumb, editorial header, content column plus a sticky context rail where useful. A real image is shown only when an asset exists; otherwise the page continues with an explicit no-photograph note.
- **Tools**: a featured worked example, then a numbered calculator index and planner panels. No stock imagery.
- **Policy pages**: privacy, terms and affiliate disclosure share the policy rail and last-updated block; editorial policy keeps its “in short” sidebar and links to the other policies.
- **404**: a deep-forest field-note panel with a typographic 404, not a fake specimen image.

## 9. Buttons, links and forms

- Primary: Deep Moss/Forest background, paper text, 10 px radius, clear hover, disabled 55% opacity.
- Secondary: transparent with forest border; ghost: text only.
- Links in prose use forest with sage underline, offset 0.2em.
- Inputs: 10 px radius, paper background, 1 px border, forest focus border.
- All form controls have visible labels (not placeholder-only), unit suffixes, and inline error text linked with `aria-describedby`.
- Tool results use `aria-live="polite"`; validation errors are real alerts.

## 10. Focus and accessibility

- Global `:focus-visible` outline: 2 px forest with 3 px offset.
- Skip link to `#main`; main is focusable (`tabIndex={-1}`).
- Search dialog traps Tab, closes on Escape, supports arrow keys and Enter, and has a labelled listbox.
- Severity is conveyed by a text label plus a left rule; colour is never the only signal.
- Reduced motion: global media query reduces animation/transition durations.
- Lighthouse homepage: Accessibility 100, Best Practices 100, SEO 100.

## 11. Correct and incorrect usage

Correct:

- A dark hero band with a licensed terrarium photo, one primary CTA and a paper metadata panel.
- A plant card with the scientific name above the common name and two care columns.
- A material card with a square photo and Bark category label.
- A section that uses mist background to separate editorial bands.

Incorrect:

- Using the same 3-column image/title/excerpt card for plants, materials, articles and glossary terms.
- Putting Botanical Green 12 px text on ivory.
- Using a generic terrarium photo as a specific scape or a healthy leaf as a disease symptom.
- Filling an empty image slot with an AI illustration and labelling it as a photograph.
- Making every card 24 px rounded with a large shadow.
- Adding a section solely to fill the page.
