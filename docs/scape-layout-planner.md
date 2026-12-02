# Scape Layout Planner — functional and technical specification

Date: 30 November 2026  
Route: `/scapes/planner`  
Component: `src/features/scapes/components/scape-layout-planner.tsx`

## 1. Purpose

The Scape Layout Planner turns the existing scape form into a measured, spatial planning tool. It answers the question a shopping list cannot:

> Will these plants, hardscape and access zones actually fit inside this enclosure?

It is deliberately **not** a climate simulator, structural calculator, animal-welfare checker or photoreal renderer.

### Goals

- Let a user set the internal dimensions and substrate depth of a terrarium.
- Place plants and hardscape at **1 cm scale** on a top-down plan.
- Inspect the same plan as a **front section** to see height and substrate.
- Detect objects that leave the tank, exceed the height or sit inside the substrate.
- Detect overlaps and mixed light/humidity/temperature requirements.
- Calculate substrate quantities from the existing recipe library.
- Save multiple layouts locally, import/export JSON, export SVG and print.
- Work on desktop, tablet and mobile; keyboard operable; no account.
- Preserve the Living Laboratory design system and semantic tokens.

### Non-goals

- No temperature, humidity, airflow, UV, evaporation or plant-growth simulation.
- No load-bearing, glass-thickness or stand calculation.
- No animal-welfare or species-compatibility decision.
- No photoreal 3D or AI rendering.
- No invented plant sizes, prices or product dimensions.
- No cloud account or cross-device sync.

## 2. User stories

1. **Measure a tank.** I can set internal width, depth and height and see the floor plan update.
2. **Place a plant.** I can search/filter the plant catalog and add a plant.
3. **Move in scale.** I can drag, nudge, rotate and resize an object.
4. **Check clearance.** I can see when an object leaves the tank, hits the ceiling or sits inside the substrate.
5. **Check plant mix.** I can see the light/humidity/temperature range of the selected plants.
6. **Check height.** I can switch to the section view and see the substrate, plant heights and available headroom.
7. **Price the substrate.** I can choose a recipe and see component quantities with 10% waste.
8. **Return later.** My layouts are saved in this browser, and I can restore one after a reload.
9. **Share/backup.** I can export JSON/SVG and print the plan; I can import the JSON on another device.
10. **Start from a build.** I can load a published scape preset's dimensions and build details.
11. **Start from a plant.** "Plan this plant in a scape" opens a draft named after the plant and filters the catalog to its group.

## 3. Screen structure

```
Page header (breadcrumbs, title, intro, badges)
Planner toolbar
  name · saved status · My layouts · New · undo/redo
  Export JSON · Export SVG · Import · Print · Copy JSON
Workspace
  left: view toolbar, canvas, keyboard help
  right: Add / Item / Build / Check panel
```

### 3.1 Canvas

- **Top view:** tank width × depth; x from left, z from back. Grid 1 cm, 5 cm or free.
- **Section view:** tank width × height; x from left, y above the floor. Substrate band at the bottom.
- Objects are DOM buttons over a CSS grid, not a canvas element. This keeps them keyboard-focusable and screen-readable.
- Labels can be hidden; object hover/title always includes dimensions.
- Selected object: ink outline; warning object: dashed red outline; out-of-bounds object: reduced opacity.
- Empty state explains how to add the first object.

### 3.2 Add panel

- Plant/hardscape tabs.
- Search by plant name, scientific name or group.
- Filters: plant group, light level, pet-safe.
- Plant rows show thumbnail, group, recorded mature size, light/humidity and pet safety.
- Hardscape rows show a planning shape, description and default dimensions.
- Add is disabled at 100 objects.
- Plants are added as **neutral planning blocks**, not as their outdoor mature size. See §5.

### 3.3 Item panel

- Plant metadata and a link to the species record.
- Recorded mature size and an explicit **Use recorded size** action.
- Width/depth/height, X/Z/Y, rotation.
- Scale ±10%, rotate ±15°, centre, place on substrate, duplicate, remove.
- Object-level warnings.
- If nothing is selected: plan summary, hints and open notes.

### 3.4 Build panel

- Optional published scape preset.
- Name.
- Internal width/depth/height (20–240 cm).
- Substrate depth (1–40 cm, below tank height).
- Ecosystem, substrate recipe, hardscape style, lighting.
- Derived plant groups.
- Fit objects / clear layout.
- Tank volume, usable volume, substrate volume and recipe quantities.

