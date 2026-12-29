"use client";

import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import type { WorldBiomeId, WorldCatalog, WorldContinentId, WorldRegionSummary } from "@/types/world";
import { WORLD_BIOMES, WORLD_CONTINENTS } from "@/content/world/taxonomy";
import { formatCoordinates } from "@/lib/world/geo";
import { cn } from "@/lib/utils";
import { Badge, Button, ButtonLink } from "@/components/ui/primitives";
import { WorldMap } from "./world-map";
import { useWorldJournal } from "./use-world-journal";

type ContinentFilter = "all" | WorldContinentId;
type BiomeFilter = "all" | WorldBiomeId;

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function matchesSearch(region: WorldRegionSummary, query: string, extraSearchText = ""): boolean {
  if (!query) return true;
  const haystack = normalizeSearch(
    [
      region.name,
      ...region.alternateNames,
      ...region.countries,
      region.biomeLabel,
      region.continentLabel,
      ...region.ecosystemLabels,
      region.geographicType,
      region.description,
      extraSearchText,
    ].join(" "),
  );
  return query.split(/\s+/).every((term) => haystack.includes(term));
}

function FilterChip({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.06em] transition-colors",
        active
          ? "border-brand bg-brand text-inverse"
          : "border-line bg-surface text-ink hover:border-leaf/50 hover:bg-sunken",
      )}
    >
      <span>{children}</span>
      {count != null ? (
        <span className={cn("text-[0.625rem]", active ? "text-inverse/65" : "text-muted")}>{count}</span>
      ) : null}
    </button>
  );
}

