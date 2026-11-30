# UI/UX redesign report — Living Laboratory

Date: 29 November 2026  
Build reviewed: production build at `http://localhost:3000`  
Concept: **Phòng thí nghiệm sống / Living Laboratory**

> **Refresh note (30 November 2026):** the light palette was brightened, listing cards gained family accent rails and tiles, and the canonical host moved to `https://www.bioterralab.space`. See `docs/visual-refresh-report.md`. The structural rationale below still applies.

## 1. Diagnosis

The previous interface had a coherent warm palette and careful typography, but it still read as a content site with a repeated section rhythm and repeated card patterns. The audit called out six structural problems:

1. Image-led promises were not met: scapes, some ecosystems and indoor concepts had no visual, and the fallback was a developer-facing placeholder.
2. The homepage repeated eyebrow → slogan → description → card grid across too many sections.
3. Plant cards mixed three metadata formats and repeated environmental values.
4. Tools looked like forms next to paragraphs, not instruments on a bench.
5. Editorial and data pages used the same paper-card language.
6. Light/dark theme and semantic data colours were absent.

The redesign responds with a laboratory field-guide system rather than a new skin on the same grid.

## 2. Design system

### 2.1 Visual principles

- **Data is decoration.** Light, humidity, temperature, difficulty and toxicity are shown as measured strips and specimen labels, not prose alone.
- **The glass is the frame.** Plant and hero imagery sits inside an arched cloche frame. It is the one shape that belongs to this subject and not to a generic dashboard.
- **Light for reading, dark for looking.** Light mode is the default for long reading and data tables. Dark mode is a first-class theme for evening viewing and photography.
- **One accent action per view.** Chlorophyll / bioluminescent green is reserved for the primary action and live data. Grow-light violet is a secondary laboratory signal.
- **Paper, with a soft lift.** Paper layers are separated with hairlines and tone changes; listing cards add a restrained shadow and an accent rail so families read apart without becoming a generic card wall.

### 2.2 Colour tokens

Defined as CSS variables in `src/app/globals.css` and exposed to Tailwind through `@theme inline`.

| Token | Light | Dark | Role |
|---|---|---|---|
| `page` | `#F8F5EC` | `#0B1511` | Page background |
| `surface` | `#FFFDF8` | `#122119` | Cards, panels, inputs |
| `sunken` | `#E9EFE3` | `#1A2C21` | Recessed bands, field notes |
| `ink` | `#1F3028` | `#E8F0E5` | Primary text |
| `muted` | `#59685D` | `#A4B6A7` | Secondary text |
| `line` | `#D9E1D2` | `#2A4033` | Hairlines and borders |
| `brand` | `#1F3D2F` | `#1F3D2F` | Brand/dark action surface |
| `leaf` | `#47702F` | `#9AD7A3` | Links, active states |
| `chlorophyll` | `#A9D178` | `#B7E08A` | Primary action / live data |
| `growlight` | `#8A5BB5` | `#C99BEA` | Secondary lab signal |
| `warm` | `#8F5230` | `#D8AD82` | Specimen/earthy metadata |
| `toxic` | `#9B3F26` | `#E59470` | Toxicity / caution |
| `data-light` | `#D99A32` | `#F2C266` | Light gauge |
| `data-humidity` | `#2D7385` | `#7CC3D6` | Humidity gauge |

The theme is applied with `data-theme="light|dark"` on `<html>`. The theme is initialised before paint by a small inline script, persisted under `bioterralab:theme`, and never blocks rendering when storage is unavailable.

### 2.3 Typography

- **Fraunces Variable** — display and editorial headings, with SOFT/WONK/opsz settings for a slightly botanical, non-default serif.
- **Hanken Grotesk Variable** — body and UI.
- **IBM Plex Mono** — specimen labels, measurements, dates, family names and data.
- All three are self-hosted through Fontsource and include Vietnamese/Latin-extended subsets.
- Type scale is fluid on headings and fixed for data; body copy is 16–17 px with 1.65–1.75 line height.
- Scientific names are italic in display or mono depending on hierarchy.