Changing the substrate depth moves objects that were sitting on the old substrate surface. Changing the tank size does **not** scale objects; it keeps their real centimetre dimensions and shows warnings for anything left outside. “Fit objects” clamps them back inside where possible.

### 3.5 Check panel

- Compatibility snapshot: plant count, light range, humidity range, temperature overlap, plant cover, pet-safe/toxic counts, estimated-size count.
- Warnings with “Select object →”.
- Plant list grouped by species with quantities.
- Explicit limitations.

## 4. Data model

```ts
type LayoutPlan = {
  version: 1;
  settings: {
    name: string;
    widthCm: number;
    depthCm: number;
    heightCm: number;
    substrateCm: number;
    ecosystem: string;
    recipeId: string;
    hardscape: string;
    lighting: string;
  };
  items: LayoutItem[];
  updatedAt: string;
};

type LayoutItem = {
  id: string;
  source: "plant" | "hardscape";
  refId: string;        // Sanity plant _id, or a hardscape catalog id
  name: string;
  widthCm: number;
  depthCm: number;
  heightCm: number;
  xCm: number;          // centre from left wall
  zCm: number;          // centre from back wall
  yCm: number;          // bottom above floor
  rotation: number;     // degrees
  sizeEstimated?: boolean;
  locked?: boolean;
};
```

### Storage

- Key: `bioterralab:scape-layouts:v1`.
- Shape: `{ version: 1, activeId, projects: [{ id, name, updatedAt, plan }] }`.
- Maximum 12 projects; each plan at most 100 objects.
- Autosave is debounced by 450 ms.
- If `localStorage` is unavailable, the planner stays usable in memory and shows “Local save unavailable”.
- Import limit: 2 MB.
- Every imported plan is validated; invalid files are rejected with a readable message.

### Export

JSON:

```json
{
  "kind": "bioterralab-scape-layout",
  "version": 1,
  "unit": "cm",
  "exportedAt": "…",
  "plan": { "...": "..." }
}
```

SVG/print: current view (top or section), tank frame, grid, substrate, items, dimensions and object list. Print opens a standalone print sheet so the site chrome is not printed.

## 5. Plant sizing policy

Mature-size records on BioTerraLab often describe an **outdoor, unpruned** plant. Directly placing a 300 cm spread into a 60 cm terrarium would create a false plan and misleading warnings.

Policy:

1. Add a plant as a neutral planning block of 5–20 cm, based on the tank size.
2. Mark it `sizeEstimated: true`.
3. Show the recorded mature size in the item panel as reference.
4. Let the user explicitly **Use recorded size** when that is the size they expect.
5. Never silently substitute an outdoor size for a terrarium size.

Hardscape catalog entries are generic planning volumes (branch, driftwood, river stone, stone cluster, upright stone, cork tube, cork hide, water bowl, bamboo). They are explicitly labelled as planning blocks and can be resized.

## 6. Geometry and warnings

### Coordinates

- 1 unit = 1 cm.
- `x` from the left inner wall; `z` from the back inner wall; `y` from the tank floor.
- Top view maps x → left and z → top.
- Section view maps x → left and y → bottom.

### Rotation

`rotatedExtents` calculates the axis-aligned extents of a rotated rectangle:

```
width  = |cos θ| · w + |sin θ| · d
depth  = |sin θ| · w + |cos θ| · d
```

### Overlap

Separating-axis test (SAT) for two oriented rectangles on the floor plane. Vertical ranges must also overlap. This is exact for rectangles but **not** a plant-canopy or branch-collision model.

- Plant–plant overlap is **info**: canopy overlap may be intentional.
- Hardscape overlap is **warning**.
- Every overlap is explained, not silently blocked.

### Bounds

- Left/right/back/front against the inner walls.
- `y + height` against tank height.
- `y` against substrate depth.
- Out-of-bounds objects are not silently deleted; they are warned about and can be fitted.

### Compatibility

- Light and humidity use `LEVEL_RANK` from the plant records.
- A spread of two or more levels produces a warning.
- Temperature uses the intersection of each plant's min/max range; no intersection produces a warning.
- Missing records are not guessed; the summary says “No records”.
- Plant cover is the sum of plant footprints divided by floor area, capped at 100%; it is explicitly labelled “overlaps counted”.
- Toxicity is shown as counts, not treated as a hard spatial rule.

## 7. Interaction

### Pointer

