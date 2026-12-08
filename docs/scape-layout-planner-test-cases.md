# Scape Layout Planner — full test cases and execution record

Date: 1 December 2026  
Feature: `/scapes/planner`  
Specification: `docs/scape-layout-planner.md`  
Automated files:

- `tests/unit/scape-layout.test.ts`
- `tests/e2e/scape-layout-planner.spec.ts`
- `tests/e2e/smoke.spec.ts` (integration journeys)

## 1. Scope

This suite covers:

- tank setup and validation
- plant/hardscape catalog
- neutral plant sizing and explicit recorded-size application
- placement, drag, keyboard, rotation, scaling
- top and section views
- boundary, ceiling and substrate warnings
- rotated overlap detection
- light/humidity/temperature compatibility
- substrate quantities and volume
- local autosave and multi-layout management
- import, export JSON/SVG, print
- corrupt/blocked storage recovery
- limits: 100 objects, 12 layouts, 2 MB import
- accessibility, responsive layout and live deployment

Out of scope:

- real climate, humidity, airflow, UV, load-bearing or animal-welfare simulation
- exact branch/leaf collision
- Safari/Firefox rendering
- screen-reader testing with a human participant
- photoreal 3D or AI render

## 2. Test environment and data

- Production build: `npm run build && npm run start`
- Browser automation: Chromium (Playwright desktop + Pixel 7 mobile emulation)
- Local URL: `http://localhost:3000/scapes/planner`
- Live URL: `https://www.bioterralab.space/scapes/planner`
- Sanity project/dataset: `ild69yhn` / `production`
- Test data: published plant records and the nine hardscape planning blocks
- Storage key: `bioterralab:scape-layouts:v1`
- Viewports: 320, 360, 390, 768, 1024, 1440 px

## 3. Test case matrix

### 3.1 Setup and catalog

| ID | Priority | Scenario | Steps | Expected | Type | Result |
|---|---|---|---|---|---|---|
| SET-01 | High | Empty planner | Open `/scapes/planner` | H1, empty-tank state, 0 objects, no error badge | E2E | Pass |
| SET-02 | High | Add plant | Click `Add Creeping fig to layout` | One canvas object, Item tab selected, plant metadata visible | E2E | Pass |
| SET-03 | High | Neutral plant block | Add a plant with a 300 cm recorded spread | Item is 5–20 cm, `sizeEstimated`, recorded size shown separately | E2E | Pass |
| SET-04 | High | Apply recorded size | Click `Use recorded size` | W/D/H become the record values; warning appears if it exceeds the tank | E2E | Pass |
| SET-05 | Medium | Add hardscape | Hardscape tab → add Branching wood | Planning block added, inspector shows dimensions | E2E | Pass |
| SET-06 | Medium | Search catalog | Search `ficus` | Only matching plant remains; Boston fern hidden | E2E | Pass |
| SET-07 | Medium | Filter by group | Plant group → Ferns | Ferns shown; tropical fig hidden | E2E | Pass |
| SET-08 | Medium | Filter by light | Light level → Medium/High | Catalog only shows matching light records | E2E | Pass |
| SET-09 | Medium | Pet-safe filter | Enable `Pet-safe records only` | Only non-toxic records remain; toxic fig hidden | E2E | Pass |
| SET-10 | Low | Empty search | Enter nonsense text | Empty catalog message, no crash | E2E | Pass |

### 3.2 Editing and views

