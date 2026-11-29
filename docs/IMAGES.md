# Image standards and workflow

BioTerraLab treats photography as evidence, not decoration. Every published image must have a verifiable rights status, a source and descriptive alt text. Placeholder illustrations must never look like documentary photography.

## Sanity model

Every `imageWithAlt` object stores:

| Field | Purpose |
|---|---|
| `image` | Sanity image asset with hotspot / focal point crop |
| `alt` | What is actually visible; required when an asset exists |
| `caption` | Context the alt cannot carry; must not repeat the alt |
| `creator` | Photographer or creator, exactly as credited by the source |
| `sourceName` | e.g. Wikimedia Commons, Unsplash, BioTerraLab Studio |
| `sourceUrl` | Link to the original file page (never a hotlinked image) |
| `licenseName` | e.g. CC BY-SA 4.0, CC0, Unsplash License |
| `licenseUrl` | Link to the licence text |
| `rightsStatus` | Controlled enum, see below |
| `attributionRequired` | True for CC BY / CC BY-SA; false only for CC0 / public domain |
| `internalNotes` | Editorial notes, identification caveats, crop notes |

Rights statuses: `verified_free`, `public_domain`, `cc0`, `cc_by`, `cc_by_sa`, `licensed`, `permission_required`, `unknown`.

Validation blocks publishing an image with `rightsStatus: unknown` or without alt text.

## Import pipeline

`scripts/sanity/import-images.ts` sources photography from Wikimedia Commons through the Commons API.

Safety rules in the importer:

- Accepts only CC0, public domain, CC BY and CC BY-SA files.
- Requires bitmap files at least 900 × 600.
- For plants, the Commons file title must contain the species binomial.
- For materials, the file title must contain the material terms.
- Rejects film posters, maps, diagrams, drawings and other non-photographic media.
- Downloads the 1800 px thumbnail, uploads it to Sanity, then stores creator, source and licence metadata.
- Never hotlinks: the production site reads only the Sanity image CDN.

```bash
npm run images:import:dry          # plan only
npm run images:import              # import missing covers
npm run images:import -- --type=plant
npm run images:import -- --id=material-coco-coir --term="coconut coir" --force
npm run images:import -- --id=material-seiryu-stone --clear
npm run images:audit               # coverage + metadata report
```

`--clear` requires an explicit `--id` so documents cannot be wiped in bulk.

## Coverage and audit

`scripts/sanity/image-audit.ts` writes `docs/image-audit-report.md`:

- published documents with and without a cover image
- coverage by content type
- missing alt text, source, licence or rights status
- gallery image count and metadata issues
- rights status distribution
- the exact list of records still missing photography

## Editorial rules

- Do not assign a generic photograph to a specific scape, problem or indoor concept. A generic scene would misrepresent the build or symptom. Indoor concepts may use a representative interior photograph only when the source clearly depicts that setting.
- Do not label a genus-level photo as a species. For plants, only import when the source file title matches the binomial.
- Wikimedia Commons identification is community-maintained. The importer stores the file page and an internal note asking editors to spot-check species records.
- Do not reuse one image across unrelated species or materials.
- Do not use AI-generated imagery as a species, symptom or material record.
- If no suitable image exists, keep the labelled “No verified photograph” plate and list the record in the audit report.

## Frontend behaviour

- Sanity images are served through the Sanity image CDN with responsive widths and `next/image` sizing.
- Hero/LCP images use `priority`; below-the-fold images lazy-load.
- Captions and credits are rendered from Sanity metadata via `ImageCredit`.
- Missing images show a clearly labelled deep-forest “No verified photograph” plate on cards, and detail pages continue with an explicit note instead of reserving an empty hero. Never a generated illustration pretending to be a photo.
- Open Graph images come from the site hero image when available.
