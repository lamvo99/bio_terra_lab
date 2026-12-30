"use client";

import Link from "next/link";
import { useState } from "react";
import { WORLD_BIOMES, ecosystemLabel } from "@/content/world/taxonomy";
import { formatCoordinates } from "@/lib/world/geo";
import { Button, ButtonLink, EmptyState, Notice } from "@/components/ui/primitives";
import { useWorldJournal } from "./use-world-journal";

function ProgressStat({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl leading-none text-ink">
        {value}
        <span className="ml-1 font-sans text-sm text-muted">/ {total}</span>
      </p>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-sunken"
        role="progressbar"
        aria-label={`${label}: ${value} of ${total}`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={value}
      >
        <div className="h-full rounded-full bg-leaf" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function WorldJournal() {
  const journal = useWorldJournal();
  const { stats, visitedRegions, discoveredSpecies, collectedNotes, exploredBiomes, exploredEcosystemTypes } = journal.view;
  const [confirmReset, setConfirmReset] = useState(false);
  const hasAnyEntries =
    journal.state.visitedRegions.length > 0 ||
    journal.state.discoveredSpecies.length > 0 ||
    journal.state.collectedNotes.length > 0;

  const removeNote = (key: string) => journal.toggleNote(key);
  const removeSpecies = (key: string) => journal.toggleSpecies(key);

  return (
    <div className="container-page py-10 md:py-14" aria-busy={!journal.ready}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-start">
        <section className="card-lab p-6" aria-label="Journal summary">
          <p className="eyebrow">Local field journal</p>
          <div className="mt-3 flex items-end gap-3">
            <p className="font-display text-6xl leading-none text-ink">{stats.percentComplete}%</p>
            <p className="pb-1.5 text-sm leading-snug text-muted">
              of your World
              <br />
              discovery progress
            </p>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-5">
            <ProgressStat label="Locations visited" value={stats.regionsVisited} total={stats.totalRegions} />
            <ProgressStat label="Ecosystems explored" value={stats.ecosystemsExplored} total={stats.totalEcosystems} />
            <ProgressStat label="Species discovered" value={stats.speciesDiscovered} total={stats.totalSpecies} />
            <ProgressStat label="Field notes collected" value={stats.notesCollected} total={stats.totalNotes} />
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
            <ButtonLink href="/world" prefetch={false}>
              Explore the world map
            </ButtonLink>
            {hasAnyEntries ? (
              confirmReset ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      journal.resetJournal();
                      setConfirmReset(false);
                    }}
                  >
                    Confirm reset journal
                  </Button>
                </div>
              ) : (
                <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmReset(true)}>
                  Reset journal
                </Button>
              )
            ) : null}
          </div>
        </section>

        <div className="space-y-6">
          <Notice tone="note" title="Stored in this browser only">
            <p data-testid="journal-local-notice">
              This Explorer Journal uses localStorage on this device. It is not an account, is not synced across
              devices or browsers, and clearing site data or using a different browser will show an empty journal.
              Nothing is uploaded to BioTerraLab.
            </p>
          </Notice>

          <section aria-labelledby="journal-biomes-heading" className="rounded-[2px] border border-line bg-surface p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Ecosystems explored</p>
                <h2 id="journal-biomes-heading" className="mt-2 text-2xl">
                  Biomes you have visited
                </h2>
              </div>
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted">
                {stats.ecosystemsExplored} / {stats.totalEcosystems} biomes
              </p>
            </div>
            {exploredBiomes.length > 0 ? (
              <>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {exploredBiomes.map((biome) => (
                    <li key={biome.id} className="rounded-[2px] border border-line bg-page/60 px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: biome.color }}
                        />
                        <span className="text-sm font-medium text-ink">{biome.label}</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted">
                        {biome.regionSlugs
                          .map((slug) => visitedRegions.find((region) => region.slug === slug)?.name ?? slug)
                          .join(", ")}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 border-t border-line pt-4">
                  <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">
                    Ecosystem types encountered
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {exploredEcosystemTypes.map((type) => (
                      <span key={type} className="rounded-full border border-line bg-surface px-2.5 py-1 text-[0.6875rem] text-ink/85">
                        {ecosystemLabel(type)}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-4">
                <EmptyState
                  title="No ecosystems explored yet"
                  description={`Open any World location and it will be added to your journal. There are ${WORLD_BIOMES.length} biomes and ${stats.totalRegions} locations to discover.`}
                  action={
                    <ButtonLink href="/world" prefetch={false} size="sm">
                      Browse locations
                    </ButtonLink>
                  }
                />
              </div>
            )}
          </section>
        </div>
      </div>

      <div className="mt-8 grid gap-8">
        <section aria-labelledby="journal-regions-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Visited locations</p>
              <h2 id="journal-regions-heading" className="mt-2 text-3xl">
                Places you have explored
              </h2>
            </div>
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted">
              {stats.regionsVisited} / {stats.totalRegions} visited
            </p>
          </div>
          {visitedRegions.length > 0 ? (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visitedRegions.map((region) => (
                <li key={region.slug}>
                  <article className="flex h-full flex-col rounded-[2px] border border-line bg-surface p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: region.biomeColor }}
                      />
                      <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted">
                        {region.biomeLabel}
                      </span>
                    </div>
                    <h3 className="mt-3 text-xl leading-tight">
                      <Link href={`/world/${region.slug}`} prefetch={false} className="hover:text-leaf">
                        {region.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      {formatCoordinates(region.latitude, region.longitude)}, {region.continentLabel}
                    </p>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/80">{region.description}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4">
                      <Link href={`/world/${region.slug}`} prefetch={false} className="link-underline text-sm font-medium">
                        Revisit
                      </Link>
                      <button
                        type="button"
                        onClick={() => journal.unmarkRegionVisited(region.slug)}
                        className="text-xs text-muted transition-colors hover:text-danger"
                        aria-label={`Remove ${region.name} from visited locations`}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5">
              <EmptyState
                title="No locations visited yet"
                description="Open a region field guide to add it to your journal. The interactive map is a good place to start."
                action={
                  <ButtonLink href="/world" prefetch={false}>
                    Explore the world map
                  </ButtonLink>
                }
              />
            </div>
          )}
        </section>

        <section aria-labelledby="journal-species-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Species discoveries</p>
              <h2 id="journal-species-heading" className="mt-2 text-3xl">
                Species you have found
              </h2>
            </div>
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted">
              {stats.speciesDiscovered} / {stats.totalSpecies} discovered
            </p>
          </div>
          {discoveredSpecies.length > 0 ? (
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {discoveredSpecies.map((species) => (
                <li key={species.key}>
                  <article className="flex h-full flex-col rounded-[2px] border border-line bg-surface p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-line bg-page px-2.5 py-0.5 font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-muted">
                        {species.group === "flora" ? "Flora" : "Fauna"}
                      </span>
                      <Link
                        href={`/world/${species.regionSlug}`}
                        prefetch={false}
                        className="text-xs text-muted hover:text-ink"
                      >
                        {species.regionName}
                      </Link>
                    </div>
                    <h3 className="mt-3 text-xl leading-tight">{species.commonName}</h3>
                    <p className="font-display text-base italic text-muted">{species.scientificName}</p>
                    <p className="mt-3 text-sm leading-relaxed text-ink/80">{species.description}</p>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      <span className="font-medium text-ink/80">Ecological role:</span> {species.ecologicalRole}
                    </p>
                    <div className="mt-4 border-t border-line pt-3">
                      <button
                        type="button"
                        onClick={() => removeSpecies(species.key)}
                        className="text-xs text-muted transition-colors hover:text-danger"
                        aria-label={`Remove ${species.commonName} from discovered species`}
                      >
                        Remove discovery
                      </button>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5">
              <EmptyState
                title="No species discovered yet"
                description="In a region field guide, open the real landscape photograph and select a field-note layer linked to a species to record the discovery."
                action={
                  <ButtonLink href="/world/amazon-rainforest" prefetch={false}>
                    Open a detailed scene
                  </ButtonLink>
                }
              />
            </div>
          )}
        </section>

        <section aria-labelledby="journal-notes-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Collected field notes</p>
              <h2 id="journal-notes-heading" className="mt-2 text-3xl">
                Notes from the field
              </h2>
            </div>
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted">
              {stats.notesCollected} / {stats.totalNotes} collected
            </p>
          </div>
          {collectedNotes.length > 0 ? (
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {collectedNotes.map((note) => (
                <li key={note.key}>
                  <article className="flex h-full flex-col rounded-[2px] border border-line bg-surface p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {note.layer ? (
                        <span className="rounded-full border border-line bg-page px-2.5 py-0.5 font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-muted">
                          {note.layer}
                        </span>
                      ) : null}
                      <Link
                        href={`/world/${note.regionSlug}`}
                        prefetch={false}
                        className="text-xs text-muted hover:text-ink"
                      >
                        {note.regionName}
                      </Link>
                    </div>
                    <h3 className="mt-3 text-xl leading-tight">{note.label}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/80">{note.detail}</p>
                    <div className="mt-4 border-t border-line pt-3">
                      <button
                        type="button"
                        onClick={() => removeNote(note.key)}
                        className="text-xs text-muted transition-colors hover:text-danger"
                        aria-label={`Remove note: ${note.label}`}
                      >
                        Remove note
                      </button>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5">
              <EmptyState
                title="No field notes collected yet"
                description="Every region opens with a real landscape photograph and a set of ecological field notes. Select a note to collect it; notes linked to a species also record a discovery."
                action={
                  <ButtonLink href="/world" prefetch={false}>
                    Find a region to explore
                  </ButtonLink>
                }
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
