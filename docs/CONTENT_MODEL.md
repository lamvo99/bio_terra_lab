# Content model

## Documents

| Type | Purpose | Public route |
|---|---|---|
| `plant` | Unified species records; `plantGroup` covers tropical, fern, moss, aroid, succulent, carnivorous, etc. | `/plants/[slug]`, `/moss`, `/ferns` |
| `material` | Substrate components, drainage, hardscape, fixatives, growing surfaces | `/materials/[slug]` |
| `substrate` | Recipes made of material references and ratios | `/substrates/[slug]` |
| `terrariumType` | Ecosystem formats (closed, open, mossarium, paludarium, …) | `/terrarium-types/[slug]` |
| `scape` | Build plans with plant lists, materials, steps and cost ranges | `/scapes/[slug]` |
| `problem` | Symptom-led troubleshooting entries | `/problems/[slug]` |
| `guide` | Practical guides with prerequisites and steps | `/guides/[slug]` |
| `article` | Longer editorial pieces | `/blog/[slug]` |
| `glossaryTerm` | Definitions | `/glossary/[slug]` |
| `indoorGreenSpace` | Room-scale concepts and palettes | `/indoor-green-spaces/[slug]` |
| `tool` | Metadata for the working calculators/planners | `/tools/[slug]` |
| `author` | Editorial attribution | — |
| `category` | Shared taxonomy with `appliesTo` | — |
| `tag` | Cross-type tags | — |
| `source` | Cited references | — |
| `siteSettings` | Singleton: site copy, contact, announcement, social links | — |

## Why plants are unified

Ferns and mosses share almost every care field with other plants: light, humidity, temperature, moisture, substrate, airflow, toxicity, sources and review date. A single `plant` document with `plantGroup` avoids duplicated schemas, duplicated validation and duplicated queries, while `/moss` and `/ferns` remain distinct routes driven by a locked group filter.

## Common editorial fields

`summary`, `mainImage` (image + required alt when present), `body` (Portable Text), `sources` (references to `source`), `editorialConfidence`, `status`, `lastReviewedAt`, `seo`.

Image objects (`mainImage`, gallery items, inline images) store: image asset + hotspot, alt, caption, creator, source name, source URL, licence name, licence URL, rights status, attribution-required flag and internal notes. Rights status is a controlled enum and `unknown` is blocked when an asset is present. See `docs/IMAGES.md`.

Confidence values:

- `verified`
- `well-supported`
- `community-observation`
- `needs-review`

## Portable Text

Supported blocks: headings 2–4, paragraphs, bullet/number lists, blockquote, inline images with alt and caption, tables, callouts, external links and internal references. Internal references are dereferenced in GROQ so the renderer can build a real internal URL.

## Plants

Key groups: taxonomy, facts, care, relations, editorial, SEO. Temperature is stored as a min/max pair with validation. Toxicity is an enum and defaults to `unknown`; pet safety must not be guessed.

## Materials and substrates

Materials store water retention, drainage, aeration, pH notes, suitable ecosystems, advantages, limitations, safety and preparation. Substrate components are reference + parts, so the calculator can normalise any ratio.

## Scapes and indoor spaces

Scapes record container, dimensions, plant roles, materials, substrate recipe, hardscape, lighting, humidity, maintenance, step sequence and a cost range with region/date note. Indoor spaces add room context, light/humidity considerations, palette colours and a setup guide.

## Validation rules enforced in the Studio

- Titles, slugs and summaries required.
- Slug is required for public types.
- Image alt text required when an image exists.
- Substrate temperature ranges must be ordered.
- SEO fields are length-limited with warnings.
- Only published records appear on the public site.