### 2.4 Core components

| Component | Purpose | File |
|---|---|---|
| `ClocheFrame` | Arched glass frame for hero/plant imagery; glass highlight and specimen label | `src/components/ui/lab.tsx` |
| `SpecimenLabel` | Mono key/value rows for family, origin, habit, review date | `src/components/ui/lab.tsx` |
| `ParamGauge` | Six-segment environmental strip with text value; never colour-only | `src/components/ui/lab.tsx` |
| `StrataSection` | Data-driven substrate cross-section plus layer legend | `src/components/ui/lab.tsx` |
| `BotanicalPlate` | Clearly labelled botanical illustration for missing plant images | `src/components/ui/lab.tsx` |
| `EcosystemDiagram` | Climate diagram for missing ecosystem photography | `src/components/ui/lab.tsx` |
| `RoomPlacementDiagram` | Top-down room/window/furniture placement diagram | `src/components/ui/lab.tsx` |
| `LabBench` | Measurement-grid container for tools | `src/components/ui/lab.tsx` |
| `Chip` | Filter/action chip with count and active state | `src/components/ui/lab.tsx` |
| `FieldNote` | One editorial note per page, not scattered callouts | `src/components/ui/lab.tsx` |
| `Callout` | Note/warning/danger with explicit text | `src/components/ui/lab.tsx` |
| `ThemeToggle` | Accessible light/dark toggle with persistence | `src/components/layout/theme-toggle.tsx` |
| `GuideChecklist` | Checkbox-based “Before you start” list | `src/components/content/guide-checklist.tsx` |
| `MiniVolume` | Live homepage volume calculation using the tested formula module | `src/features/tools/components/mini-volume.tsx` |

The existing `Button`, `Badge`, `EmptyState`, `Notice`, cards and filters were migrated to semantic tokens instead of duplicating them.

## 3. Page changes

### Homepage

Reduced from roughly ten repeated sections to six distinct blocks:

1. Dark cloche hero with search, “Design a scape”, plant database and a single field-data line. Statistics panel and “Where to start 01–02–03” block removed.
2. Ecosystem chooser with six visual specimens and specimen labels.
3. Plant bench with filter chips and four plant cards using the cloche + three gauges.
4. Lab bench with one live calculation and a five-step workflow.
5. Build gallery using strata cross-sections for builds without photography.
6. Field notes + Blog link + newsletter replacement.

The large “Field note 01” quote, materials section and “Recently updated” block were removed from the homepage.

### Plant database and plant detail

- One `PlantCardItem`: 4:5 cloche, scientific name, common name, light/humidity/difficulty gauges, safety line.
- Quick chips: Moss, Ferns, Low light, Pet safe, Easy. Mobile filters remain in a disclosure; select labels now match card labels.
- Default sort is “Recommended”; legacy `beginner` records are treated as Easy and migrated in content.
- Detail pages use a split specimen header: cloche on the left, name, summary, gauges, actions and specimen label on the right.
- Environmental values appear once. Care notes cover light/humidity notes, moisture and substrate without repeating the grades.
- “Add to Scape Builder” and “Check compatibility” actions are present.
- Single `FieldNote` replaces repeated “at a glance” and certainty boxes.

### Scape library and detail

- Text-only “build plan” cards replaced by data-driven `StrataSection` diagrams and layer legends when no photograph exists.
- Detail pages show an annotated substrate cross-section, planting plan, build sequence and “Rebuild this scape”.
- Peat Bog Study and Tiny Taiga are reclassified to the new `bog` and `temperate-open` ecosystem records.

### Tools

- Every tool runs inside a `LabBench`: input on the left, measured output on the right, mm grid behind.
- Homepage embeds a live volume calculation using the same library formula.
- Compatibility checker now uses an accessible combobox with search, thumbnails, selected chips, arrow/Enter/Escape support, an environment-fit matrix and score bars.
- Tool numbering is zero-padded from 01 to 08; planners are 07/08.
- Scape Builder accepts `?scape=` and `?plant=` presets.

