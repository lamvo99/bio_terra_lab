"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { WorldRegionMedia, WorldSpecies, WorldVisualEnvironment } from "@/types/world";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { fieldNoteKey, speciesDiscoveryKey } from "@/lib/world/journal";
import { useWorldJournal } from "./use-world-journal";

export function RegionScene({
  regionSlug,
  regionName,
  environment,
  species,
  media,
}: {
  regionSlug: string;
  regionName: string;
  environment: WorldVisualEnvironment;
  species: WorldSpecies[];
  media: WorldRegionMedia;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(environment.objects[0]?.id ?? null);
  const journal = useWorldJournal();

  const selectedObject =
    environment.objects.find((object) => object.id === selectedId) ?? environment.objects[0] ?? null;
  const speciesById = useMemo(() => new Map(species.map((entry) => [entry.id, entry])), [species]);
  const selectedSpecies = selectedObject?.speciesId ? speciesById.get(selectedObject.speciesId) : undefined;
  const selectedNoteKey = selectedObject ? fieldNoteKey(regionSlug, selectedObject.id) : null;
  const selectedSpeciesKey = selectedObject?.speciesId
    ? speciesDiscoveryKey(regionSlug, selectedObject.speciesId)
    : null;
  const selectedNoteCollected = selectedNoteKey ? journal.state.collectedNotes.includes(selectedNoteKey) : false;
  const selectedSpeciesDiscovered = selectedSpeciesKey
    ? journal.state.discoveredSpecies.includes(selectedSpeciesKey)
    : false;

  const selectObject = (objectId: string) => {
    setSelectedId(objectId);
    const object = environment.objects.find((item) => item.id === objectId);
    if (!object) return;
    journal.collectNote(fieldNoteKey(regionSlug, object.id));
    if (object.speciesId) journal.discoverSpecies(speciesDiscoveryKey(regionSlug, object.speciesId));
  };

  return (
    <div className="space-y-6">
      <figure className="overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-soft)]">
        <div className="relative aspect-[16/10] bg-sunken sm:aspect-[16/9] lg:aspect-[2.15/1]">
          <Image
            src={media.src}
            alt={media.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 1280px"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
          />
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-white backdrop-blur-sm">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#b7e08a]" />
            Real landscape photograph
          </span>
          <figcaption className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
            <p className="max-w-3xl text-sm leading-relaxed text-white/95 sm:text-[0.9375rem]">{media.caption}</p>
            <p className="mt-2 text-[0.6875rem] leading-relaxed text-white/75">
              Photo:{" "}
              <a
                href={media.sourceUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="underline decoration-white/40 underline-offset-2 hover:text-white"
              >
                {media.credit}
              </a>{" "}
              ·{" "}
              <a
                href={media.licenseUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="underline decoration-white/40 underline-offset-2 hover:text-white"
              >
                {media.licenseName}
              </a>{" "}
              · {media.sourceName}
            </p>
          </figcaption>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 border-t border-line px-4 py-3 text-xs leading-relaxed text-muted sm:px-5">
          <span>
            A real view of {regionName}. Use the field-note layers below to read what shapes this landscape and save
            discoveries to your journal.
          </span>
          <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em]">Licensed photograph</span>
        </div>
      </figure>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <section className="card-lab p-5" aria-live="polite" aria-label="Selected field note">
          {selectedObject ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                {selectedObject.layer ? <Badge tone="forest">{selectedObject.layer}</Badge> : null}
                <Badge tone="neutral">{selectedObject.kind}</Badge>
                {selectedNoteCollected ? <Badge tone="moss">Note saved</Badge> : null}
              </div>
              <h3 className="mt-3 text-2xl leading-tight">{selectedObject.label}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/85">{selectedObject.detail}</p>

              {selectedSpecies ? (
                <div className="mt-4 rounded-lg border border-line bg-page px-3.5 py-3">
                  <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">
                    Linked species {selectedSpeciesDiscovered ? "· discovered" : ""}
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink">{selectedSpecies.commonName}</p>
                  <p className="font-display text-sm italic text-muted">{selectedSpecies.scientificName}</p>
                </div>
              ) : null}

              {!selectedNoteCollected ? (
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  Select this field note in the list to save it in your journal.
                </p>
              ) : (
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  Saved to this browser&apos;s journal. Species discoveries and notes appear on the{" "}
                  <Link href="/world/journal" prefetch={false} className="link-underline text-ink">
                    Explorer Journal
                  </Link>
                  .
                </p>
              )}
            </>
          ) : null}
        </section>

        <section className="rounded-xl border border-line bg-surface p-4" aria-label="Field note layers">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg text-ink">Explore the field notes</h3>
              <p className="mt-0.5 text-xs text-muted">Select a layer to read it and save it to your journal.</p>
            </div>
            <span className="shrink-0 font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted">
              {environment.objects.length} notes
            </span>
          </div>
          <ul className="mt-3 grid gap-1.5">
            {environment.objects.map((object) => {
              const selected = object.id === selectedId;
              const noteCollected = journal.state.collectedNotes.includes(fieldNoteKey(regionSlug, object.id));
              const speciesKey = object.speciesId ? speciesDiscoveryKey(regionSlug, object.speciesId) : null;
              const speciesFound = speciesKey ? journal.state.discoveredSpecies.includes(speciesKey) : false;
              return (
                <li key={object.id}>
                  <button
                    type="button"
                    onClick={() => selectObject(object.id)}
                    aria-pressed={selected}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
                      selected
                        ? "border-leaf/60 bg-sunken"
                        : "border-line bg-page/60 hover:border-leaf/40 hover:bg-sunken/60",
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink">{object.label}</span>
                      <span className="mt-0.5 block truncate text-[0.6875rem] text-muted">
                        {object.kind}
                        {object.layer ? ` · ${object.layer}` : ""}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                      {object.speciesId ? (
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full border",
                            speciesFound ? "border-leaf bg-leaf" : "border-line bg-transparent",
                          )}
                        />
                      ) : null}
                      <span
                        className={cn(
                          "flex h-4 w-4 items-center justify-center rounded-full border text-[0.5rem]",
                          noteCollected ? "border-leaf bg-leaf text-inverse" : "border-line text-transparent",
                        )}
                      >
                        ✓
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3">
            {environment.legend.map((item) => (
              <span key={item} className="rounded-full bg-sunken px-2.5 py-1 text-[0.6875rem] text-muted">
                {item}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
