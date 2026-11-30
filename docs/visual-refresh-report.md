# Visual refresh — brighter palette and signature cards

Date: 30 November 2026  
Baseline: local `64a0492`, branch `main`  
Scope: colour, card treatment and canonical site link. No layout, routing or data-model rewrite.

## 1. Canonical site link

The repository now points at `https://www.bioterralab.space`:

- `.env.local` (ignored): `NEXT_PUBLIC_SITE_URL=https://www.bioterralab.space`
- `sanity/schemaTypes/documents/siteSettings.ts`: site-settings default URL
- `scripts/sanity/data/settings.ts`: seed value
- `src/app/api/og/route.tsx`: social-card domain label
- `docs/DEPLOYMENT.md`, `docs/production-readiness.md`, `docs/release-blockers.md`, `docs/audit-remediation-matrix.md`, `docs/ACCEPTANCE.md`

Verified from the local production build:

- `/plants/ficus-pumila` canonical: `https://www.bioterralab.space/plants/ficus-pumila`
- `og:url`: `https://www.bioterralab.space/plants/ficus-pumila`
- `/sitemap.xml` entries start with `https://www.bioterralab.space`

Live DNS check:

- `https://www.bioterralab.space` → 200, Next.js application
- `https://bioterralab.space` → 308 to `https://www.bioterralab.space/`
- `https://bioterralab.com` → still a parked/lander domain; not canonical

Vercel Production variables and the legacy `bio-terra-lab.vercel.app` redirect remain owner actions; they cannot be changed from this workspace.

## 2. Brighter palette

The light theme now uses the warmer, cleaner reference palette:

| Role | Before | After |
|---|---|---|
| Page | `#F3F0E6` | `#F8F5EC` |
| Surface | `#FBFAF5` | `#FFFDF8` |
| Mist/sunken | `#E7E2D2` | `#E9EFE3` |
| Ink | `#14231B` | `#1F3028` |
| Border | `#CFC8B4` | `#D9E1D2` |
| Leaf | `#3E7424` | `#47702F` |
| Clay/warm | `#755B40` | `#8F5230` |
| Highlight | `#93C952` | `#A9D178` |

Dark mode was rebalanced to the same hue family. All text and gauge colours were retained semantically, so light/dark contrast and the existing gauge labels still work.

## 3. Signature cards

Every listing card now uses the shared `card-lab` treatment:

- 20 px radius, soft paper shadow and a 1 px border.
- A 3 px accent rail across the top, keyed to the content family.
- A pastel bottom wash so cards separate from the page even when the image is pale.
- A labelled mono tile: `PL` plants, `EC` ecosystems, `MT` materials, `SC` scapes, `GD` guides, `AR` articles, `PR` problems, `RM` indoor rooms, `SB` substrates, and the tool number for tools.
- Hover/focus-within lifts the card 3 px, deepens the shadow and tints the border with the family accent.
- Accent pairs have dimmed dark-mode variants.

Applied across plant, ecosystem, material, scape, guide, article, problem, tool, substrate and indoor cards, including the homepage ecosystem and lab-bench panels. The header active item is now a sage pill; chips and buttons use the softer radius.

## 4. Verification

- `npm run typecheck` — pass
- `npm run lint` — pass
- `npm run test` — 68 unit tests pass
- `npm run build` — pass
- Playwright — 36 passed, 10 project-specific skips
- `npm run a11y:audit` — 0 findings across 9 routes × light/dark
- Responsive overflow — 0 at 320/360/390/768/1024/1440 on home, plants, materials, ecosystems, tools and indoor spaces
- New screenshots in `screenshots/redesign/color-*.jpg`

## 5. Limits

- The live `.space` deployment may serve an older build until an authorised push/deploy.
- The accent tile is decorative; it does not replace visible names or metadata.
- No account, saved-theme or server-side personalisation was added.
- The parked `bioterralab.com` domain is still not part of the canonical setup.

## 6. Production deployment note

The first Vercel build of commit `8611741` failed before rendering:

```text
Error: NEXT_PUBLIC_SITE_URL resolves to localhost in a Vercel production build.
```

The Vercel Production variable had been stored as a secret with a `localhost` value. It was replaced with a readable **Config** variable:

```env
NEXT_PUBLIC_SITE_URL=https://www.bioterralab.space
```

A new push to `main` triggers the automatic Git deployment. Manual redeploys from the Vercel dashboard require step-up two-factor verification, so the automatic deployment path is used.
