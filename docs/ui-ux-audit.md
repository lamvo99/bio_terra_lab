> Historical audit from the earlier Botanical Editorial pass. Current remediation and Living Laboratory design are in `docs/audit-remediation-matrix.md` and `docs/ui-ux-redesign-report.md`.

# UI/UX audit — BioTerraLab

Date: 29 November 2026  
Audit basis: production build at `http://localhost:3000`, 70 screenshots in `screenshots/` (desktop 1440×900, mobile 390×844), and direct inspection of the rendered routes.

## Coverage

Screenshot set generated for 34 routes at desktop and 33 at mobile, plus search overlay, open mobile navigation and open mobile filters. Routes: home, plants, plant detail, plant detail without a photograph, moss, ferns, materials, material detail, substrates, substrate detail, ecosystems, ecosystem detail, scapes, scape detail, guides, guide detail, blog, article detail, article detail without a photograph, problems, problem detail, glossary, glossary detail, indoor spaces, indoor detail, tools, two calculators, search results, privacy, terms, editorial policy, 404, Studio.

Manual visual review focused on: homepage, plants, plant detail, moss, guides, blog, no-photo article and plant detail, problems, indoor spaces, search results, tools, glossary, ecosystem listing and detail, scapes, materials, policy pages, calculator mobile, mobile navigation and mobile filters.

## P0 — Critical

No P0 issues found in the production build. Navigation, search, calculators, Studio, and all crawled internal links worked; no horizontal overflow was measured.

## P1 — Major issues

### 1. Indoor green spaces page was dominated by empty placeholder panels

- **Page:** `/indoor-green-spaces` — `screenshots/indoor-spaces-desktop.jpg`
- **Issue:** six cards showed a large diagonal “photograph pending” surface. The page read as unfinished despite good copy.
- **Why it harms:** the page family is image-led; six identical placeholders remove the emotional value and make the product look broken.
- **Correction:** imported two verified interior photographs (window-shelf and living-room) and replaced the remaining four with intentional dark editorial fallback cards that state “No verified photograph” once, at small scale. Remaining records stay listed in the image audit.
- **Status:** partially corrected; four records still need photography.

### 2. Scape listing and detail used oversized empty image areas

- **Page:** `/scapes`, `/scapes/[slug]` — `screenshots/scapes-desktop.jpg`, `scape-detail-desktop.jpg`
- **Issue:** all twelve scapes lack photography, so every card was a large pale placeholder. The detail hero was the same.
- **Why it harms:** the inspiration library is supposed to be the most visual section; twelve empty frames destroy hierarchy and trust.
- **Correction:** introduced a “build plan” fallback: dark forest panel with title, ecosystem, dimensions and build time; detail hero uses the same plan panel. This is deliberately not a fake photo.
- **Status:** resolved as a design fallback; photography remains unresolved.

### 3. Guide cards exposed “photograph pending” inside 88 px thumbnails

- **Page:** `/guides` — `screenshots/guides-desktop.jpg`
- **Issue:** the drainage guide thumbnail rendered the placeholder label at 9 px, creating a tiny broken-looking box inside an otherwise clean editorial list.
- **Why it harms:** visual noise at the exact place users scan for a learning path; it competes with the title.
- **Correction:** guide cards now omit the thumbnail when no image exists and let the text span the row.
- **Status:** fixed.

### 4. Substrate cards had no visual identity and no material texture

- **Page:** `/substrates` — `screenshots/substrates-desktop.jpg`
- **Issue:** every recipe card was a text block with a large part number, indistinguishable from a generic note card. The recipes are about physical ingredients, but none were shown.
- **Why it harms:** users cannot compare recipes at a glance; the section feels like a spreadsheet rather than a materials library.
- **Correction:** cards now show a three-up strip of the actual component material photographs from Sanity, labelled “Component textures”. No new or fake images were introduced.
- **Status:** fixed.

### 5. Tools index was a uniform card grid with no focal point

- **Page:** `/tools` — `screenshots/tools-desktop.jpg`
- **Issue:** six identical bordered cards plus two more below; the page had no visual entry point and did not communicate which tool to start with.
- **Why it harms:** weak hierarchy and a generic SaaS-directory feel; users must read every card to choose.
- **Correction:** first calculator is now a dark featured band with a worked formula example; remaining calculators are an editorial numbered list; planners use two differentiated panels.
- **Status:** fixed.

### 6. Glossary page was a narrow single column with large unused space

- **Page:** `/glossary` — `screenshots/glossary-desktop.jpg`
- **Issue:** 15 terms in a 48 rem column, with huge vertical gaps and no quick way to jump to a letter.
- **Why it harms:** poor scan speed for a dictionary page, and the page looks empty on desktop.
- **Correction:** two-column dictionary layout with a sticky A–Z rail and letter anchors.
- **Status:** fixed.

### 7. Missing photography across problems, substrates, scapes, indoor and some records