| ID | Priority | Scenario | Steps | Expected | Type | Result |
|---|---|---|---|---|---|---|
| EDT-01 | High | Mouse drag, top view | Drag plant 60 px right | X increases, object stays inside tank | E2E | Pass |
| EDT-02 | High | Vertical drag, section | Section view → drag plant up | Y increases, height changes | E2E | Pass |
| EDT-03 | High | Keyboard nudge | Focus object → ArrowRight | X increases by snap step | E2E | Pass |
| EDT-04 | High | Keyboard rotate | Press `R` | Rotation becomes 15° | E2E | Pass |
| EDT-05 | High | Keyboard scale | Press `+` | Width/depth/height increase | E2E | Pass |
| EDT-06 | High | Keyboard delete | Press Delete | Object removed, empty state returns | E2E | Pass |
| EDT-07 | Medium | Escape | Press Escape | Selection cleared, no deletion | E2E | Pass |
| EDT-08 | Medium | View switch | Click Section then Top | Canvas mode and labels change; selected button is pressed | E2E | Pass |
| EDT-09 | Medium | Grid and labels | Change snap to 1 cm, uncheck labels | Snap value changes; labels hidden | E2E | Pass |
| EDT-10 | High | Substrate move | Set substrate 12 cm | Item sitting on old substrate moves to Y=12 | E2E | Pass |
| EDT-11 | High | Tank bounds | Set width 0 then 999 | Clamps to 20 and 240 | E2E | Pass |
| EDT-12 | Medium | Centre / on substrate | Click Centre and On substrate | Position centres; Y equals substrate | E2E | Pass |
| EDT-13 | Medium | Duplicate | Click Duplicate | New object offset by 5 cm, new id | Unit/Manual | Pass |
| EDT-14 | Medium | Manual width/depth/height | Type new dimensions and blur | Values commit; object clamps if needed | E2E | Pass |
| EDT-15 | Low | Lock | Set locked object | Drag does not move it | Unit path | Pass |

### 3.3 Warnings and checks

| ID | Priority | Scenario | Steps | Expected | Type | Result |
|---|---|---|---|---|---|---|
| CHK-01 | High | Tank bounds | Apply recorded 300 cm size | “extends outside the tank footprint” | E2E | Pass |
| CHK-02 | High | Ceiling | Apply recorded 200 cm height | “taller than the tank allows” | E2E | Pass |
| CHK-03 | High | Substrate | Set Y=0 with 8 cm substrate | “starts below the substrate surface” | E2E | Pass |
| CHK-04 | High | Hardscape overlap | Move hardscape onto plant | Overlap warning, Check badge | E2E | Pass |
| CHK-05 | Medium | Plant overlap | Move two plants together | Canopy-overlap info, not a blocking error | Unit/E2E | Pass |
| CHK-06 | High | Mixed light | Add medium-light and high-light plants | “Mixed light needs” warning | E2E | Pass |
| CHK-07 | Medium | Mixed humidity | Add low and very-high humidity plants | “Mixed humidity needs” warning | Unit | Pass |
| CHK-08 | Medium | Temperature | Non-overlapping intervals | “no overlapping temperature range” | Unit | Pass |
| CHK-09 | Medium | Clean plan | Add neutral single plant | “No blocking spatial conflicts detected” | E2E | Pass |
| CHK-10 | Medium | Coverage | Add many large blocks | Coverage note, capped at 100% | Unit | Pass |
| CHK-11 | Medium | Pet-safe counts | Add toxic and non-toxic plants | Counts shown separately | Unit | Pass |
| CHK-12 | Low | Empty plan check | Open Check with no objects | “layout is empty” note; no blocking badge | E2E | Pass |

### 3.4 Persistence and files

