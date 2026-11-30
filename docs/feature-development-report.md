# Feature development report — plant comparison and tool workflow

Date: 30 November 2026  
Baseline: local `bb869d0`, branch `main`  
Scope: user-facing functionality, not production release/domain work

## 1. Features implemented

### 1.1 Plant comparison (up to four records)

- Added a `CompareProvider` with `localStorage` persistence under `bioterralab:compare`.
- Plant directory cards now expose an accessible `+`/`✓` compare button. The button is a sibling of the image link, not nested inside it.
- A fixed comparison tray shows selected plants, thumbnails, a count, remove controls and a clear action.
- The tray links to `/plants/compare?ids=…`; the new page renders a side-by-side table for group, difficulty, light, humidity, temperature, mature size, pet safety and origin.
- The comparison page is `noindex` and offers “Check compatibility” with all selected IDs prefilled.
- The tray is hidden on the comparison page to avoid duplicating controls.
- Mobile comparison uses horizontal table scroll with an explicit “Swipe horizontally…” hint.

Files:

- `src/features/plants/compare-context.tsx`
- `src/features/plants/compare-clear.tsx`
- `src/app/(site)/plants/compare/page.tsx`
- `src/components/cards/index.tsx`
- `src/features/plants/plant-directory.tsx`
- `src/app/(site)/layout.tsx`
- `sanity/lib/queries.ts`
- `src/types/content.ts`

### 1.2 Container volume → substrate quantity workflow

- The volume calculator result now offers “Use this volume in the substrate calculator”.
- The link carries the usable litre value in `?volume=`.
- The substrate calculator accepts the prefill, shows a small editorial note and uses the value for its initial target and reset state.
- Invalid or non-positive volume values are ignored.

Files:

- `src/features/tools/components/volume-calculator.tsx`
- `src/features/tools/components/substrate-calculator.tsx`
- `src/app/(site)/tools/substrate-calculator/page.tsx`

### 1.3 Compatibility URL state and share link

- Selected plants sync to `?plants=id1,id2` with `history.replaceState`, without a full navigation.
- Opening a compatibility URL restores the selected plants.
- A “Copy result link” control copies the current URL and confirms success.
- The existing plant-detail link `/tools/plant-compatibility?plants=<id>` now round-trips correctly.

File:

- `src/features/tools/components/compatibility-checker.tsx`

### 1.4 Plant → Scape Builder prefill

- Verified the existing detail-page action carries `?plant=<slug>` into the Scape Builder.
- The builder names the draft after the plant and seeds a compatible plant group where possible.
- Added a regression test for the flow.

Files already in the release candidate:

- `src/app/(site)/plants/[slug]/page.tsx`
- `src/app/(site)/scapes/planner/page.tsx`
- `src/features/scapes/components/scape-layout-planner.tsx`

## 2. UI review during this phase

- Fixed the indoor-space listing grid where 4:3 photographs and short room diagrams had different heights. `RoomPlacementDiagram` now owns a 4:3 frame and the cards align.
- Removed the misleading paludarium main image and gallery (previous phase); the ecosystem detail uses a neutral dark field and structured conditions.
- Added a mobile hint to the comparison table.
- No palette, typography or layout redesign was made.

## 3. Tests

Added/updated:

- E2E: compare two plants from the directory, assert tray count, extract the tray href, load the comparison page, verify 3 column headers and compatibility link.
- E2E: volume calculator → substrate calculator prefill, target input value and editorial note.
- E2E: compatibility combobox updates the URL with selected plant IDs.
- E2E: plant detail → Scape Builder prefill and draft name.
- Existing mobile filter/theme/navigation/calculator tests retained.

Final results for this phase:

- `npm run lint` — pass
- `npm run typecheck` — pass
- `npm run test` — 68 unit tests pass
- `npm run build` — pass
- Playwright — 36 passed, 10 project-specific skips
- Compare page overflow — 0 at 320/360/390/768/1024/1440
- Existing axe/Lighthouse baselines retained

## 4. Limitations

- Comparison is device-local; it is not synced to an account because there is no auth backend.
- The shareable comparison/compatibility state stores IDs in the URL; there is no server-side saved comparison.
- Only the volume → substrate handoff is connected. Lighting and maintenance still require manual re-entry; connecting them safely would need a broader workflow state model.
- No newsletter/account/cloud persistence was added.

## 5. Recommended next features

1. **Glossary auto-linking** in long-form content, with editor-controlled exclusions.
2. **Indoor-space → Room Planner preset** using room context/light/space fields.
3. **Troubleshooting symptom navigation** with comparison states and affected-plant links.
4. **Scape Builder visual canvas/cross-section preview** using the selected substrate and plant zones.
5. **Saved builds/comparisons** only after an account/storage backend is explicitly approved.
6. **Original photography** for the 53 unresolved image records.
