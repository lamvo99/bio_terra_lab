# Design system — Living Laboratory

This is the implemented system in `src/app/globals.css`, `src/components/ui/lab.tsx`, `src/components/cards`, `src/components/tools` and the page templates. The fuller rationale and before/after review are in `docs/ui-ux-redesign-report.md`.

## 1. Direction

BioTerraLab is a **botanical field guide crossed with a miniature ecosystem laboratory**: warm paper, specimen labels, glass cloche frames, soil strata, measured environmental data and restrained grow-light accents.

- Data is visual: gauges, strata, specimen labels and climate diagrams.
- The cloche is the signature image frame.
- Light mode is the default for reading; dark mode is designed for evening photography.
- One primary action per view; no generic three-column card wall.
- Borders and paper layers replace heavy shadows.

## 2. Colour tokens

Defined as CSS variables and exposed to Tailwind with `@theme inline`.

| Token | Light | Dark | Role |
|---|---|---|---|
| `page` | `#F8F5EC` | `#0B1511` | Page background |
| `surface` | `#FFFDF8` | `#122119` | Cards, panels, inputs |
| `sunken` | `#E9EFE3` | `#1A2C21` | Recessed bands, field notes |
| `ink` | `#1F3028` | `#E8F0E5` | Primary text |
| `muted` | `#59685D` | `#A4B6A7` | Secondary text |
| `line` | `#D9E1D2` | `#2A4033` | Borders/hairlines |
| `brand` | `#1F3D2F` | `#1F3D2F` | Brand/dark action surface |
| `leaf` | `#47702F` | `#9AD7A3` | Links, active states |
| `chlorophyll` | `#A9D178` | `#B7E08A` | Primary action/live data |
| `growlight` | `#8A5BB5` | `#C99BEA` | Secondary lab signal |
| `warm` | `#8F5230` | `#D8AD82` | Specimen/earthy metadata |
| `toxic` | `#9B3F26` | `#E59470` | Toxicity/caution |
| `warning` | `#7D5A1C` | `#DBB870` | Warning text/rules |
| `danger` | `#963827` | `#E59470` | Destructive/error |
| `data-light` | `#D99A32` | `#F2C266` | Light gauge |
| `data-humidity` | `#2D7385` | `#7CC3D6` | Humidity gauge |
| `data-warm` | `#C9823E` | `#D08A3A` | Temperature gauge |
| `inverse` | `#FBF9F2` | `#FBF9F2` | Text on deep/brand panels |

Card accent tokens (`.card-accent-*`) set `--card-accent` and `--card-wash` per content family: plant/sage, ecosystem/clay, material/earth, scape/teal, guide/lilac, article/rose, problem/terracotta, tool/sky, substrate/ochre and indoor/moss. Tiles, top rails and hover borders use the same pair, with dimmed variants in dark mode.

Rules:

- `data-theme="light|dark"` is set on `<html>` before paint and persisted under `bioterralab:theme`.
- Text always accompanies colour: gauge labels, severity labels, toxicity words.
- `warm` is darkened for small text on `sunken`; the brighter `#C47D5A` clay is reserved for large accents and card rails.
- `leaf` is not used as small text on `deep`; use `chlorophyll` there.
- Semantic tokens are used instead of scattered hex values; hard-coded values remain only inside SVG illustration definitions.

## 3. Typography

- **Fraunces Variable** — display/editorial headings; SOFT 100, WONK 1, opsz 48.
- **Hanken Grotesk Variable** — body/UI.
- **IBM Plex Mono** — specimen labels, measurements, scientific metadata, dates, tool numbers.
- Self-hosted through Fontsource; Vietnamese/Latin-extended subsets included.
- Body: 16–17 px, line-height 1.65–1.75. Article measure 46 rem. Page container 84 rem.
- Scientific names are italic; labels are mono uppercase with 0.12–0.18em tracking.

## 4. Spacing, radius and surfaces

