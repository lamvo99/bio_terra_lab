# Sanity setup

## Project

| Setting | Value |
|---|---|
| Project ID | `ild69yhn` |
| Dataset | `production` |
| API version | `2026-05-25` |
| Studio path | `/studio` (redirects to `/studio/production`) |

The API version for the Production frontend lives in one place: `sanity/env.ts`. Frontend, Studio scripts and the webhook all read it from there.

## Embedded multi-workspace Studio

`/studio` uses Sanity's native multi-workspace configuration (`defineConfig([...])` in `sanity.config.ts`) with the same project and two isolated datasets:

| Workspace | Title | Base path | Dataset | API version |
|---|---|---|---|---|
| `production` | BioTerraLab — Production | `/studio/production` | `production` | `2026-05-25` |
| `life-explorer` | Life Explorer | `/studio/life-explorer` | `life_explorer` | `2026-05-25` |

`/studio` redirects to the Production workspace, which remains the default. Use the workspace switcher inside the Studio (or the dedicated paths) to move between datasets. Access is controlled by Sanity user authentication and project roles; no extra write token is bundled into the Studio. Life Explorer schema types are isolated under `sanity/life-explorer/` and all use the `life` prefix.

## Clients

- `sanity/lib/client.ts` — public read client, CDN enabled, no token.
- `sanity/lib/serverClient.ts` — server-only write client (`import "server-only"`), no CDN, token required.
- `sanity/lib/image.ts` — image URL builder for the Sanity CDN.
- `sanity/lib/queries.ts` — every GROQ query and projection.

The browser never receives `SANITY_API_TOKEN`.

## Schema deployment

Sanity does not require a separate schema "deploy" for an embedded Studio: the Studio is part of the Next.js build and reads `sanity.config.ts`.

Validate the schema locally:

```bash
npm run sanity:check
```

This runs `sanity schema extract --workspace production` and `--workspace life-explorer`, writing `schema.json` and `schema.life-explorer.json`; either command fails if its workspace schema cannot be loaded.

## Content workflow

Statuses: `draft`, `review`, `published`, `needs-update`.

- Only `status == "published"` documents are queried by the public site.
- The custom desk structure groups content by domain (plants, materials, ecosystems, learning) and includes editorial workflow views.
- `siteSettings` is a singleton and cannot be duplicated or deleted from the Studio.

## Seeding

See `scripts/sanity/seed.ts`. The script:

1. loads `.env.local`,
2. validates the in-memory content set,
3. writes a JSON backup if the dataset is not empty,
4. stages all documents without references,
5. writes the full linked documents,
6. verifies counts, slugs and missing published slugs.

Reference integrity is validated in `scripts/sanity/validate.ts`, which is also covered by unit tests.

## Revalidation webhook

Endpoint: `POST /api/revalidate`.

Configure a Sanity webhook for create/update/delete events with:

- URL: `https://<your-domain>/api/revalidate`
- HTTP method: POST
- Header: `x-bioterralab-secret: <SANITY_REVALIDATE_SECRET>`
- Projection: `{_type, "slug": slug}`

The route verifies the secret with a timing-safe comparison, validates the payload with Zod, and revalidates only the relevant cache tags and paths.

## Caching

`src/lib/sanity/fetch.ts` wraps `client.fetch` with a 5-minute default revalidation, per-type cache tags (`sanity:plant`, `sanity:material`, …), and one retry for transport failures. The webhook clears only the affected tags.

The server reads from the Sanity API directly (`useCdn: false`) rather than through the CDN. Next.js provides the cache layer with tag-based invalidation; during acceptance testing the CDN edge intermittently closed idle connections, while direct API reads were stable. If you prefer CDN reads, switch `useCdn` in `sanity/lib/client.ts` and keep the same cache tags.

## Photography assets

Images are stored as Sanity assets with structured rights metadata (creator, source, source URL, licence, licence URL, rights status, attribution flag). See `docs/IMAGES.md`.

- `scripts/sanity/import-images.ts` imports verified CC0 / public-domain / CC BY / CC BY-SA photography from Wikimedia Commons.
- `scripts/sanity/image-audit.ts` reports coverage and metadata gaps.
- The public frontend never hotlinks external images; it reads only the Sanity image CDN.

## Studio access

Sanity Studio signs users in through Sanity's own authentication. There is no hard-coded Studio username or password. Use Sanity project members and roles to control access.