- **Pages:** `/problems`, `/substrates`, `/scapes`, `/indoor-green-spaces`, plus some plants/materials/guides/articles
- **Issue:** image coverage remains 58.7% of image-required records. See `docs/image-audit-report.md`.
- **Why it harms:** visual quality and the “real botanical platform” promise depend on photography.
- **Correction:** 74 covers, 12 gallery images and 1 hero are now real licensed photographs; unresolved records are explicit. Generic stock was deliberately not used for specific builds, recipes or symptoms.
- **Status:** partially resolved; 52 records unresolved.

## P2 — Noticeable polish and consistency

### 8. All plant groups used one card composition

- **Page:** plant directory, moss, ferns — `screenshots/plants-desktop.jpg`, `moss-desktop.jpg`, `ferns-desktop.jpg`
- **Issue:** moss, ferns and foliage shared the same 4:5 portrait card and the same information order. An attempted 5:4 moss and 3:4 fern crop then created ragged image bands and large gaps inside rows.
- **Why it harms:** the database failed to distinguish growth forms, and the mixed aspect ratios broke the scanning rhythm of a 36-record grid.
- **Correction:** every plant record now uses the same 4:5 image plate so rows align, while moss and fern cards keep distinct labels, metadata and footer structures. Records without photography use a deep-forest “No verified photograph” plate on cards (16:10 on mobile) and an explicit text note instead of a large empty hero on detail pages.
- **Status:** fixed.

### 9. Homepage ecosystem grid was uniform

- **Page:** `/` — `screenshots/home-desktop.jpg`
- **Issue:** six equal ecosystem cards with the same aspect ratio; the first row had no entry point.
- **Why it harms:** weak discovery hierarchy and a repetitive rhythm.
- **Correction:** first ecosystem is now a wide editorial card spanning two columns; remaining cards keep the portrait format.
- **Status:** fixed.

### 10. Search result thumbnails used placeholders for records without images

- **Page:** `/search`, search overlay — `screenshots/search-results-desktop.jpg`
- **Issue:** rows without photography rendered a tiny placeholder icon, adding noise between text results.
- **Why it harms:** slows scanning and makes text results look broken.
- **Correction:** thumbnails render only when an asset exists; type label remains the primary cue.
- **Status:** fixed.

### 11. Mobile plant directory has a long filter block before results

- **Page:** `/plants` mobile — `screenshots/plants-mobile.jpg`
- **Issue:** search plus five selects occupied a full screen before the first result.
- **Why it harms:** users must scroll before seeing anything; filters were not collapsible.
- **Correction:** the filter block is now a native-style disclosure on mobile, collapsed by default, labelled “Filters” with an active-filter count. It auto-opens when a filter is applied and stays permanently visible from 1024 px upward.
- **Status:** fixed.

### 12. Legal pages and Studio sit outside the visual language

- **Pages:** `/privacy`, `/terms`, `/affiliate-disclosure`, `/editorial-policy`, `/studio`
- **Issue:** legal pages were narrow centred prose with no cross-navigation; Studio is intentionally Sanity UI.
- **Why it harms:** minor inconsistency; legal pages felt like a different site.
- **Correction:** privacy, terms and affiliate disclosure now share a policy layout with a sticky policy rail, last-updated metadata and the same editorial typography. Editorial policy links to the other policies from its sidebar. Studio remains Sanity-owned and is not restyled.
- **Status:** fixed for public policy pages; Studio intentionally unchanged.

## P3 — Minor refinements

### 13. No-photo articles and plant detail pages reserved large empty hero areas

- **Pages:** `/blog`, `/blog/preventing-mold`, `/plants/taxiphyllum-barbieri`, `/guides/drainage-layer`
- **Issue:** article cards and detail pages reserved a 16:9 or 4:3 image block even when no licensed photograph existed, producing a large dark or pale panel that read as a broken image.
- **Why it harms:** a missing asset looked like a rendering failure and pushed the actual writing below the fold.
- **Correction:** the featured no-photo article is now a text-first forest card; small no-photo articles drop the image slot; detail pages show a slim “No verified photograph” rule and continue with the content. Plant cards retain a compact plate because the grid needs a consistent image band.
- **Status:** fixed.

### 14. One duplicate photograph across related content

- **Pages:** `/terrarium-types/semi-open-temperate`, `/blog/ferns-for-humid-spaces`
- **Issue:** the same fern terrarium photograph is used for both.
- **Why it harms:** slightly reduces editorial variety.
- **Correction:** both records are fundamentally about ferns; no better distinct licensed image was found. Documented in `docs/image-audit-report.md`.

### 15. Header tagline is very small

- **All pages** — header lockup
- **Issue:** “MINIATURE ECOSYSTEMS” at 9 px is readable but close to decorative.
- **Why it harms:** minor; it does not carry essential information.
- **Correction:** kept intentionally; remove if it creates clutter on narrow screens.

## Not audited

- Sanity Studio interior screens (login screen captured only; editing UI is Sanity-owned and not restyled).
- Screen-reader testing with a real assistive technology; automated Lighthouse/axe checks and keyboard checks were used instead.
- Vietnamese long-form copy: the current editorial content is English; Vietnamese line-height/wrapping has not been tested with real Vietnamese article bodies.
- All 70 screenshots were generated, but manual review focused on the page families listed under Coverage.