- Page padding: 20 px mobile, 32 px tablet, 40 px desktop.
- Section rhythm: 64–80 px; cards use 16–24 px internal padding.
- Radii: 4 px small controls, 10 px inputs/buttons, 14 px panels, 20 px listing cards, cloche arch on plant imagery.
- Surfaces: `page` → `surface` cards → `sunken` recessed bands. Borders are 1 px `line`.
- Listing cards use `card-lab`: rounded surface, soft shadow, a 3 px accent rail, a pastel bottom wash and a labelled accent tile (PL, EC, MT, SC, GD, AR, PR, RM, SB or tool number).
- `card-lab` lifts by 3 px on hover/focus-within, deepens its shadow and tints its border with the family accent. Overlays and comboboxes use `shadow-lift`.

## 5. Core components

| Component | Rule |
|---|---|
| `ClocheFrame` | Arched frame + glass highlight; label; optional caption |
| `SpecimenLabel` | Mono key/value rows; family/origin/habit/review |
| `ParamGauge` | Six segments; text value above; light/humidity/temp/difficulty tones |
| `StrataSection` | SVG depth-scaled layers + legend; explicit CMS layers or recipe fallback |
| `BotanicalPlate` | Labelled illustration when a plant photo is missing; never a fake photo |
| `EcosystemDiagram` | Climate diagram for missing ecosystem photography |
| `RoomPlacementDiagram` | Top-down room/window/furniture diagram |
| `LabBench` | Measurement-grid container; input/output columns |
| `Chip` | Filter/action chip with optional count and active state |
| `FieldNote` | One editorial note per page |
| `Callout` | Note/warn/danger, text-first |
| `ThemeToggle` | Accessible light/dark switch in header and mobile menu |
| `GuideChecklist` | Interactive “Before you start” checklist |

## 6. Card principles

| Type | Signature |
|---|---|
| Plant | 4:5 cloche, italic scientific name, three gauges, safety footer |
| Material | Horizontal specimen card, square image, retention/drainage |
| Substrate | Component-texture strip + parts total + recipe meta |
| Ecosystem | Image or climate diagram, enclosure/build specimen label |
| Scape | Image or strata cross-section + layer legend |
| Guide | Scan-first row, optional thumbnail, difficulty/time |
| Article | Magazine card; text-first feature card when no photo |
| Problem | Typographic diagnostic card with severity rule |
| Glossary | Dictionary row, no image |
| Indoor | Image or room-placement diagram |
| Tool | Numbered typographic index/feature panel |

All listing cards share the `card-lab` surface and a family accent pair. The accent tile is the card’s signature mark; it is decorative (`aria-hidden`) so it never replaces the visible title or metadata. Cards keep their existing link structure and heading order.

## 7. Page-family treatments

- **Homepage:** six blocks, only the hero uses a full dark band; live calculation in the lab bench.
- **Directories:** page header, chip row, filter disclosure on mobile, type-specific cards.
- **Details:** breadcrumb, editorial header, cloche/specimen or diagram, one field note, sources, related content.
- **Tools:** `LabBench` input/output, visual score bars/matrix, method note.
- **Policy pages:** shared policy rail, updated date, editorial prose.
- **404:** field-note panel, no fake image.

## 8. Responsive

Tested at 1440, 1024, 768, 390, 360 and 320 px. One column below 640 px; two columns at 640–1023; three/five-column compositions from 1024/1280. Mobile filters disclose; theme toggle moves into the mobile menu at the narrowest widths. No horizontal overflow.

## 9. Accessibility

- Semantic landmarks, main-before-footer HTML, heading order repaired.
- Visible `:focus-visible` outline; skip link.
- Every icon-only control has an accessible name; dialogs/comboboxes manage focus and keyboard.
- Axe: 0 WCAG 2.2 AA violations across 9 routes × light/dark.
- Lighthouse: 100 accessibility on representative routes.
- Reduced motion respected; colour never sole carrier of meaning.