function ProgressCard({
  ready,
  stats,
}: {
  ready: boolean;
  stats: ReturnType<typeof useWorldJournal>["view"]["stats"];
}) {
  const items = [
    { label: "Locations visited", value: stats.regionsVisited, total: stats.totalRegions },
    { label: "Species discovered", value: stats.speciesDiscovered, total: stats.totalSpecies },
    { label: "Ecosystems explored", value: stats.ecosystemsExplored, total: stats.totalEcosystems },
    { label: "Field notes collected", value: stats.notesCollected, total: stats.totalNotes },
  ];
  return (
    <section aria-label="Your World discovery progress" className="card-lab p-5 sm:p-6" aria-busy={!ready}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Your field progress</p>
          <h2 className="mt-2 text-2xl">Discovery journal</h2>
        </div>
        <ButtonLink href="/world/journal" variant="secondary" size="sm" prefetch={false}>
          Open journal
        </ButtonLink>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4">
        {items.map((item) => {
          const percent = item.total > 0 ? Math.round((item.value / item.total) * 100) : 0;
          return (
            <div key={item.label} className="min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-[0.625rem] uppercase leading-snug tracking-[0.08em] text-muted">
                  {item.label}
                </span>
                <span className="shrink-0 font-mono text-xs text-ink">
                  {item.value}/{item.total}
                </span>
              </div>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunken"
                role="progressbar"
                aria-label={`${item.label}: ${item.value} of ${item.total}`}
                aria-valuemin={0}
                aria-valuemax={item.total}
                aria-valuenow={item.value}
              >
                <div className="h-full rounded-full bg-leaf transition-[width]" style={{ width: `${percent}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted">
        Progress is stored in this browser only and is not synced across devices or browsers.{" "}
        <Link href="/world/journal" prefetch={false} className="link-underline text-ink">
          Review or reset your journal
        </Link>
        .
      </p>
    </section>
  );
}

export function WorldExplorer({ catalog }: { catalog: WorldCatalog }) {
  const regions = catalog.regions;
  const initialSlug = regions.find((region) => region.featured)?.slug ?? regions[0]?.slug ?? null;
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug);
  const [continent, setContinent] = useState<ContinentFilter>("all");
  const [biome, setBiome] = useState<BiomeFilter>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = normalizeSearch(deferredQuery);

  const journal = useWorldJournal();
  const visitedSlugs = useMemo(
    () => new Set(journal.view.visitedRegions.map((region) => region.slug)),
    [journal.view.visitedRegions],
  );

  const continentCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const region of regions) counts.set(region.continent, (counts.get(region.continent) ?? 0) + 1);
    return counts;
  }, [regions]);

  const biomeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const region of regions) counts.set(region.biome, (counts.get(region.biome) ?? 0) + 1);
    return counts;
  }, [regions]);

  const speciesAndNoteText = useMemo(() => {
    const draft = new Map<string, string>();
    for (const species of catalog.species) {
      const current = draft.get(species.regionSlug) ?? "";
      draft.set(
        species.regionSlug,
        `${current} ${species.commonName} ${species.scientificName} ${species.group} ${species.ecologicalRole}`,
      );
    }
    for (const note of catalog.notes) {
      const current = draft.get(note.regionSlug) ?? "";
      draft.set(note.regionSlug, `${current} ${note.label} ${note.layer ?? ""}`);
    }
    const normalized = new Map<string, string>();
    for (const [slug, text] of draft) normalized.set(slug, normalizeSearch(text));
    return normalized;
  }, [catalog]);

  const filteredRegions = useMemo(
    () =>
      regions.filter(
        (region) =>
          (continent === "all" || region.continent === continent) &&
          (biome === "all" || region.biome === biome) &&
          matchesSearch(region, normalizedQuery, speciesAndNoteText.get(region.slug) ?? ""),
      ),
    [regions, continent, biome, normalizedQuery, speciesAndNoteText],
  );

  const selectedRegion =
    filteredRegions.find((region) => region.slug === selectedSlug) ?? filteredRegions[0] ?? null;
  const selectedIsVisited = selectedRegion ? visitedSlugs.has(selectedRegion.slug) : false;

  const filterActive = continent !== "all" || biome !== "all" || query.trim().length > 0;
  const resetFilters = () => {
    setContinent("all");
    setBiome("all");
    setQuery("");
  };

  const previewOnMap = (slug: string) => {
    setSelectedSlug(slug);
    document.getElementById("world-map-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="container-page py-10 md:py-14">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 space-y-6">
          <section aria-labelledby="world-filters-heading" className="rounded-xl border border-line bg-surface p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Map controls</p>
                <h2 id="world-filters-heading" className="mt-2 text-2xl">
                  Find a place to explore
                </h2>
              </div>
              {filterActive ? (
                <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
                  Reset filters
                </Button>
              ) : null}
            </div>

            <div className="mt-5">
              <label htmlFor="world-search" className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted">
                Search locations
              </label>
              <div className="relative mt-2">
                <svg
                  viewBox="0 0 20 20"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <input
                  id="world-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try jaguar, desert, Svalbard, cloud forest..."
                  className="h-11 w-full rounded-lg border border-line bg-page pl-9 pr-3 text-sm text-ink placeholder:text-muted/80 focus:border-leaf focus:outline-none focus-visible:ring-2 focus-visible:ring-leaf/30"
                />
              </div>
            </div>

            <div className="mt-5">
              <p id="continent-filter-label" className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted">
                Continent
              </p>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="continent-filter-label">
                <FilterChip active={continent === "all"} onClick={() => setContinent("all")} count={regions.length}>
                  All continents
                </FilterChip>
                {WORLD_CONTINENTS.map((item) => (
                  <FilterChip
                    key={item.id}
                    active={continent === item.id}
                    onClick={() => setContinent(item.id)}
                    count={continentCounts.get(item.id) ?? 0}
                  >
                    {item.label}
                  </FilterChip>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p id="biome-filter-label" className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted">
                Biome
              </p>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="biome-filter-label">
                <FilterChip active={biome === "all"} onClick={() => setBiome("all")} count={regions.length}>
                  All biomes
                </FilterChip>
                {WORLD_BIOMES.map((item) => (
                  <FilterChip
                    key={item.id}
                    active={biome === item.id}
                    onClick={() => setBiome(item.id)}
                    count={biomeCounts.get(item.id) ?? 0}
                  >
                    {item.shortLabel}
                  </FilterChip>
                ))}
              </div>
            </div>
          </section>

          <section id="world-map-panel" aria-label="Interactive world map" className="min-w-0 scroll-mt-24">
            {filteredRegions.length > 0 ? (
              <>
                <WorldMap
                  regions={filteredRegions}
                  selectedSlug={selectedRegion?.slug ?? null}
                  visitedSlugs={visitedSlugs}
                  onSelect={setSelectedSlug}
                />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-muted">
                  <p>
                    Showing <span className="font-medium text-ink">{filteredRegions.length}</span> of {regions.length}{" "}
                    locations on a NASA Blue Marble satellite map. Markers use approximate region-centre coordinates;
                    displaced markers use a leader line to their true centre.
                  </p>
                  <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em]">
                    Click a marker to preview
                    <span className="ml-2 normal-case tracking-normal text-muted sm:hidden">· swipe map sideways to pan</span>
                  </p>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-line bg-page/60 px-6 py-14 text-center">
                <p className="font-display text-2xl text-ink">No locations match those filters</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                  Try a different continent or biome, or clear the search to see all {regions.length} World locations.
                </p>
                <div className="mt-6 flex justify-center">
                  <Button type="button" onClick={resetFilters}>
                    Reset filters
                  </Button>
                </div>
              </div>
            )}
          </section>
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-24">
          {selectedRegion ? (
            <article className="card-lab p-5 sm:p-6" aria-live="polite" data-testid="world-preview">
              <div className="relative mb-5 aspect-[16/9] overflow-hidden rounded-lg border border-line bg-sunken">
                <Image
                  src={selectedRegion.media.src}
                  alt={selectedRegion.media.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover"
                />
                <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-white backdrop-blur-sm">
                  Real landscape
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="forest">{selectedRegion.biomeLabel}</Badge>
                <Badge tone="neutral">{selectedRegion.continentLabel}</Badge>
                {selectedIsVisited ? <Badge tone="moss">Visited</Badge> : null}
                {selectedRegion.detailed ? <Badge tone="earth">Detailed field guide</Badge> : null}
              </div>
              <h2 className="mt-4 text-3xl leading-tight">{selectedRegion.name}</h2>
              <p className="mt-1 text-xs text-muted">{selectedRegion.geographicType}</p>
              <p className="mt-2 text-[0.625rem] leading-relaxed text-muted">
                Photo:{" "}
                <a
                  href={selectedRegion.media.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-ink/80"
                >
                  {selectedRegion.media.credit}
                </a>{" "}
                ·{" "}
                <a
                  href={selectedRegion.media.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-ink/80"
                >
                  {selectedRegion.media.licenseName}
                </a>
              </p>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink/85">{selectedRegion.description}</p>

              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-line py-4 text-sm">
                <div>
                  <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Coordinates</dt>
                  <dd className="mt-1 font-mono text-xs text-ink">
                    {formatCoordinates(selectedRegion.latitude, selectedRegion.longitude)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Countries</dt>
                  <dd className="mt-1 text-xs leading-snug text-ink">{selectedRegion.countryLabel}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Climate</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-ink/85">{selectedRegion.climateBrief}</dd>
                </div>
              </dl>

              <div className="mt-5">
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Ecosystems here</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedRegion.ecosystemLabels.map((label) => (
                    <span key={label} className="rounded-full border border-line bg-page px-2.5 py-1 text-[0.6875rem] text-ink/85">
                      {label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href={`/world/${selectedRegion.slug}`} prefetch={false}>
                  Explore {selectedRegion.name}
                </ButtonLink>
                <ButtonLink href="/world/journal" variant="secondary" prefetch={false}>
                  Field journal
                </ButtonLink>
              </div>
            </article>
          ) : null}

          <ProgressCard ready={journal.ready} stats={journal.view.stats} />
        </div>
      </div>

      <section aria-labelledby="world-directory-heading" className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Field index</p>
            <h2 id="world-directory-heading" className="mt-2 text-3xl">
              {filterActive ? "Filtered locations" : "All World locations"}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Each location links to a dedicated field guide with licensed real-world photography, geography, climate,
              ecosystem processes, species, adaptations, conservation and source references.
            </p>
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.1em] text-muted">
            {filteredRegions.length} {filteredRegions.length === 1 ? "location" : "locations"}
          </p>
        </div>

        {filteredRegions.length > 0 ? (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRegions.map((region) => {
              const visited = visitedSlugs.has(region.slug);
              return (
                <li key={region.slug}>
                  <article
                    className={cn(
                      "flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors",
                      selectedRegion?.slug === region.slug ? "border-leaf/60 bg-page" : "hover:border-leaf/40",
                    )}
                  >
                    <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-sunken">
                      <Image
                        src={region.media.src}
                        alt={region.media.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                      <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                      <div className="absolute left-2 top-2 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.08em] text-white backdrop-blur-sm">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: region.biomeColor }}
                          />
                          {region.biomeLabel}
                        </span>
                        {visited ? (
                          <span className="rounded-full bg-white/90 px-2 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.08em] text-deep">
                            Visited
                          </span>
                        ) : null}
                      </div>
                      <p className="absolute bottom-1.5 right-2 max-w-[92%] truncate rounded bg-black/60 px-2 py-0.5 text-[0.5625rem] text-white/85 backdrop-blur-sm">
                        Photo:{" "}
                        <a
                          href={region.media.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-white/40 underline-offset-2 hover:text-white"
                        >
                          {region.media.credit}
                        </a>{" "}
                        ·{" "}
                        <a
                          href={region.media.licenseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-white/40 underline-offset-2 hover:text-white"
                        >
                          {region.media.licenseName}
                        </a>
                      </p>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-xl leading-tight">
                        <Link href={`/world/${region.slug}`} prefetch={false} className="transition-colors hover:text-leaf">
                          {region.name}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        {region.continentLabel} · {formatCoordinates(region.latitude, region.longitude)}
                      </p>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/80">{region.description}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 text-sm">
                        <Link
                          href={`/world/${region.slug}`}
                          prefetch={false}
                          className="link-underline font-medium text-ink"
                          aria-label={`Explore ${region.name}`}
                        >
                          Explore
                        </Link>
                        <button
                          type="button"
                          onClick={() => previewOnMap(region.slug)}
                          className="text-xs text-muted transition-colors hover:text-ink"
                          aria-label={`Preview ${region.name} on the map`}
                        >
                          Preview on map
                        </button>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-line bg-page/60 px-6 py-10 text-center">
            <p className="text-sm text-muted">No locations match the current search and filters.</p>
            <div className="mt-4">
              <Button type="button" variant="secondary" onClick={resetFilters}>
                Show all locations
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