### Guides, Blog, indoor and policy pages

- Guide headings get readable slug anchors and a shared TOC; “Before you start” is an interactive checklist.
- Blog naming is consistent in navigation, page title, cards and footer; the URL remains `/blog` to preserve SEO.
- Indoor concepts get room placement diagrams even when no photograph exists.
- Privacy, terms and affiliate disclosure share a policy rail and updated metadata.
- 404 uses a designed field-note panel instead of a fake image slot.

## 4. Responsive decisions

- 1440: asymmetric hero, 5-across plant bench, 2-column build gallery.
- 1024: two-column lab bench, 3-across directories, filters still visible.
- 768: two-column cards, stacked hero, filter disclosure.
- 390 / 360 / 320: single column, compact gauge stacks, filter disclosure, theme toggle inside the mobile menu, no horizontal overflow.

Strata sections and gauges scale vertically rather than shrinking labels. The mobile header hides the theme toggle in the bar and repeats it inside the menu to keep the bar usable at 320 px.

## 5. Accessibility and performance decisions

- Semantic landmarks: header, main, footer; main is before footer in server HTML.
- Heading order repaired with section `h2`s; card titles remain `h3` under real sections.
- All interactive controls have visible labels; icon-only controls have accessible names.
- Combobox implements `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant` and keyboard selection.
- Theme toggle has `aria-pressed`, a descriptive name and persisted preference.
- Focus outline uses the leaf token at 2 px with 3 px offset.
- Reduced-motion media query retained.
- Text and data are always accompanied by labels; colour is never the only channel.
- Automated axe audit: 9 routes × light/dark = 16 runs, 0 WCAG 2.2 AA violations.
- Lighthouse: Accessibility 100, Best Practices 100, SEO 100 on home, plants, plant detail, compatibility, blog and scapes.

## 6. Before / after evidence

The previous build screenshots remain at the root of `screenshots/` (for example `home-desktop.jpg`, `plants-desktop.jpg`). The redesigned build is in `screenshots/redesign/`:

| Area | Before | After |
|---|---|---|
| Homepage | `screenshots/home-desktop.jpg` | `screenshots/redesign/home-light.jpg`, `home-dark.jpg` |
| Homepage mobile | `screenshots/home-mobile.jpg` | `screenshots/redesign/home-mobile.jpg` |
| Plant database | `screenshots/plants-desktop.jpg` | `screenshots/redesign/plants-desktop.jpg`, `plants-mobile.jpg` |
| Plant detail | `screenshots/plant-detail-desktop.jpg` | `screenshots/redesign/plant-detail.jpg` |
| Scape library | `screenshots/scapes-desktop.jpg` | `screenshots/redesign/scapes-desktop.jpg` |
| Scape detail | `screenshots/scape-detail-desktop.jpg` | `screenshots/redesign/scape-detail.jpg` |
| Tools | `screenshots/tools-desktop.jpg` | `screenshots/redesign/tools-desktop.jpg` |
| Compatibility | `screenshots/tool-*-desktop.jpg` | `screenshots/redesign/compatibility.jpg` |
| Guide | `screenshots/guide-detail-desktop.jpg` | `screenshots/redesign/guide.jpg` |
| Blog | `screenshots/blog-desktop.jpg` | `screenshots/redesign/blog.jpg` |
| Indoor | `screenshots/indoor-spaces-desktop.jpg` | `screenshots/redesign/indoor.jpg` |
| Search | `screenshots/search-results-desktop.jpg` | `screenshots/redesign/search.jpg` |

## 7. Limitations

- 53 image-required records still lack a verified photograph. The interface uses labelled botanical/climate/strata/room diagrams, not fake photography.
- The custom domain is not connected; the Vercel URL is the current production origin.
- No real named author has been supplied, so bylines remain organisational rather than invented Person data.
- Four Guide/Blog topic overlaps still need an editorial merge decision; no content was deleted.
- Dark-mode axe and Lighthouse checks were run on representative routes; every route was crawled for status and images, but not every long-form article was manually read in both themes.