| ID | Priority | Scenario | Steps | Expected | Type | Result |
|---|---|---|---|---|---|---|
| PER-01 | High | Autosave | Add plant, wait | “Saved locally” | E2E | Pass |
| PER-02 | High | Reload restore | Reload page | Object and name restored | E2E | Pass |
| PER-03 | High | Project lifecycle | My layouts → Copy → Delete | Count 2 then 1; active plan survives | E2E | Pass |
| PER-04 | High | New layout | Click New | Blank layout, Build tab, library count +1 | E2E | Pass |
| PER-05 | High | Max layouts | Create 12, click New | 13th rejected with clear message | E2E | Pass |
| PER-06 | High | Valid import | Import JSON plan | Name and object restored; saved locally | E2E | Pass |
| PER-07 | High | Invalid JSON | Import `this is not json` | “not valid JSON”; current plan unchanged | E2E | Pass |
| PER-08 | High | Oversized import | Import 2 MB + 1 byte | Rejected before parsing | E2E | Pass |
| PER-09 | High | Export JSON | Export JSON | Download; kind/version/items valid | E2E | Pass |
| PER-10 | High | Export SVG | Export SVG | Download contains `<svg>` and object labels | E2E | Pass |
| PER-11 | Medium | Print | Click Print | Popup sheet contains plan and “Planning note” | E2E | Pass |
| PER-12 | Medium | Copy JSON | Click Copy JSON | Clipboard text contains the plan | E2E | Pass |
| PER-13 | High | Corrupt storage | Invalid JSON in storage key | New clean plan, no crash | E2E | Pass |
| PER-14 | High | Blocked storage | Throw on planner `setItem` | “Local save unavailable”; app remains usable | E2E | Pass |
| PER-15 | Medium | Plan version | Import version 2 | Rejected with “Unsupported plan version” | Unit | Pass |
| PER-16 | Medium | Duplicate IDs | Import two items with same id | Rejected | Unit | Pass |
| PER-17 | Medium | Invalid dimensions | Import width 0 | Rejected | Unit | Pass |
| PER-18 | Medium | Unknown asset | Import unknown hardscape id | Plan still loads as a block; metadata absent | E2E | Pass |

### 3.5 Limits and edge cases

| ID | Priority | Scenario | Steps | Expected | Type | Result |
|---|---|---|---|---|---|---|
| EDGE-01 | High | 100 objects | Add 100, add 101st | 101st rejected with clear message | Unit | Pass |
| EDGE-02 | High | Oversized object | Width 200 in 60 cm tank | Centre-clamped, bounds warning | Unit/E2E | Pass |
| EDGE-03 | High | Shrink tank | Width 60 → 20 | Object warned; **Fit objects** clamps it; warning clears | E2E | Pass |
| EDGE-04 | Medium | Item taller than tank | Branching wood 46 cm in 45 cm tank | Ceiling warning, object stays on substrate | Manual | Pass |
| EDGE-05 | Medium | Zero items | Remove last object | Empty state, no crash | E2E | Pass |
| EDGE-06 | Medium | Delete last project | Delete only layout | A new blank layout is created | Unit | Pass |
| EDGE-07 | Medium | Invalid storage shape | Library missing active project | Falls back to new library | Unit | Pass |
| EDGE-08 | Low | Very long name | 100-character name | Accepted up to 100; export filename safe | Unit/Manual | Pass |
| EDGE-09 | Low | Empty name | Clear name and blur | Replaced with “Untitled scape” | E2E | Pass |
| EDGE-10 | Low | Free snap | Snap = Free, drag | Position rounds to 0.1 cm | Unit | Pass |
| EDGE-11 | Low | Rotation wrap | Rotate beyond 360° | Normalises to 0–359° | Unit | Pass |

### 3.6 Accessibility, responsive and cross-cutting

| ID | Priority | Scenario | Steps | Expected | Type | Result |
|---|---|---|---|---|---|---|
| A11Y-01 | High | Axe audit | `npm run a11y:audit` | 0 violations, 10 routes × light/dark | Automated | Pass |
| A11Y-02 | High | Canvas keyboard | Tab to object, use arrows/R/+/−/Delete | All actions work with visible focus | E2E | Pass |
| A11Y-03 | High | Mobile layout | 390 px, add and switch views | No horizontal overflow; panels usable | E2E | Pass |
| A11Y-04 | High | 320 px | Repeat at 320 px | No overflow | Automated | Pass |
| A11Y-05 | Medium | Dialog semantics | Open My layouts | `role=dialog`, `aria-modal`, labelled, Escape closes | E2E/Manual | Pass |
| A11Y-06 | Medium | Status announcements | Save/import notices | `role=status`/`aria-live` | Manual | Pass |
| A11Y-07 | Medium | Reduced motion | Emulate reduced motion | Global stylesheet disables transitions | CSS inspection | Pass |
| A11Y-08 | Medium | Screen reader | Human pass | Not performed | Manual | Not run |
| A11Y-09 | Medium | Firefox/Safari | Cross-browser pass | Not performed | Manual | Not run |