- Pointer down selects and starts a drag.
- Top view: horizontal/vertical drag changes x/z.
- Section view: horizontal drag changes x; vertical drag changes y (height).
- Grid snapping applies on drop/move.
- Items use `touch-action: none` so touch drags do not scroll the page.
- Pointer capture keeps the drag alive while the item moves.

### Keyboard

| Key | Action |
|---|---|
| Tab | Focus objects and controls |
| Arrow keys | Move 1 cm (Shift: 5 cm) |
| R / Shift+R | Rotate +15° / −15° |
| + / − | Scale 10% |
| Delete / Backspace | Remove selected object |
| Escape | Clear selection |
| Enter/Space | Select the focused object |

### History

- Add, remove, move with keyboard, resize, rotate, settings changes and imports are undoable.
- Drags are committed as one history step.
- History limit: 50 steps.

## 8. Edge cases

- Empty plan: info note, not an error.
- Plant without a mature-size record: neutral block; apply-size button disabled.
- Item larger than the tank: clamp position to centre, warn on bounds.
- Tank resized smaller: objects stay at their real size; warnings and “Fit objects”.
- Substrate raised: objects sitting on the old surface move up.
- Full layout (100 objects): add buttons disabled with a message.
- Full library (12 projects): new/copy/import rejected with a message.
- Corrupt local storage: falls back to a new plan and shows a readable notice.
- Invalid import: rejected without replacing the current plan.
- Browser storage blocked: planner works in memory; export is recommended.
- Pop-up blocked for print: shows a notice.
- Clipboard unavailable: shows a notice; JSON export remains.

## 9. Accessibility

- Objects are real buttons with `aria-label`, `aria-pressed` and keyboard controls.
- Canvas has a group label describing the scape and view.
- Tabs use `role="tablist"` / `role="tab"` and `aria-selected`.
- Save status uses `role="status"` and `aria-live="polite"`.
- Projects modal uses `role="dialog"`, `aria-modal`, labelled heading, Escape and a focused close button.
- Colour is never the only signal: dashed borders, labels, warning text and counts.
- Reduced-motion preference is respected by the global stylesheet.

## 10. Testing plan

Automated:

- Unit: rotated extents, SAT overlap, bounds, clamping, snapping, coverage, free-spot search.
- Unit: neutral plant blocks, hardscape creation, substrate/setting updates, rotate/scale/duplicate/remove.
- Unit: validation, JSON round-trip, warning derivation, compatibility summary.
- Unit: storage read/write/upsert/duplicate/delete, malformed data and throwing storage.
- E2E: add a plant, check the canvas and inspector, switch to section, keyboard move, reload persistence.
- E2E: export JSON download; verify the file contains the plan.
- E2E: plant detail → planner preset.
- Axe: `/scapes/planner` in light and dark.
- Responsive: 320/360/390/768/1024/1440 with no horizontal overflow.

Manual:

- Real mouse drag and touch drag.
- Import a file exported on another device.
- Print preview.
- Screen-reader pass through catalog, canvas objects, inspector and dialog.

## 11. Limits and future work

- No climate, drainage, load, cost or animal-welfare calculation.
- No exact branch/leaf collision; rectangles only.
- No 3D massing or AI render.
- No cloud sync or multi-user sharing.
- No price database; substrate quantities only.
- No automatic species compatibility beyond light/humidity/temperature ranges.
- Future: layer/drainage planning, lighting footprint, cost/BOM, share links, optional 3D massing using the same schema.

## 12. Differences from Geckio Terrarium Studio

Borrowed:

- Three-panel Add/Plan/Object interaction.
- 1 cm/5 cm/free snap and keyboard shortcuts.
- Top/front/side views, section height editing.
- Clearance and overlap warnings with “not exact collision” honesty.
- Local drafts, JSON export, print/render package.

Deliberately different:

- BioTerraLab is plant/habitat-first, not gecko-first.
- No gecko species templates; presets are published scapes and plant records.
- Recorded mature sizes are **reference**, not automatic placement geometry.
- Substrate recipe quantities, compatibility data and import/export are part of the same tool.
- 2D/SVG first; no heavy 3D or AI render dependency.

## 13. Content and deployment note

The live Sanity `tool` document `tool-scape-builder` was patched to the new title, summary, inputs and outputs so the `/tools` listing matches the planner. The seed source `scripts/sanity/data/tools.ts` and the Studio schema label mirror that change.

The first Vercel deployment after the planner push must use the production `NEXT_PUBLIC_SITE_URL=https://www.bioterralab.space`; the planner itself has no server runtime and works from the static client bundle plus the existing Sanity read queries.