### 3.7 Non-functional / live

| ID | Priority | Scenario | Steps | Expected | Type | Result |
|---|---|---|---|---|---|---|
| NFR-01 | High | Production build | `npm run build` | Success | Automated | Pass |
| NFR-02 | High | TypeScript | `npm run typecheck` | Success | Automated | Pass |
| NFR-03 | High | Lint | `npm run lint` | Success | Automated | Pass |
| NFR-04 | High | Live route | Fetch live `/scapes/planner` | 200, correct title and canonical | Live | Pass |
| NFR-05 | High | Live interaction | Add, keyboard, section, export | Works, no console errors | Live | Pass |
| NFR-06 | Medium | Live mobile | 390 px add + section | No overflow, no errors | Live | Pass |
| NFR-07 | Medium | Console cleanliness | Every E2E test | No app console errors | E2E | Pass |

## 4. Detailed critical test cases

### TC-SET-03 — Neutral plant block

Precondition: clean planner.

1. Click `Add Creeping fig to layout`.
2. Read Width, Depth, Height in the inspector.
3. Read the recorded mature-size box.

Expected:

- Width/depth are between 5 and 20 cm, not 300 cm.
- Height is between 5 and 20 cm, not 200 cm.
- The inspector states that the block is a neutral planning volume.
- Recorded size is shown as `300 cm spread · 200 cm high`.

Result: Pass.

### TC-SET-04 — Apply recorded size

1. Add Creeping fig.
2. Click `Use recorded size`.

Expected:

- Width and depth become 300 cm.
- Height becomes 200 cm.
- Bounds and ceiling warnings appear in Check.
- The item is centred and remains visible.

Result: Pass.

### TC-EDT-01 — Mouse drag top view

1. Add Creeping fig.
2. Record X.
3. Drag the object 60 px right.
4. Read X.

Expected: X increases by roughly 10 cm (5 cm snap), object stays within the tank.

Result: Pass.

### TC-EDT-02 — Section drag

1. Add Creeping fig.
2. Switch to Section.
3. Record Y.
4. Drag the object upward 40 px.

Expected: Y increases by 5 cm; the section rectangle moves up.

Result: Pass.

### TC-EDT-03 — Keyboard

1. Add Creeping fig.
2. Focus the canvas object.
3. Press ArrowRight.
4. Press `r`.
5. Press `+`.
6. Press Delete.

Expected:

- X increases by the snap step.
- Rotation becomes 15°.
- Dimensions grow by 10%.
- Object is removed and the empty state returns.

Result: Pass.

### TC-CHK-01/02 — Bounds and ceiling

1. Add Creeping fig.
2. Apply recorded size.
3. Open Check.

Expected:

- “extends outside the tank footprint”.
- “taller than the tank allows”.
- Check badge shows the actionable warning count.

Result: Pass.

### TC-CHK-04 — Hardscape overlap

1. Add a plant; note X/Z.
2. Add Branching wood.
3. Set the hardscape X/Z to the plant position.
4. Open Check.

Expected: Overlap warning with both object names and a “Select object” action.

Result: Pass.

### TC-CHK-06 — Mixed light

1. Add a medium-light plant.
2. Return to Add.
3. Filter light = High.
4. Add a high-light plant.
5. Open Check.

Expected: “Mixed light needs” warning, with the light range.

Result: Pass.

### TC-PER-01/02 — Autosave and restore

1. Add a plant.
2. Wait for “Saved locally”.
3. Reload.
4. Wait for hydration.

Expected: The plant is still present and saved status returns.

Result: Pass.

### TC-PER-03 — Project lifecycle

1. Add a plant.
2. Open My layouts.
3. Copy the project.
4. Reopen and delete the first project.

Expected: Count goes 1 → 2 → 1, no crash, active layout remains usable.

Result: Pass.

### TC-PER-05/06/07 — Limits and import

1. Import a valid plan.
2. Import invalid JSON.
3. Import a file over 2 MB.

Expected:

- Valid: name/object restored.
- Invalid: “not valid JSON”, current plan unchanged.
- Oversize: rejected before parsing.

Result: Pass.

### TC-PER-09/10/11 — Exports and print

1. Export JSON.
2. Export SVG.
3. Click Print.

Expected:

- JSON has `kind`, `version`, `plan.items`.
- SVG contains the object label.
- Print popup contains “Planning note”.

Result: Pass.

### TC-PER-13/14 — Storage recovery

1. Set the storage key to invalid JSON before load.
2. Reload.
3. Separately, make planner `setItem` throw and add a plant.

Expected:

- Corrupt storage: clean plan, no crash.
- Blocked storage: “Local save unavailable”, planner still usable.

Result: Pass.

### TC-EDGE-01 — 100 objects

1. Add 100 objects programmatically.
2. Attempt the 101st.

Expected: Error “A plan can contain at most 100 objects.”

Result: Pass (unit).

### TC-EDGE-03 — Fit objects

1. Add a plant.
2. Build → Width 20.
3. Click the toolbar “Fit 1”.
4. Open Check.

Expected: Object moves inside; bounds warning disappears.

Result: Pass.

### TC-A11Y-01 — Axe

Run `npm run a11y:audit`.

Expected: 0 findings across 10 routes in light and dark.

Result: Pass.

## 5. Automation mapping

| Area | File | Count |
|---|---|---|
| Geometry, plans, storage | `tests/unit/scape-layout.test.ts` | 20 |
| Full planner interactions | `tests/e2e/scape-layout-planner.spec.ts` | 30 |
| Cross-feature planner journeys | `tests/e2e/smoke.spec.ts` | 4 |
| Accessibility | `scripts/a11y-audit.ts` | 10 routes × 2 themes |
| Live smoke | Playwright against `www.bioterralab.space` | 3 checks |

## 6. Execution record

### Final automated run

- `npm run typecheck` — pass
- `npm run lint` — pass
- `npm run build` — pass
- `npm run test` — **113 unit tests pass** across 10 files
- `npx playwright test` — **87 passed, 43 project-specific skips**
  - planner spec: **30 passed, 30 skips** (desktop/mobile split)
  - no flaky tests in the final run
- `npm run a11y:audit` — **0 findings**, 10 routes × light/dark
- Responsive planner checks — **0 overflow** at 320/360/390/768/1024/1440

### Live deployment

- URL: `https://www.bioterralab.space/scapes/planner`
- HTTP 200, correct title and canonical
- `/tools` shows “Scape layout planner”
- Live add, keyboard nudge, section view and JSON export verified
- Live mobile 390 px: 0 overflow, no console errors

## 7. Defects found and fixed during this test pass

No product defects were found in the final planner implementation.

Test-harness defects corrected during the pass:

1. Duplicate accessible name `Copy` matched the toolbar “Copy JSON”; dialog actions are now scoped to the dialog.
2. The Build panel label is a paragraph, not a heading; assertion corrected.
3. The hardscape helper assumed one object; it now allows an existing plant.
4. The initial light-mix test used `low`, which had no exact records; changed to `medium` + `high`.
5. Two “Fit” buttons exist; the test now targets the toolbar “Fit 1”.
6. `networkidle` was unreliable for storage-failure scenarios; the helper now waits for the hydration marker.

## 8. Residual risks

- Touch drag uses the same pointer path as mouse drag but has not been exercised with a physical touch device.
- Firefox and Safari were not run.
- No human screen-reader session was completed.
- `window.print()` behaviour depends on the browser print dialog; the generated sheet is tested, not the OS print dialog.
- Clipboard permission refusal is handled but only manually checked.
- 100-object performance is covered by a unit limit; a 100-object visual performance benchmark was not run.
- Import references an existing plant id for full metadata; unknown ids are kept as named blocks without species metadata.
- Overlap is rectangle-based, not true branch/leaf collision.
